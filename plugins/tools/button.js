import { parseButtonSpec } from "../../src/ui/buttons.js";

// .button — buat pesan tombol langsung dari chat (teks, gambar/video opsional, hingga 10 tombol).
function HELP(p) {
  return `– *B U A T  B U T T O N*

*Format* (satu tombol per baris, atau pisahkan dengan  //  ):
${p}button Isi pesan
footer: teks footer
title: judul (opsional)
image: https://gambar.jpg (opsional / reply gambar)
Ya|${p}ya
Tidak|${p}tidak
url:Buka Web|https://contoh.com
copy:Salin Kode|ABC123
call:Telepon|+628123456789
list:Pilih Menu|Seksi A>Satu=${p}satu~desc,Dua=${p}dua;Seksi B>Tiga=${p}tiga

┌ ◦ *Teks|id* — tombol balasan cepat (id = perintah/teks yang dikirim saat ditekan)
│ ◦ *url:* *copy:* *call:* *list:* — tombol khusus
│ ◦ Reply gambar/video/dokumen → jadi header pesan
└ ◦ Maks 10 tombol

*Contoh satu baris:*
${p}button Mau lanjut? // footer: Wudysoft // Ya|${p}ya // Tidak|${p}tidak // url:Web|https://contoh.com`;
}

export default {
  name: "button",
  aliases: ["buatbutton", "btn", "buttonmsg", "cta"],
  description:
    "Buat pesan tombol (quick reply, url, copy, call, daftar) dari chat — format ringkas",
  category: "Tools",
  example: ".button Mau lanjut? // Ya|.ya // Tidak|.tidak // url:Web|https://contoh.com",
  async execute(sock, ctx) {
    const p = ctx.prefix || ".";
    const raw = String(ctx.query || (ctx.args || []).join(" ") || "").trim();
    if (!raw || /^(help|bantuan|\?)$/i.test(raw)) return ctx.reply(HELP(p));
    let spec;
    try {
      spec = parseButtonSpec(raw);
    } catch (e) {
      return ctx.reply(`❌ ${e.message}\n\nKetik *${p}button* untuk melihat format.`);
    }
    if (!spec.text)
      return ctx.reply(`❌ Isi pesan kosong.\n\nKetik *${p}button* untuk melihat format.`);
    if (!spec.buttons.length)
      return ctx.reply(
        `❌ Belum ada tombol. Contoh: *Ya|${p}ya*\n\nKetik *${p}button* untuk melihat format.`
      );
    if (spec.buttons.length > 10) return ctx.reply("❌ Maksimal 10 tombol.");
    try {
      await ctx.react?.("⏳");
      const opts = { footer: spec.footer, title: spec.title };
      if (spec.image)
        opts[/\.(mp4|mov|webm|mkv)(\?|$)/i.test(spec.image) ? "video" : "image"] = spec.image;
      else if (
        ctx.quoted?.isMedia &&
        ctx.quoted.download &&
        ["image", "video", "document"].includes(ctx.quoted.mediaType)
      ) {
        const buf = await ctx.quoted.download();
        if (Buffer.isBuffer(buf) && buf.length) opts[ctx.quoted.mediaType] = buf;
      }
      await ctx.buttons(spec.text, spec.buttons, opts);
      await ctx.react?.("✅");
    } catch (e) {
      await ctx.react?.("❌");
      await ctx.reply(`❌ Gagal mengirim tombol: ${e?.message || e}`);
    }
  }
};
