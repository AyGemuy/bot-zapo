import { CFC } from "../../core/cfc.js";
import { getMessagePayload } from "../../core/serialize.js";
import { simpleQuoted } from "../../lib/quoted.js";

function normalizeJid(input = "") {
  const clean = input.trim();
  if (!clean) return null;
  if (clean.endsWith("@s.whatsapp.net") || clean.endsWith("@lid")) return clean;
  let num = clean.replace(/[^0-9]/g, "");
  if (!num) return null;
  if (num.startsWith("0")) num = "62" + num.slice(1);
  return `${num}@s.whatsapp.net`;
}

function detectImage(mtype = "", mime = "") {
  mtype = mtype.toLowerCase();
  mime = mime.toLowerCase();
  return mtype.includes("image") || mime.startsWith("image/");
}

export default {
  name: "cfctes",
  aliases: ["cfc", "testcfc"],
  description: "Tes kirim custom group history (CFC-CCH) ke member grup",
  category: "Owner",
  owner: true,
  execute: async (sock, ctx, msg) => {
    try {
      if (!ctx.isOwner) {
        return ctx.reply("❌ Fitur ini khusus hanya untuk *Owner Bot*.");
      }

      if (!ctx.id?.endsWith("@g.us")) {
        return ctx.reply("❌ Fitur ini hanya dapat digunakan di dalam *Grup WhatsApp*.");
      }

      const rawText = (ctx.text || ctx.body || "").trim();
      const userQuery = rawText
        .replace(/^[\\/\\.!#$]?(cfctes|cfc|testcfc)\s*/i, "")
        .trim();

      // Parsing argumen: bisa berisi nomor/mention dan opsional timestamp unix (--ts=1792914860)
      const tokens = userQuery.split(/\s+/).filter(Boolean);
      let customTs = null;
      const nonFlagTokens = [];

      for (const token of tokens) {
        const tsMatch = token.match(/^--ts=(\d{9,12})$/i);
        if (tsMatch) {
          customTs = Number(tsMatch[1]);
        } else if (/^\d{10}$/.test(token) && nonFlagTokens.length > 0) {
          customTs = Number(token);
        } else {
          nonFlagTokens.push(token);
        }
      }

      // Tentukan targetJid: prioritas mention -> argumen nomor -> pengirim pesan yang di-reply
      const targetJid =
        ctx.mentionedJid?.[0] ||
        normalizeJid(nonFlagTokens[0]) ||
        ctx.quoted?.sender ||
        null;

      if (!targetJid) {
        ctx.react?.("❓");
        const p = ctx.prefix || ".";
        return ctx.reply(
          `–  *C F C  T E S*\n\n` +
            `Format penggunaan:\n` +
            `┌  ◦  *Tag Target* : \`${p}cfctes @user\`\n` +
            `│  ◦  *Nomor Target* : \`${p}cfctes 628123456789\`\n` +
            `│  ◦  *Reply Pesan* : Balas pesan target dengan \`${p}cfctes\`\n` +
            `│  ◦  *Reply Gambar* : Balas gambar + \`${p}cfctes @user\` (uji \`addImage\`)\n` +
            `└  ◦  *Custom Timestamp* : \`${p}cfctes @user --ts=1792914860\`\n\n` +
            `_Catatan: Target harus sudah berada di grup & timestamp harus berada di waktu sebelum target join / saat target keluar grup._`
        );
      }

      ctx.react?.("⏳");

      // Default timestamp: 5 menit yang lalu (cocok untuk target yang baru join grup)
      const baseTs = customTs || Math.floor(Date.now() / 1000) - 300;
      const reactorJid = ctx.sender || "0@s.whatsapp.net";

      const cfc = new CFC(sock);
      const b = cfc.builder(ctx.id);

      // 1. Pesan teks pertama (addText)
      const m1 = b.addText("selamat datang", {
        participant: "0@s.whatsapp.net",
        timestamp: baseTs,
        pushName: "WhatsApp"
      });

      // 2. Pesan teks kedua dengan quoted ke m1 (addText + quoted)
      const m2 = b.addText("omaga sepuh", {
        participant: "11111111@s.whatsapp.net",
        timestamp: baseTs + 1,
        quoted: m1
      });

      // 3. Reaksi ke m2 (addReaction)
      b.addReaction(m2, "🔥", {
        participant: reactorJid,
        timestamp: baseTs + 2
      });

      // 4. Opsional: Jika reply gambar, ikut tes addImage
      let hasImage = false;
      if (ctx.quoted) {
        const qMsg = ctx.quoted.message || ctx.quoted.msg || ctx.quoted;
        const meta = getMessagePayload(qMsg) || {};
        const isImg = detectImage(
          meta?.mtype || ctx.quoted.mtype || "",
          ctx.quoted.mimetype || meta?.msg?.mimetype || ""
        );

        if (isImg && typeof ctx.quoted.download === "function") {
          const imgBuffer = await ctx.quoted.download().catch(() => null);
          if (imgBuffer) {
            await b.addImage(imgBuffer, {
              participant: "0@s.whatsapp.net",
              timestamp: baseTs + 3,
              caption: "Tes CFC addImage"
            });
            hasImage = true;
          }
        }
      }

      // Kirim bundle ke grup untuk targetJid
      await b.send(ctx.id, targetJid);

      ctx.react?.("✅");

      const resText =
        `–  *C F C  T E S*\n\n` +
        `┌  ◦  *Status* : Bundle History Terkirim ✅\n` +
        `│  ◦  *Grup* : \`${ctx.id}\`\n` +
        `│  ◦  *Target* : @${targetJid.split("@")[0]}\n` +
        `│  ◦  *Timestamp* : \`${baseTs}\`\n` +
        `└  ◦  *Isi Bundle* : Text + Quoted + Reaction${hasImage ? " + Image" : ""}`;

      const quotedMsg = typeof simpleQuoted === "function" ? simpleQuoted(ctx) : msg;
      await sock.sendMessage(
        ctx.id,
        {
          text: resText,
          mentions: [targetJid]
        },
        { quoted: quotedMsg }
      );
    } catch (error) {
      console.error("[CFCTES Error]:", error);
      ctx.react?.("❌");
      ctx.reply(`❌ Gagal mengirim CFC bundle: ${error?.message || error}`);
    }
  }
};