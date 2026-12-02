// .pollimage Judul | opsi 1 | opsi 2 …  (kirim/reply gambar) → gambar + poll. Opsi "Label>.perintah" menjalankan perintah saat dipilih.
export default {
  name: "pollimage",
  aliases: ["pollimg", "polgambar", "pollfoto"],
  description: "Kirim poll dengan gambar (opsi bisa menjalankan perintah)",
  category: "Tools",
  example: ".pollimage Pilih menu | Ping>.ping | Menu>.menu | Santai",
  group: false,
  execute: async (sock, ctx) => {
    const parts = String(ctx.query || ctx.text || "")
      .split("|")
      .map(s => s.trim())
      .filter(Boolean);
    if (parts.length < 3)
      return ctx.reply(
        `Format: *${ctx.prefix}pollimage Judul | opsi 1 | opsi 2*\nKirim atau balas gambar. Opsi dapat memicu perintah: \`Ping>.ping\`.\n\nOpsi: tambahkan \`--multi\` di judul untuk pilihan ganda.`
      );
    const multi = /--multi/.test(parts[0]);
    const name = parts[0]
      .replace(/--multi/g, "")
      .trim()
      .slice(0, 120);
    const values = parts
      .slice(1, 13)
      .map(o =>
        o.includes(">") ? `${o.split(">")[0].trim()}|${o.split(">").slice(1).join(">").trim()}` : o
      );
    const commands = parts.some(o => o.includes(">"));
    if (!ctx.isMedia || !/image|sticker/.test(ctx.mediaType || ctx.mimetype || ""))
      return ctx.reply("❌ Kirim atau balas *gambar* bersama perintah ini.");
    await ctx.react("⏳");
    const buf = await ctx.download();
    if (!buf) return ctx.reply("❌ Gagal mengunduh gambar.");
    await ctx.sendPollImage(buf, name, values, {
      commands,
      selectableCount: multi ? values.length : 1,
      caption: `*${name}*`
    });
    await ctx.react("✅");
  }
};
