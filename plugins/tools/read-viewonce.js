import * as serialize from "@/client/serialize.js";
import * as vault from "@/db/vault.js";

const unwrapVO = m => {
  for (let i = 0; i < 4 && m; i++) {
    const n =
      m.viewOnceMessage?.message ||
      m.viewOnceMessageV2?.message ||
      m.viewOnceMessageV2Extension?.message ||
      m.viewOnceMessageV3?.message ||
      m.ephemeralMessage?.message;
    if (!n) break;
    m = n;
  }
  return m;
};
const mediaOf = m => {
  const k = ["imageMessage", "videoMessage", "audioMessage"].find(x => m?.[x]);
  return k ? { key: k, node: m[k], type: k.replace("Message", "") } : null;
};
const downloadable = n => Boolean(n?.mediaKey && (n.directPath || n.url));

export default {
  name: "rvo",
  aliases: ["readviewonce", "readvo", "openvo", "lihatvo"],
  description: "Buka pesan sekali lihat (View Once) dan kirim ulang sebagai media biasa.",
  category: "Tools",
  example: "Reply pesan view once dengan .rvo",
  needs: "quoted",
  timeout: 90,
  async execute({ sock, ctx, msg, app }) {
    await ctx.react("⏳");
    try {
      let jid = ctx.chat || ctx.id;
      if (!ctx.isGroup && jid?.endsWith("@lid") && ctx.sender?.endsWith("@s.whatsapp.net"))
        jid = ctx.sender;
      jid = serialize.decodeJid(jid);

      // Kutipan WhatsApp membuang mediaKey pesan View Once → ambil salinan ASLI yang disimpan saat pesan masuk (cache bot).
      const id = ctx.quoted.id || ctx.quoted.key?.id;
      const saved = id ? vault.vaultRead(id) : null; // 1) vault: media sudah tersimpan di disk saat pesan masuk
      if (saved) {
        const { meta, buffer } = saved;
        const content = { [meta.type]: buffer, caption: meta.caption || "" };
        if (meta.mimetype) content.mimetype = meta.mimetype;
        if (meta.type === "audio") content.ptt = Boolean(meta.ptt);
        await sock.sendMessage(jid, content, { quoted: msg });
        await ctx.react("✅");
        return;
      }
      const cached = id ? app.getMessage?.(id) || app.caches.messages?.get(id) : null;
      const sources = [
        cached?.message,
        cached?.msg?.message,
        ctx.quoted.fakeObj?.message,
        ctx.quoted.message,
        ctx.quoted.rawMessage?.message
      ];
      let found = null;
      for (const s of sources) {
        const media = mediaOf(unwrapVO(s));
        if (media && (!found || (downloadable(media.node) && !downloadable(found.node))))
          found = media;
        if (found && downloadable(found.node)) break;
      }
      if (!found) return ctx.fail("Pesan yang di-reply bukan foto/video/audio View Once.");
      if (!downloadable(found.node)) {
        await ctx.react("❌");
        return ctx.fail(
          "Media View Once ini tidak bisa diunduh: bot tidak menerima pesan aslinya (terkirim sebelum bot aktif / cache sudah habis / sudah dibuka & kedaluwarsa).\n_Tip: .rvo hanya bisa membuka View Once yang diterima bot selama bot online, dan segera setelah dikirim._"
        );
      }
      const buf = await serialize.downloadMediaNode({ [found.key]: found.node }, found.type);
      if (!buf?.length) throw new Error("hasil unduhan kosong");
      const content = { [found.type]: buf, caption: found.node.caption || "" };
      if (found.node.mimetype) content.mimetype = found.node.mimetype;
      if (found.type === "audio") content.ptt = Boolean(found.node.ptt);
      await sock.sendMessage(jid, content, { quoted: msg });
      await ctx.react("✅");
    } catch (error) {
      console.error("[RVO Error]:", error);
      await ctx.react("❌");
      return ctx.fail(
        /no downloadable media|expired|gone|404|410/i.test(error?.message || "")
          ? "Media sudah tidak tersedia di server WhatsApp (View Once kedaluwarsa)."
          : `Gagal membuka View Once: ${error?.message || error}`
      );
    }
  }
};
