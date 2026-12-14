// .pollimage Judul | opsi 1 | opsi 2 …  → gambar (kirim/balas, atau --img=URL, banyak URL dipisah koma = album) + poll.
// Opsi "Label>.perintah" menjalankan perintah saat dipilih. Flag di judul: --multi --anon --add --kuis=<opsi benar> --tutup=<menit>
import { parseFlags } from "@/helper/utils/util.js";

const USAGE = p =>
  `Format: *${p}pollimage Judul | opsi 1 | opsi 2*\nKirim/balas gambar, atau tambah \`--img=https://…jpg\` (beberapa URL dipisah koma → album).\n\nFlag di judul:\n◦ \`--multi\` pilihan ganda\n◦ \`--anon\` suara anonim\n◦ \`--add\` peserta boleh menambah opsi\n◦ \`--kuis=Opsi benar\` mode kuis\n◦ \`--tutup=60\` tutup otomatis (menit)\n◦ Opsi \`Ping>.ping\` menjalankan perintah`;

export default {
  name: "pollimage",
  aliases: ["pollimg", "pollfoto"],
  description:
    "Poll dengan gambar/album: multi-pilih, anonim, tambah opsi, kuis, tutup otomatis, opsi perintah",
  category: "Tools",
  example: ".pollimage Pilih menu --anon | Ping>.ping | Menu>.menu | Santai",
  async execute({ sock, ctx }) {
    const { flags, rest } = parseFlags(String(ctx.query || ctx.text || ""), { raw: true });
    const parts = rest
      .split("|")
      .map(s => s.trim())
      .filter(Boolean);
    if (parts.length < 3) return ctx.reply(USAGE(ctx.prefix || "."));
    const name = parts[0].slice(0, 120);
    const values = parts
      .slice(1, 13)
      .map(o =>
        o.includes(">") ? `${o.split(">")[0].trim()}|${o.split(">").slice(1).join(">").trim()}` : o
      );
    const commands = parts.some(o => o.includes(">"));
    let images = String(flags.img || "")
      .split(",")
      .map(s => s.trim())
      .filter(u => /^https?:\/\//i.test(u));
    if (!images.length) {
      const holder =
        ctx.isMedia && /image|sticker/.test(ctx.mediaType || ctx.mimetype || "")
          ? ctx
          : ctx.quoted?.isMedia
            ? ctx.quoted
            : null;
      if (!holder)
        return ctx.reply(
          "❌ Kirim/balas *gambar*, atau pakai `--img=URL`.\n\n" + USAGE(ctx.prefix || ".")
        );
      const buf = await holder.download();
      if (!buf) return ctx.fail("Gagal mengunduh gambar.");
      images = [buf];
    }
    const kuis = typeof flags.kuis === "string" ? flags.kuis : "";
    if (kuis && !values.map(v => v.split("|")[0].trim().toLowerCase()).includes(kuis.toLowerCase()))
      return ctx.fail("Opsi benar pada `--kuis` harus sama dengan salah satu opsi.");
    const minutes = Number(flags.tutup);
    await ctx.react("⏳");
    try {
      await ctx.send.pollImage(images, name, values, {
        commands,
        caption: `*${name}*`,
        selectableCount: flags.multi ? values.length : 1,
        hideParticipantName: !!flags.anon,
        allowAddOption: !!flags.add,
        quiz: kuis || undefined,
        endDate: minutes > 0 ? new Date(Date.now() + minutes * 6e4) : undefined
      });
      await ctx.react("✅");
    } catch (e) {
      await ctx.react("❌");
      return ctx.fail(`Poll gagal: ${e?.message || e}`);
    }
  }
};
