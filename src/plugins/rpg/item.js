// Data RPG mudah didapat: .item (ringkasan sumber daya) dan .item <nama> (jumlah milikmu + cara mendapatkannya).
import { INVENTORY, count, ensure, findItem, itemInfo, profile } from "@/rpg/core.js";

const SUMMARY = ["ores.iron", "ores.coal", "ores.gold", "ores.diamond", "material.wood", "material.leather", "material.meat", "crate.common"];

export default {
  name: "item",
  aliases: ["resource", "sumberdaya", "cariitem", "iteminfo", "bahan"],
  description: "Cek jumlah bahan/item milikmu dan dari mana mendapatkannya",
  category: "RPG",
  example: ".item iron  |  .item",
  async execute({ ctx, app }) {
    const p = ctx.prefix || ".";
    const user = app.db?.user?.[ctx.sender];
    if (!user) return ctx.fail("Data pemain belum ada. Kirim satu pesan dulu.");
    ensure(user);
    const q = (ctx.query || ctx.args?.join(" ") || "").trim();
    if (!q) {
      const pr = profile(user);
      const rows = SUMMARY.map(k => {
        const i = itemInfo(k);
        return `${i.emoji} ${i.name} : *${count(user, k)}*`;
      });
      return ctx.reply(
        `–  *S U M B E R  D A Y A*\n\n*Level* : Lv. ${pr.level} (${pr.exp}/${pr.need} XP)\n*Uang* : Rp ${Number(pr.money).toLocaleString("id-ID")}\n\n${rows.join("\n")}\n\n_Detail: ${p}item <nama>  •  Semua: ${p}inv_`
      );
    }
    const key = findItem(q);
    if (!key) {
      const cats = Object.keys(INVENTORY).join(", ");
      return ctx.fail(`Item "${q}" tidak ditemukan. Contoh: ${p}item iron. Kategori: ${cats}.`);
    }
    const i = itemInfo(key);
    const from = i.from ? i.from.split(", ").map(c => `${p}${c}`).join("  ") : "belum ada sumber khusus";
    return ctx.reply(
      `${i.emoji} *${i.name}*\n\n*Kamu punya* : ${count(user, key)}\n*Dapatkan dari* : ${from}\n*Kode* : ${key}`
    );
  }
};
