import { sendMenu } from "../../core/menu.js";

// Tampilan (tema, font, header gambar/dokumen/lokasi/offer, mode daftar/tombol/teks) diatur di dashboard › Tampilan.
export default {
  name: "menu",
  aliases: ["main", "help", "list"],
  description: "Menu utama bot (tampilan diatur dari dashboard)",
  category: "General",
  execute: async (sock, ctx, msg) => {
    try {
      await ctx.react("⏳");
      await sendMenu(sock, ctx, msg, { kind: "main" });
      await ctx.react("✅");
    } catch (e) {
      console.error("[ MENU ] gagal:", e?.message || e);
      await ctx.react("❌");
      ctx.reply(`❌ Gagal menampilkan menu: ${e.message}`);
    }
  }
};
