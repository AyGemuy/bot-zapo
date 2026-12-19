// Sticker pack kustom (termasuk lottie): .addtspk (reply stiker) → .tspk (kirim pack) → .deltspk (hapus).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { stickerPack } from "@/media/pack.js";

const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), "../../storage/data/tspk");
const MAX = 30;
const fileOf = sender => path.join(DIR, `${String(sender).replace(/\D/g, "") || "x"}.json`);
const load = sender => {
  try {
    return JSON.parse(fs.readFileSync(fileOf(sender), "utf8"));
  } catch {
    return [];
  }
};
const save = (sender, list) => {
  fs.mkdirSync(DIR, { recursive: true });
  fs.writeFileSync(fileOf(sender), JSON.stringify(list));
};
export const quotedSticker = ctx => {
  const o = ctx.quoted?.original?.() ?? ctx.quoted?.message ?? ctx.quoted?.rawMessage;
  return o?.stickerMessage ?? o?.message?.stickerMessage ?? null;
};

export default {
  name: "tspk",
  aliases: ["addtspk", "deltspk", "mypack", "listtspk"],
  description: "Sticker pack kustom (statis, animasi & lottie): .addtspk, .tspk, .deltspk, .listtspk",
  category: "Sticker",
  example: "reply stiker + .addtspk  →  .tspk",
  async execute({ ctx, sock, msg, app }) {
    const cmd = String(ctx.command || ctx.cmd || "tspk").toLowerCase();
    const list = load(ctx.sender);
    if (cmd === "tspk" || cmd === "mypack") {
      if (!list.length) return ctx.fail(`Pack masih kosong. Reply stiker + ${ctx.prefix || "."}addtspk`);
      await ctx.react("⏳");
      const stickers = list.map(s => ({
        buffer: Buffer.from(s.b64, "base64"),
        isAnimated: s.animated,
        isLottie: s.lottie,
        emoji: s.emoji || "✨"
      }));
      const cover = list.find(s => !s.lottie);
      await stickerPack(sock, ctx.chat, stickers, {
        name: ctx.query?.trim() || `${ctx.pushName || "Pack"} Pack`,
        publisher: app.config?.name || "Bot",
        cover: cover ? Buffer.from(cover.b64, "base64") : null,
        quoted: msg
      });
      return ctx.react("✅");
    }
    if (cmd === "listtspk")
      return ctx.ok(
        list.length
          ? list
              .map((s, i) => `${i + 1}. ${s.lottie ? "lottie" : s.animated ? "animasi" : "statis"}`)
              .join("\n") + `\n\nTotal ${list.length}/${MAX}`
          : "Pack kosong."
      );
    const q = quotedSticker(ctx);
    if (!q) return ctx.fail("Reply stiker yang mau diproses.");
    const sha = Buffer.from(q.fileSha256 ?? []).toString("hex");
    if (cmd === "deltspk") {
      const i = list.findIndex(s => s.sha === sha);
      if (i < 0) return ctx.fail("Stiker tidak ada di pack.");
      list.splice(i, 1);
      save(ctx.sender, list);
      return ctx.ok(`Dihapus. Sisa ${list.length}.`);
    }
    if (list.length >= MAX) return ctx.fail(`Pack penuh (${MAX}).`);
    if (list.some(s => s.sha === sha)) return ctx.fail("Stiker sudah ada di pack.");
    const buf = await ctx.quoted.download();
    if (!buf?.length) return ctx.fail("Gagal mengunduh stiker.");
    if (buf.length > 1024 * 1024) return ctx.fail("Stiker terlalu besar (maks 1 MB).");
    const lottie = q.isLottie === true;
    list.push({
      sha,
      b64: buf.toString("base64"),
      lottie,
      animated: lottie || q.isAnimated === true
    });
    save(ctx.sender, list);
    await ctx.ok(`Ditambahkan (${lottie ? "lottie" : q.isAnimated ? "animasi" : "statis"}). Total ${list.length}/${MAX}.`);
  }
};
