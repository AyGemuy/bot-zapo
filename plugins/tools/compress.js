import * as compress from "@/media/compress.js";

const fmt = n => (n >= 1048576 ? `${(n / 1048576).toFixed(2)} MB` : `${(n / 1024).toFixed(1)} KB`);

// .compress           → balas gambar/video/audio: dikecilkan tanpa turun kualitas (hasil dipakai hanya bila lebih kecil & lolos cek kualitas)
// .compress status    → pengaturan kompresi otomatis saat bot mengirim media
// .compress auto <image|video|audio> <on|off> (owner)
export default {
  name: "compress",
  aliases: ["kompres", "kecilkan", "shrink", "optimize"],
  description: "Kecilkan ukuran gambar/video/audio tanpa menurunkan kualitas",
  category: "Tools",
  example: "Balas media dengan .compress | .compress status | .compress auto video on",
  async execute({ ctx, prefix, isOwner }) {
    const [a, kind, val] = (ctx.args || []).map(x => String(x).toLowerCase());

    if (a === "status" || a === "auto") {
      if (a === "auto") {
        if (!isOwner) return ctx.warn("Hanya owner yang dapat mengubah kompresi otomatis.");
        if (!["image", "video", "audio"].includes(kind) || !["on", "off"].includes(val))
          return ctx.usage(`${prefix}compress auto <image|video|audio> <on|off>`);
        compress.setCompressConfig({ [kind]: val === "on" });
      }
      const c = compress.getCompressConfig();
      const on = v => (v ? "aktif" : "mati");
      return ctx.info(
        `Kompresi otomatis saat bot mengirim media\n┌ ◦ *Gambar* : ${on(c.image)}\n│ ◦ *Video* : ${on(c.video)} _(lebih lambat)_\n└ ◦ *Audio* : ${on(c.audio)}\n\nUbah: ${prefix}compress auto video on`
      );
    }

    const mime = (ctx.mimetype || ctx.quoted?.mimetype || "").toLowerCase();
    const isMedia = ctx.isMedia || ctx.quoted?.isMedia;
    if (!isMedia || !/^(image|video|audio)\//.test(mime))
      return ctx.usage(`Balas gambar / video / audio dengan ${prefix}compress`);

    await ctx.react("⏳");
    const buf = await ctx.download();
    if (!Buffer.isBuffer(buf)) return ctx.fail("Media tidak dapat diunduh.");
    const r = await compress.compressMedia(buf);
    await ctx.react(r.kept ? "ℹ️" : "✅");
    if (r.kept)
      return ctx.info(
        `Sudah efisien — dibiarkan apa adanya (${fmt(r.original)}).\n_Alasan: ${r.method}_`
      );

    const kind2 = mime.split("/")[0];
    const name = `compressed.${{ image: mime.includes("png") ? "png" : "jpg", video: "mp4", audio: r.method.startsWith("flac") ? "flac" : mime.split("/")[1] || "mp3" }[kind2]}`;
    const outMime =
      kind2 === "image"
        ? mime.includes("png")
          ? "image/png"
          : "image/jpeg"
        : kind2 === "video"
          ? "video/mp4"
          : mime;
    await ctx.send.doc(r.buffer, name, "", { mimetype: outMime });
    return ctx.ok(
      `Ukuran: ${fmt(r.original)} → *${fmt(r.size)}* (hemat ${(r.ratio * 100).toFixed(1)}%)\n┌ ◦ *Metode* : ${r.method}\n└ ◦ *Kualitas* : ${r.psnr ? (r.psnr >= 99 ? "identik (lossless)" : `PSNR ${r.psnr} dB (tak terbedakan)`) : "asli dipertahankan"}`
    );
  }
};
