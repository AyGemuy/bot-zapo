import { sendMenu } from "@/ui/menu.js";

// .allmenu → seluruh katalog · .allmenu <kategori> → daftar perintah kategori (tema/font/header sama dengan .menu)
export default {
  name: "allmenu",
  aliases: ["all", "helpall"],
  description: "Semua perintah atau satu kategori",
  category: "Main",
  async execute({ sock, ctx, msg }) {
    try {
      await ctx.react("⏳");
      await sendMenu(sock, ctx, msg, {
        kind: "all",
        cat: String(ctx.query || "").trim() // nama kategori boleh lebih dari satu kata
      });
      await ctx.react("✅");
    } catch (e) {
      console.error("[ MENU ] gagal:", e?.message || e);
      await ctx.react("❌");
      ctx.fail(`Gagal menampilkan menu: ${e.message}`);
    }
  }
};
