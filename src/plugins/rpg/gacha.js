// Gacha banner: 1x / 10x tarikan, sistem pity (SSR dijamin ≤ 80 tarikan, 10x menjamin minimal rare).
import { add, ensure, itemInfo, spend } from "@/rpg/core.js";
import { saveDB } from "@/helper/utils/util.js";

const COST = 1500;
const POOL = {
  N: { rate: 0.7, label: "⚪ Biasa", items: ["ores.coal", "ores.stone", "material.wood", "nature.bait", "fruit.apple", "vegetable.carrot"] },
  R: { rate: 0.25, label: "🔵 Langka", items: ["ores.iron", "ores.gold", "material.leather", "material.meat", "drink.mana_potion", "food.steak", "crate.common", "crate.uncommon"] },
  SR: { rate: 0.04, label: "🟣 Epik", items: ["ores.diamond", "ores.platinum", "crate.legendary", "drink.elixir", "weapon.sword_iron", "armor.armor_iron"] },
  SSR: { rate: 0.01, label: "🟡 Legendaris", items: ["weapon.sword_light", "weapon.sword_dark", "armor.armor_crystal", "crate.mythic", "crate.secret", "tools.pickaxe_diamond"] }
};
const SOFT = 60;
const HARD = 80;
const pick = a => a[Math.floor(Math.random() * a.length)];

export function roll(g, forceMin = null, rnd = Math.random) {
  g.pity = (g.pity ?? 0) + 1;
  let tier;
  if (g.pity >= HARD) tier = "SSR";
  else {
    const boost = g.pity > SOFT ? (g.pity - SOFT) * 0.04 : 0; // soft pity
    let x = rnd();
    const ssr = POOL.SSR.rate + boost;
    if (x < ssr) tier = "SSR";
    else {
      x -= ssr;
      tier = x < POOL.SR.rate ? "SR" : x < POOL.SR.rate + POOL.R.rate ? "R" : "N";
    }
  }
  if (forceMin === "R" && tier === "N") tier = "R";
  if (tier === "SSR") g.pity = 0;
  const key = pick(POOL[tier].items);
  return { tier, key };
}

export default {
  name: "gacha",
  aliases: ["gachapon", "tarik", "banner"],
  description: "Gacha item langka (1.500/tarik): .gacha · .gacha 10 · .gacha info — pity SSR ≤ 80 tarikan",
  example: ".gacha 10",
  category: "RPG",
  cooldown: 4,
  async execute({ ctx }) {
    const user = app.db?.user?.[ctx.sender];
    if (!user) return ctx.fail("Data pemain belum ada. Kirim satu pesan dulu.");
    ensure(user);
    const g = (user.gacha ||= { pity: 0, pulls: 0 });
    const a = String(ctx.arg(0, "1")).toLowerCase();
    if (a === "info") {
      return ctx.reply(
        `*Gacha Banner*\n\n${Object.entries(POOL).reverse().map(([, p]) => `${p.label} — ${(p.rate * 100).toFixed(0)}%`).join("\n")}\n\n*Harga* : ${COST.toLocaleString("id-ID")}/tarik (10x = ${(COST * 10).toLocaleString("id-ID")})\n*Pity* : ${g.pity}/${HARD} (rate SSR naik setelah ${SOFT}, dijamin di ${HARD})\n*Total tarikan* : ${g.pulls}\n*10x* menjamin minimal 🔵 Langka`
      );
    }
    const n = a === "10" || a === "x10" ? 10 : 1;
    if (!spend(user, COST * n)) return ctx.fail(`Uang kurang. Butuh *${(COST * n).toLocaleString("id-ID")}* (punya ${user.money.toLocaleString("id-ID")}).`);
    const results = [];
    let hasR = false;
    for (let i = 0; i < n; i++) {
      const r = roll(g, n === 10 && i === 9 && !hasR ? "R" : null);
      if (r.tier !== "N") hasR = true;
      g.pulls++;
      add(user, r.key, 1);
      results.push(r);
    }
    saveDB();
    const line = r => {
      const i = itemInfo(r.key);
      return `${POOL[r.tier].label.split(" ")[0]} ${i.emoji} ${i.name}`;
    };
    const best = results.reduce((m, r) => (Object.keys(POOL).indexOf(r.tier) > Object.keys(POOL).indexOf(m.tier) ? r : m));
    return ctx.reply(
      `🎰 *Gacha ${n}x*\n\n${results.map(line).join("\n")}\n\n*Terbaik* : ${POOL[best.tier].label}\n*Pity* : ${g.pity}/${HARD} · *Saldo* : ${user.money.toLocaleString("id-ID")}`
    );
  }
};
