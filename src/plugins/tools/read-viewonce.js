import * as serialize from "@/client/serialize.js";
import { toContent } from "@/client/viewonce.js";

const EXPIRED =
  "Media View Once ini tidak bisa diunduh: bot tidak menerima pesan aslinya (terkirim sebelum bot aktif / cache sudah habis / sudah dibuka & kedaluwarsa).\n_Tip: .rvo hanya bisa membuka View Once yang diterima bot selama bot online._";

export default {
  name: "rvo",
  aliases: ["readviewonce", "readvo", "openvo", "lihatvo"],
  description: "Buka pesan sekali lihat (View Once) dan kirim ulang sebagai media biasa.",
  category: "Tools",
  example: "Reply pesan view once dengan .rvo (tambah --pm untuk kirim ke chat pribadi kamu)",
  needs: "quoted",
  timeout: 90,
  async execute({ sock, ctx, msg }) {
    await ctx.react("⏳");
    try {
      let jid = ctx.chat || ctx.id;
      if (!ctx.isGroup && jid?.endsWith("@lid") && ctx.sender?.endsWith("@s.whatsapp.net"))
        jid = ctx.sender;
      if (/(?:^|\s)--pm(?:\s|$)/i.test(ctx.query || "") && ctx.sender) jid = ctx.sender;
      jid = serialize.decodeJid(jid);

      const r = await ctx.readViewOnce(ctx.quoted);
      if (r.error === "not-media")
        return ctx.fail("Pesan yang di-reply bukan foto/video/audio View Once.");
      if (r.error === "expired") {
        await ctx.react("❌");
        return ctx.fail(EXPIRED);
      }
      await sock.sendMessage(jid, toContent(r), { quoted: msg });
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
