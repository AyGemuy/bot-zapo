import { sendMenu } from "../../core/menu.js";

// .allmenu → seluruh katalog · .allmenu <kategori> → daftar perintah kategori (tema/font/header sama dengan .menu)
export default {
  name: "allmenu",
  aliases: ["all", "fitur", "helpall"],
  description: "Semua perintah atau satu kategori",
  category: "General",
  execute: async (sock, ctx, msg) => {
    try {
      await ctx.react("⏳");
      await sendMenu(sock, ctx, msg, {
        kind: "all",
        cat: (ctx.args?.[0] || ctx.query || "").trim()
      });
      await ctx.react("✅");
    } catch (e) {
      console.error("[ MENU ] gagal:", e?.message || e);
      await ctx.react("❌");
      ctx.reply(`❌ Gagal menampilkan menu: ${e.message}`);
    }
  }
};
