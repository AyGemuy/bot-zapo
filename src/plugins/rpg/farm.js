// Kebun: panen buah & sayur (bahan .cook), kadang rempah/kendi air. Memakai inti RPG bersama.
import { INVENTORY, add, ensure, gainExp, itemInfo } from "@/rpg/core.js";

const COOLDOWN = 10 * 60 * 1e3;
const pick = (a, n) => [...a].sort(() => Math.random() - 0.5).slice(0, n);
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

export default {
  name: "farm",
  aliases: ["kebun", "panen", "berkebun"],
  description: "Berkebun: panen buah & sayur untuk bahan masak",
  category: "RPG",
  limit: false,
  example: ".farm",
  async execute({ ctx, app }) {
    const user = app.db?.user?.[ctx.sender];
    if (!user) return ctx.fail("Data pemain belum ada. Kirim satu pesan dulu.");
    ensure(user);
    const now = Date.now();
    const last = user.cooldown.farm || 0;
    if (now - last < COOLDOWN) {
      const s = Math.ceil((COOLDOWN - (now - last)) / 1e3);
      return ctx.reply(`🌱 Kebun belum siap panen.\n\n*Tunggu* : ${Math.floor(s / 60)}m ${s % 60}s`);
    }
    user.cooldown.farm = now;
    const lines = [];
    for (const [cat, n] of [["fruit", 2], ["vegetable", 2]]) {
      for (const item of pick(INVENTORY[cat], n)) {
        const q = rnd(1, 3);
        add(user, `${cat}.${item}`, q);
        const i = itemInfo(`${cat}.${item}`);
        lines.push(`${i.name} +${q}`);
      }
    }
    if (Math.random() < 0.35) {
      add(user, "nature.spice", 1);
      lines.push("Rempah Dapur +1");
    }
    if (Math.random() < 0.2) {
      add(user, "nature.water_jug", 1);
      lines.push("Kendi Air +1");
    }
    const xp = rnd(8, 20);
    const lv = gainExp(user, xp);
    await db.write(app.db).catch?.(() => {});
    const up = lv.isLevelUp ? `\n\n🎉 *Level Up* : Lv. ${lv.oldLevel} ➔ *Lv. ${lv.newLevel}*` : "";
    return ctx.reply(
      `🌾 *Panen Kebun*\n\n${lines.map(l => `• ${l}`).join("\n")}\n\n*EXP* : +${xp} (${user.exp}/${user.level * 100})${up}\n\n_Masak: ${ctx.prefix || "."}cook  •  Jual: ${ctx.prefix || "."}shop sell_`
    );
  }
};
