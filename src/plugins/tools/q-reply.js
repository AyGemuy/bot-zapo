import { decodeJid } from "@/client/serialize.js";
import { richReport } from "@/ui/rich-info.js";

/**
 * Rantai kutipan lengkap: level 1 = pesan yang kamu balas, level 2 = kutipan di dalamnya, dst.
 * Tiap level sudah dibangun serializer (termasuk dari cache store), jadi `.q` bisa menelusuri
 * sampai pesan paling awal yang masih tersimpan.
 */
function quoteChain(start, max = 8) {
  const out = [];
  for (let n = start; n && out.length < max; n = n.quoted) out.push(n);
  return out;
}

const LABEL = {
  conversation: "teks",
  extendedtext: "teks",
  image: "gambar",
  video: "video",
  audio: "audio",
  ptt: "voice note",
  document: "dokumen",
  sticker: "stiker",
  location: "lokasi",
  liveLocation: "lokasi live",
  contact: "kontak",
  contacts: "kontak",
  reaction: "reaksi",
  pollCreation: "poll",
  viewOnce: "sekali lihat",
  product: "produk"
};
const typeOf = q => {
  if (q?.mediaType) return q.mediaType;
  const raw = String(q?.mtype || q?.type || "").replaceAll(/Message/gi, "").toLowerCase();
  return LABEL[raw] || (raw ? raw : "pesan");
};

const whoOf = q => (q?.sender ? `@${String(q.sender).split("@")[0]}` : q?.fromMe ? "bot" : "-");

const bodyOf = (q, n = 90) => {
  const t = String(q?.text || q?.body || "").replace(/\s+/g, " ").trim();
  if (t) return t.length > n ? `${t.slice(0, n)}…` : t;
  if (q?.fileName) return `📎 ${q.fileName}`;
  if (q?.isMedia) return `[${typeOf(q)}]`;
  return "_(tanpa teks)_";
};

/** Teruskan satu level kutipan; bila copyNForward gagal, kirim ringkasannya sebagai teks. */
async function forwardLevel(sock, ctx, msg, target, level) {
  const chatId = decodeJid(ctx.chat || ctx.id);
  try {
    if (typeof target.copyNForward !== "function") throw new Error("tanpa copyNForward");
    await target.copyNForward(chatId, true, {}, msg);
    return "forward";
  } catch (e) {
    try {
      const obj = target.fakeObj ?? target.rawMessage;
      if (!obj || typeof sock.copyNForward !== "function") throw new Error("tanpa objek mentah");
      await sock.copyNForward(chatId, obj, true, {}, msg);
      return "forward";
    } catch (e2) {
      console.warn("[Q] forward gagal, kirim ringkasan:", e2?.message || e2);
      await ctx.reply(
        `▸ *Kutipan level ${level}* (${typeOf(target)})\n` +
          `Dari: ${whoOf(target)}\n` +
          `Isi: ${bodyOf(target, 300)}`,
        { noButtons: true }
      );
      return "ringkasan";
    }
  }
}

export default {
  name: "q",
  aliases: ["quoted", "getquoted", "rquoted"],
  description:
    "Ambil & teruskan pesan yang dikutip beserta kutipan bersarangnya. .q = level 1, .q 2 = level 2, .q all = semua, .q list = daftar rantai",
  category: "Tools",
  example: "Balas pesan lalu ketik .q  |  .q all  |  .q list",
  async execute({ sock, ctx, msg }) {
    if (!ctx.quoted) return ctx.fail("Balas pesan yang mau diambil (reply), lalu ketik .q");
    try {
      await ctx.react?.("⏳");
      const arg = String(ctx.args?.[0] || "").toLowerCase();
      const chain = quoteChain(ctx.quoted);
      if (arg === "list" || arg === "daftar") {
        const rows = [
          ["Level", "Tipe", "Dari", "Isi"],
          ...chain.map((q, i) => [String(i + 1), typeOf(q), whoOf(q), bodyOf(q, 70)])
        ];
        const sent = await richReport(
          ctx,
          {
            title: `🧵 Rantai kutipan (${chain.length} level)`,
            tables: [rows],
            tip: ".q all untuk teruskan semuanya · .q 2 untuk level tertentu"
          },
          { quoted: msg }
        );
        if (!sent)
          await ctx.reply(
            `*Rantai kutipan (${chain.length} level)*\n\n` +
              chain.map((q, i) => `${i + 1}. ${typeOf(q)} · ${whoOf(q)} · ${bodyOf(q, 60)}`).join("\n"),
            { noButtons: true }
          );
        await ctx.react?.("✅");
        return;
      }
      const all = arg === "all" || arg === "semua" || arg === "full";
      const level = Math.max(1, parseInt(arg, 10) || 1);
      const targets = all ? chain : [chain[level - 1]];
      if (!targets[0]) {
        await ctx.react?.("❌");
        return ctx.fail(`Rantai kutipan hanya sampai level ${chain.length}.`);
      }
      let ok = 0;
      for (const [i, t] of targets.entries()) {
        const idx = all ? chain.indexOf(t) + 1 : level;
        const res = await forwardLevel(sock, ctx, msg, t, idx);
        if (res) ok++;
      }
      await ctx.react?.(ok ? "✅" : "❌");
      if (all && chain.length > 1)
        await ctx.reply(`🧵 ${ok}/${chain.length} pesan dalam rantai kutipan sudah diteruskan.`, {
          noButtons: true
        });
    } catch (e) {
      console.error("[Q COMMAND ERROR]:", e);
      await ctx.react?.("❌");
      ctx.fail(`Gagal mengambil kutipan pesan: ${e.message || e}`);
    }
  }
};

export { quoteChain, bodyOf, typeOf };
