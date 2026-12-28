// Mesin slot: .slot [taruhan] — tiga sama = 5×, dua sama = 2×.
import { gainMoney } from "@/rpg/core.js";
import { saveDB } from "@/helper/utils/util.js";

const ICONS = ["🍒", "🍋", "🍇", "🔔", "⭐", "💎"];
const spin = () => ICONS[Math.floor(Math.random() * ICONS.length)];

export default {
  name: "slot",
  aliases: [],
  description: "Mesin slot dengan taruhan uang RPG",
  example: "slot 500",
  category: "Game",
  cooldown: 5,
  async execute({ ctx }) {
    const user = app.db?.user?.[ctx.sender];
    const bet = Math.floor(Number(ctx.args?.[0] ?? 100));
    if (!(bet >= 10)) return ctx.usage(`${ctx.prefix || "."}slot <taruhan minimal 10>`);
    const have = Number(user?.money ?? 0);
    if (!user || have < bet) return ctx.fail(`Uangmu tidak cukup (punya ${have}).`);
    const r = [spin(), spin(), spin()];
    const kind = new Set(r).size;
    const delta = kind === 1 ? bet * 4 : kind === 2 ? bet : -bet;
    if (delta > 0) gainMoney(user, delta);
    else user.money = have + delta;
    saveDB();
    return ctx.reply(`🎰  ${r.join("  |  ")}\n\n${delta > 0 ? `Menang +${delta}` : `Kalah ${delta}`} · saldo ${user.money}`);
  }
};
