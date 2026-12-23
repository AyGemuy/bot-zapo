// Anti-delete vault: daftar pesan yang dihapus pengirimnya (teks tersimpan, maks 200 entri)
import * as vd from "@/services/vaultdel.js";

export default {
  name: "deleted",
  aliases: ["dihapus", "delvault"],
  description: "Lihat pesan yang baru dihapus di chat ini: .deleted [jumlah]",
  example: ".deleted 5",
  category: "Group",
  admin: true,
  async execute({ ctx }) {
    const n = ctx.num(0, { min: 1, max: 20, int: true, def: 8 });
    const l = vd.list().filter(x => x.chat === ctx.id).slice(-n).reverse();
    if (!l.length) return ctx.reply("Belum ada pesan terhapus yang terekam.");
    return ctx.reply(
      "*Pesan terhapus*\n\n" +
        l.map(x => `• ${new Date(x.at + 8 * 3600e3).toISOString().slice(5, 16).replace("T", " ")} — @${x.sender.split("@")[0]} [${x.type}]\n  ${x.text ? x.text.slice(0, 300) : "_(media/tanpa teks)_"}`).join("\n"),
      { mentions: l.map(x => x.sender) }
    );
  }
};
