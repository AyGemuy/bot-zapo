import { autobind } from "@/helper/autobind.js";
// Inti RPG: satu sumber untuk skema inventory, rumus level/exp, dan fungsi tambah/ambil item.
// Dipakai handler, db, helper dan semua plugin RPG agar data tetap sinkron.

/** Skema inventory bawaan (kategori → item). Item baru cukup ditambah di sini. */
const INVENTORY = {
  ores: ["coal", "stone", "iron", "gold", "diamond", "platinum"],
  material: ["wood", "leather", "meat"],
  nature: ["spice", "water_jug", "bait"],
  fruit: ["strawberry", "banana", "grape", "apple", "orange"],
  vegetable: ["carrot", "potato", "cabbage", "onion", "tomato", "corn"],
  fish: ["anchovy", "catfish", "carp", "tuna", "salmon", "swordfish", "pufferfish", "squid", "shrimp", "clownfish"],
  food: ["bread", "rice", "grilled_fish", "steak", "fruit_salad", "roast_chicken"],
  drink: ["water", "juice", "herbal_tea", "mana_potion", "elixir"],
  tools: ["pickaxe_iron", "pickaxe_diamond", "rod_wood", "rod_premium"],
  weapon: ["sword_stone", "sword_iron", "sword_diamond", "sword_light", "sword_dark"],
  armor: ["armor_leather", "armor_iron", "armor_crystal"],
  crate: ["common", "uncommon", "legendary", "mythic", "secret"]
};
// kunci lama yang dipindahkan: "kategori.item" lama → baru
const MIGRATE = { "nature.wood": "material.wood", "nature.leather": "material.leather" };

/** Perubahan status per naik level (satu tempat, dipakai handler & plugin). */
const LEVEL_GAIN = { hpMax: 15, manaMax: 10, atk: 4, def: 2 };

/** Nama, emoji dan sumber item untuk `.item` (data mudah didapat). */
const ITEMS = {
  "ores.coal": ["Batu Bara", "⬛", "mine, cavern, dungeon"],
  "ores.stone": ["Batu Alam", "🪨", "mine"],
  "ores.iron": ["Bijih Besi", "⛓️", "mine, cavern, dungeon"],
  "ores.gold": ["Bijih Emas", "🪙", "mine, cavern, dungeon"],
  "ores.diamond": ["Diamond", "💎", "mine, cavern, open"],
  "ores.platinum": ["Platinum", "💠", "mine, cavern, open"],
  "material.wood": ["Kayu", "🪵", "rest, quest"],
  "material.leather": ["Kulit", "🟫", "adventure, open"],
  "material.meat": ["Daging", "🥩", "adventure, dungeon"],
  "nature.bait": ["Umpan", "🪱", "shop, daily"],
  "nature.spice": ["Rempah", "🧂", "farm, shop"],
  "nature.water_jug": ["Kendi Air", "🏺", "farm, shop"],
  "fruit.apple": ["Apel", "🍎", "farm, shop"],
  "fruit.banana": ["Pisang", "🍌", "farm, shop"],
  "fruit.orange": ["Jeruk", "🍊", "farm, shop"],
  "fruit.grape": ["Anggur", "🍇", "farm, shop"],
  "fruit.strawberry": ["Stroberi", "🍓", "farm, shop"],
  "vegetable.carrot": ["Wortel", "🥕", "farm, shop"],
  "vegetable.potato": ["Kentang", "🥔", "farm, shop"],
  "vegetable.tomato": ["Tomat", "🍅", "farm, shop"],
  "vegetable.corn": ["Jagung", "🌽", "farm, shop"],
  "vegetable.cabbage": ["Kol", "🥬", "farm"],
  "vegetable.onion": ["Bawang", "🧅", "farm"],
  "drink.water": ["Air", "💧", "shop, daily"],
  "drink.mana_potion": ["Mana Potion", "🔮", "shop, daily, open"],
  "drink.elixir": ["Elixir", "⚗️", "shop, adventure"],
  "crate.common": ["Common Crate", "📦", "daily, mine, adventure"],
  "crate.uncommon": ["Uncommon Crate", "🎁", "mine, adventure, dungeon"],
  "crate.legendary": ["Legendary Crate", "👑", "dungeon, raid"],
  "crate.mythic": ["Mythic Crate", "🔱", "raid, tower"],
  "crate.secret": ["Secret Crate", "🗝️", "raid"]
};

class RpgService {
  constructor() {
    autobind(this, ["defaultInventory", "ensure", "count", "has", "add", "take", "expNeeded", "levelUp", "bonus", "gainExp", "gainMoney", "spend", "findItem", "itemInfo", "profile"]);
  }

  defaultInventory() {
    const inv = {};
    for (const [c, items] of Object.entries(INVENTORY)) {
      inv[c] = {};
      for (const i of items) inv[c][i] = 0;
    }
    return inv;
  }

  /** Lengkapi data pemain: kolom status, kategori/item inventory yang kurang, dan pindahkan kunci lama. */
  ensure(user) {
    if (!user || typeof user !== "object") return user;
    const num = (k, d) => {
      const v = Number(user[k]);
      user[k] = Number.isFinite(v) ? v : d;
    };
    num("level", 1);
    if (user.level < 1) user.level = 1;
    num("exp", 0);
    num("hpMax", 100);
    num("manaMax", 50);
    num("hp", user.hpMax);
    num("mana", user.manaMax);
    num("atk", 10);
    num("def", 5);
    num("money", 0);
    if (user.hp > user.hpMax) user.hp = user.hpMax;
    if (user.mana > user.manaMax) user.mana = user.manaMax;
    if (user.money < 0) user.money = 0;
    user.equipped ||= { weapon: null, armor: null };
    if (typeof user.inventory !== "object" || !user.inventory) user.inventory = {};
    const inv = user.inventory;
    for (const [c, items] of Object.entries(INVENTORY)) {
      if (typeof inv[c] !== "object" || !inv[c]) inv[c] = {};
      for (const i of items) if (!Number.isFinite(inv[c][i])) inv[c][i] = 0;
    }
    for (const [from, to] of Object.entries(MIGRATE)) {
      const [fc, fi] = from.split(".");
      const [tc, ti] = to.split(".");
      const n = Number(inv[fc]?.[fi]) || 0;
      if (n > 0) {
        inv[tc][ti] += n;
        inv[fc][fi] = 0;
      }
    }
    user.cooldown ||= {};
    return user;
  }

  _split(key) {
    const [c, ...r] = String(key).split(".");
    return [c, r.join(".")];
  }

  count(user, key) {
    const [c, i] = this._split(key);
    return Number(user?.inventory?.[c]?.[i]) || 0;
  }

  has(user, key, n = 1) {
    return this.count(user, key) >= n;
  }

  /** Tambah item (kategori dibuat bila belum ada, tidak lagi hilang diam-diam). */
  add(user, key, n = 1) {
    const [c, i] = this._split(key);
    if (!c || !i) return 0;
    user.inventory ||= {};
    user.inventory[c] ||= {};
    user.inventory[c][i] = Math.max(0, (Number(user.inventory[c][i]) || 0) + n);
    return user.inventory[c][i];
  }

  /** Ambil item; false (tanpa mengubah apa pun) bila stok kurang. */
  take(user, key, n = 1) {
    if (!this.has(user, key, n)) return false;
    this.add(user, key, -n);
    return true;
  }

  expNeeded(level) {
    return Math.max(1, Math.floor(Number(level) || 1)) * 100;
  }

  /** Naikkan level selama exp cukup. Mengembalikan { isLevelUp, oldLevel, newLevel, levels }. */
  levelUp(user) {
    this.ensure(user);
    const oldLevel = user.level;
    while (user.exp >= this.expNeeded(user.level)) {
      user.exp -= this.expNeeded(user.level);
      user.level += 1;
      for (const [k, v] of Object.entries(LEVEL_GAIN)) user[k] += v;
      user.hp = user.hpMax;
      user.mana = user.manaMax;
    }
    return { isLevelUp: user.level > oldLevel, oldLevel, newLevel: user.level, levels: user.level - oldLevel };
  }

  /** Pengali permanen dari Prestige (+10% per tingkat). */
  bonus(user) {
    return 1 + 0.1 * (Number(user?.prestige) || 0);
  }

  gainExp(user, n) {
    this.ensure(user);
    user.exp += Math.max(0, Math.floor((Number(n) || 0) * this.bonus(user)));
    return this.levelUp(user);
  }

  gainMoney(user, n) {
    n = Number(n) || 0;
    user.money = Math.max(0, (Number(user.money) || 0) + Math.floor(n > 0 ? n * this.bonus(user) : n));
    return user.money;
  }

  /** Kurangi uang; false bila saldo kurang. */
  spend(user, n) {
    n = Math.floor(Number(n) || 0);
    if ((Number(user.money) || 0) < n) return false;
    user.money -= n;
    return true;
  }

  /** Cari item dari ketikan: "iron", "ores.iron", "bijih besi", "besi". */
  findItem(q) {
    const s = String(q || "").toLowerCase().trim().replace(/\s+/g, "_");
    if (!s) return null;
    const all = Object.entries(INVENTORY).flatMap(([c, l]) => l.map(i => `${c}.${i}`));
    const exact = all.find(k => k === s || k.split(".")[1] === s);
    if (exact) return exact;
    const byName = Object.entries(ITEMS).find(([, v]) => v[0].toLowerCase().replace(/\s+/g, "_") === s);
    if (byName) return byName[0];
    return all.find(k => k.split(".")[1].includes(s)) || Object.entries(ITEMS).find(([, v]) => v[0].toLowerCase().includes(s.replace(/_/g, " ")))?.[0] || null;
  }

  itemInfo(key) {
    const [c, i] = this._split(key);
    const m = ITEMS[key];
    const nice = i.replace(/_/g, " ").replace(/\b\w/g, x => x.toUpperCase());
    return { key, name: m?.[0] || nice, emoji: m?.[1] || "📦", from: m?.[2] || "", cat: c };
  }

  /** Ringkasan pemain (satu sumber untuk kartu/teks). */
  profile(user) {
    this.ensure(user);
    return {
      level: user.level,
      exp: user.exp,
      need: this.expNeeded(user.level),
      hp: `${user.hp}/${user.hpMax}`,
      mana: `${user.mana}/${user.manaMax}`,
      atk: user.atk,
      def: user.def,
      money: user.money
    };
  }
}

const rpgService = new RpgService();
const { defaultInventory, ensure, count, has, add, take, expNeeded, levelUp, gainExp, gainMoney, spend, findItem, itemInfo, profile } = rpgService;

export { defaultInventory, ensure, count, has, add, take, expNeeded, levelUp, gainExp, gainMoney, spend, findItem, itemInfo, profile, INVENTORY, ITEMS, LEVEL_GAIN };
export { rpgService };
