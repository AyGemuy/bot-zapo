// Kerangka plugin terbaru. Salin ke plugins/<kategori>/<nama>.js atau buat otomatis dengan `.newplugin <nama> [kategori]`.
// Ganti __NAME__ / __CATEGORY__ lalu isi `execute`. Hot-reload otomatis memuat file baru.
import { parseFlags } from "@/core/flags.js";

export default {
  name: "__NAME__",
  aliases: [],
  description: "Deskripsi singkat perintah",
  category: "__CATEGORY__",
  example: ".__NAME__ <teks> --flag nilai",
  // owner: true, admin: true, botAdmin: true, group: true, private: true, premium: true, limit: true, cooldown: 5,

  // Semua anggota ctx langsung bisa didestruktur: sock, ctx, msg, app, args, query, text, prefix, reply, react, isOwner, ...
  async execute({ ctx, query, prefix }) {
    const { flags, rest } = parseFlags(query);
    if (!rest) return ctx.usage(`${prefix}__NAME__ <teks>`); // template balasan standar (.settemplate)

    await ctx.wait("Sedang diproses…");
    try {
      // Kirim lewat namespace ctx.send.*: cta, list, poll, pollImage, carousel, contact, code, html, doc, card, answer, music, to
      await ctx.send.card({ title: "__NAME__", text: rest });
      return ctx.ok("Selesai.");
    } catch (e) {
      return ctx.fail(e.message);
    }
  }

  // Opsional: dijalankan untuk setiap pesan (sebelum perintah). Kembalikan true untuk menghentikan pemrosesan.
  // async before({ ctx, msg, isOwner }) { return false; }
};
