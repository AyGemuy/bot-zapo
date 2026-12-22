// Pencapaian: dihitung langsung dari data pemain (level, uang, rep, prestige, tarikan gacha, koleksi item). Klaim hadiah sekali.
import { add, ensure } from "@/rpg/core.js";
import { saveDB } from "@/helper/utils/util.js";

const total = u => Object.values(u.inventory ?? {}).reduce((s, c) => s + Object.values(c ?? {}).reduce((a, n) => a + (Number(n) || 0), 0), 0);
export const LIST = [
  { id: "lv10", name: "Petualang Muda", desc: "Capai level 10", ok: u => u.level >= 10, money: 3000 },
  { id: "lv30", name: "Veteran", desc: "Capai level 30", ok: u => u.level >= 30, money: 15000, item: "crate.uncommon" },
  { id: "lv60", name: "Pahlawan", desc: "Capai level 60", ok: u => u.level >= 60, money: 60000, item: "crate.legendary" },
  { id: "rich", name: "Saudagar", desc: "Pegang 100.000 uang", ok: u => u.money >= 1e5, money: 10000 },
  { id: "banker", name: "Nasabah Prioritas", desc: "Saldo bank ≥ 50.000", ok: u => (u.bank?.bal ?? 0) >= 5e4, money: 8000 },
  { id: "hoard", name: "Kolektor", desc: "Punya 200 item", ok: u => total(u) >= 200, money: 5000, item: "crate.common" },
  { id: "gacha", name: "Penjudi Gacha", desc: "Tarik gacha 50 kali", ok: u => (u.gacha?.pulls ?? 0) >= 50, money: 5000 },
  { id: "rep", name: "Disukai Banyak Orang", desc: "Reputasi 10", ok: u => (u.rep ?? 0) >= 10, money: 4000 },
  { id: "rebirth", name: "Terlahir Kembali", desc: "Prestige 1", ok: u => (u.prestige ?? 0) >= 1, money: 20000, item: "crate.mythic" }
];

export default {
  name: "achievement",
  aliases: ["pencapaian", "achv", "prestasi", "klaimachv"],
  description: "Daftar pencapaian & klaim hadiah: .achievement · .achievement klaim",
  example: ".achievement klaim",
  category: "RPG",
  cooldown: 3,
  async execute({ ctx }) {
    const u = app.db?.user?.[ctx.sender];
    if (!u) return ctx.fail("Data pemain belum ada.");
    ensure(u);
    const got = (u.achievements ||= {});
    if (/klaim|claim/i.test(`${ctx.arg(0)} ${ctx.cmd}`)) {
      const ready = LIST.filter(a => !got[a.id] && a.ok(u));
      if (!ready.length) return ctx.reply("Belum ada pencapaian baru untuk diklaim.");
      let money = 0;
      for (const a of ready) {
        got[a.id] = Date.now();
        money += a.money;
        if (a.item) add(u, a.item, 1);
      }
      u.money += money;
      saveDB();
      return ctx.reply(`🏅 *Klaim ${ready.length} pencapaian*\n${ready.map(a => `• ${a.name}`).join("\n")}\n\n*Hadiah* : ${money.toLocaleString("id-ID")} uang${ready.some(a => a.item) ? " + crate" : ""}`);
    }
    const lines = LIST.map(a => {
      const done = !!got[a.id];
      const can = !done && a.ok(u);
      return `${done ? "✅" : can ? "🎁" : "⬜"} *${a.name}* — ${a.desc}${can ? "  _(klaim!)_" : ""}`;
    });
    return ctx.reply(`*Pencapaian* (${Object.keys(got).length}/${LIST.length})\n\n${lines.join("\n")}\n\n🎁 = siap diklaim → .achievement klaim`);
  }
};
