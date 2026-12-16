// Kerangka plugin terbaru. Salin ke src/plugins/<kategori>/<nama>.js atau buat otomatis dengan `.newplugin <nama> [kategori]`.
// Ganti __NAME__ / __CATEGORY__ lalu isi `execute`. Hot-reload otomatis memuat file baru.
import { parseFlags } from "@/helper/utils/util.js";

export default {
  name: "__NAME__",
  aliases: [],
  description: "Deskripsi singkat perintah",
  category: "__CATEGORY__",
  example: ".__NAME__ <teks> --flag nilai",
  // Deklaratif (dicek otomatis sebelum execute): owner, admin, botAdmin, group, private, premium, limit, register, nsfw, cooldown (dtk)
  // Baru: needs: "text" | "quoted" | "mention" | "target" | "url" | "media" | "image" | "video" | "audio" | "sticker" (atau array)
  //       args: { min, max, usage }   timeout: 60 (dtk)   retry: 1 (ulang otomatis bila galat jaringan sementara)
  needs: "text",
  timeout: 60,

  // Semua anggota ctx langsung bisa didestruktur: sock, ctx, msg, app, args, query, text, prefix, reply, react, isOwner, ...
  async execute({ ctx, query, prefix }) {
    const { flags, rest } = parseFlags(query);
    // Database global `db` (tanpa impor): db.save({ col: "demo", id: ctx.sender, data: { last: Date.now() } });
    //   db.inc({ col: "user", id: ctx.sender, key: "exp", by: 5 }) · db.get({ col, id }) · db.delete({ col, id })
    // Helper pintar di ctx (otomatis): target() mention/reply/nomor · num(i,{min,max,def}) · arg(i) · flag("hd") · input() teks/reply
    //   url()/urls() · getMedia("image") → {buffer,type,mime} · http(url,{query,json,timeout,retries}) · retry(fn) · cooldown(key,dtk) · pick(arr)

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
