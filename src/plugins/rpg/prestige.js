// Prestige / Rebirth: reset level & uang demi pengali permanen +10% exp & uang per tingkat. Item tetap dibawa.
import { ensure, defaultInventory } from "@/rpg/core.js";
import { saveDB } from "@/helper/utils/util.js";

const REQ = p => 30 + p * 10; // level minimum untuk prestige ke-(p+1)
const MAX = 20;

export default {
  name: "prestige",
  aliases: ["rebirth", "reinkarnasi"],
  description: "Rebirth: reset level & uang, dapat +10% exp/uang permanen per tingkat: .prestige · .prestige confirm",
  example: ".prestige",
  category: "RPG",
  async execute({ ctx }) {
    const user = app.db?.user?.[ctx.sender];
    if (!user) return ctx.fail("Data pemain belum ada.");
    ensure(user);
    const p = user.prestige ?? 0;
    const need = REQ(p);
    if (p >= MAX) return ctx.reply(`👑 Kamu sudah di tingkat prestige maksimum (*${MAX}*).`);
    const info = `*Prestige* : ${p} (pengali ×${(1 + 0.1 * p).toFixed(1)})\n*Syarat* : level ${need} (kamu ${user.level})\n*Berikutnya* : ×${(1 + 0.1 * (p + 1)).toFixed(1)}`;
    if (user.level < need) return ctx.reply(`${info}\n\nBelum memenuhi syarat.`);
    if (String(ctx.arg(0)).toLowerCase() !== "confirm")
      return ctx.reply(`${info}\n\n⚠️ Level, exp, uang, dan statistik direset ke awal. *Inventory & equipment tetap*.\nKetik *.prestige confirm* untuk melanjutkan.`);
    const keep = { inventory: user.inventory, equipped: user.equipped, cooldown: user.cooldown, gacha: user.gacha };
    Object.assign(user, { level: 1, exp: 0, money: 1000, hpMax: 100, manaMax: 50, hp: 100, mana: 50, atk: 10, def: 5, ...keep, prestige: p + 1 });
    ensure(user);
    saveDB();
    return ctx.reply(`✨ *REBIRTH berhasil!*\nTingkat prestige: *${p + 1}* — pengali exp & uang ×${(1 + 0.1 * (p + 1)).toFixed(1)} permanen.\nSelamat memulai lagi dari level 1 dengan bonus.`);
  }
};
