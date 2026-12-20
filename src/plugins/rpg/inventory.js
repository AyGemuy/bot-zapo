import { gameUi } from "@/render/templates/gameui/index.js";
import { renderHtml } from "@/render/index.js";
const CRATE_REWARDS = {
  common: {
    name: "Common Crate",
    emoji: "📦",
    moneyMin: 1500,
    moneyMax: 3500,
    expMin: 20,
    expMax: 45,
    bait: 2
  },
  uncommon: {
    name: "Uncommon Crate",
    emoji: "🎁",
    moneyMin: 3500,
    moneyMax: 7500,
    expMin: 50,
    expMax: 90,
    bait: 4
  },
  legendary: {
    name: "Legendary Crate",
    emoji: "🏆",
    moneyMin: 1e4,
    moneyMax: 25e3,
    expMin: 150,
    expMax: 300,
    bait: 8
  },
  mythic: {
    name: "Mythic Crate",
    emoji: "👑",
    moneyMin: 35e3,
    moneyMax: 7e4,
    expMin: 500,
    expMax: 900,
    bait: 15
  },
  secret: {
    name: "Secret Crate",
    emoji: "🗝️",
    moneyMin: 1e5,
    moneyMax: 25e4,
    expMin: 1500,
    expMax: 3e3,
    bait: 30
  }
};
const WEAPON_BONUS = {
  sword_stone: 8,
  sword_iron: 18,
  sword_diamond: 35,
  sword_light: 60,
  sword_dark: 85
};
const ARMOR_BONUS = {
  armor_leather: 6,
  armor_iron: 15,
  armor_crystal: 32
};

function genInventoryHTML(data) {
  const {
    playerName, level, exp, expReq, hp, hpMax, mana, manaMax, money,
    wpnName, wpnRefine, armName, armRefine, totalAtk, totalDef,
    ores = {}, fish = {}, crates = {}, mats = {}, baitCount, consumableCount
  } = data;
  const pct = (a, b) => (b ? (a / b) * 100 : 0);
  const it = (icon, name, qty, rare = 0) => ({ icon, name, qty: qty || 0, rare });
  const items = [
    it("🪨", "Batu", ores.stone), it("⬛", "Coal", ores.coal), it("⛓️", "Iron", ores.iron, 1),
    it("🪙", "Gold", ores.gold, 2), it("💎", "Diamond", ores.diamond, 3), it("💠", "Platinum", ores.platinum, 4),
    it("🪵", "Kayu", mats.wood), it("🟫", "Kulit", mats.leather), it("🥩", "Daging", mats.meat),
    it("🍎", "Buah", mats.fruit), it("🥕", "Sayur", mats.vegetable), it("🧂", "Rempah", mats.spice),
    it("🏺", "Kendi", mats.water_jug), it("💧", "Air", mats.water), it("🪱", "Bait", baitCount), it("🍱", "Bekal", consumableCount),
    it("📦", "Common", crates.common), it("🎁", "Uncom", crates.uncommon, 1), it("🏆", "Legend", crates.legendary, 3), it("👑", "Mythic", crates.mythic, 4),
    it("🐟", "Teri", fish.anchovy), it("🐟", "Lele", fish.catfish), it("🐠", "Tuna", fish.tuna, 1), it("🍣", "Salmon", fish.salmon, 2)
  ].filter(i => i.qty > 0);
  const wpn = `${wpnName}${wpnRefine ? ` +${wpnRefine}` : ""}`;
  const arm = `${armName}${armRefine ? ` +${armRefine}` : ""}`;
  return gameUi.frame({
    theme: "dark",
    title: "Inventory",
    sub: `${playerName} • ⚔️ ${wpn} • 🛡️ ${arm}`,
    level,
    hpPct: pct(hp, hpMax), hpLabel: `${hp}/${hpMax}`,
    mpPct: pct(mana, manaMax), mpLabel: `${mana}/${manaMax}`,
    xpPct: pct(exp, expReq), xpLabel: `${exp}/${expReq}`,
    tabs: [
      { name: "TAS", sub: ".inv", on: true },
      { name: "TOKO", sub: ".shop" },
      { name: "CRAFT", sub: ".craft" },
      { name: "MASAK", sub: ".cook" }
    ],
    content: gameUi.grid(items.slice(0, 24), { cols: 6, minRows: 3 }),
    stats: [["⚔️", totalAtk], ["🛡️", totalDef]],
    footer: items.length > 24 ? `+${items.length - 24} item lain` : "",
    gold: money
  });
}
function renderHtmlToImage(html) {
  return renderHtml(html);
}
export default {
  name: "inventory",
  aliases: ["inv", "tas", "bag"],
  description:
    "Melihat tas inventaris, memasang perlengkapan, dan membuka peti hadiah dengan Dynamic HTML Canvas",
  category: "RPG",
  register: true,
  async before({ msg, sock, ctx }) {
    try {
      const isFromMe = Boolean(msg?.key?.fromMe || ctx?.isFromMe);
      if (isFromMe) return;
      const sender = ctx?.sender || msg?.key?.participant || msg?.key?.remoteJid;
      const text = (
        ctx?.text ||
        ctx?.query ||
        msg?.message?.conversation ||
        msg?.message?.extendedTextMessage?.text ||
        ""
      ).trim();
      if (/^[.#/!]?inv\s+(equip|open|pasang|buka)\s+[a-zA-Z0-9_]+/i.test(text)) {
      }
    } catch (e) {
      console.error("[INVENTORY BEFORE ERROR]:", e);
    }
  },
  async execute({ sock, ctx, msg, app }) {
    try {
      db.ensureUser(ctx.sender, ctx.pushname);
      const user = app.db.user[ctx.sender];
      const prefix = ctx.prefix || ".";
      const action = (ctx.cmd || "").toLowerCase();
      const target = (ctx.args[0] || "").toLowerCase();
      const userName = ctx.pushname || ctx.sender.split("@")[0];
      user.inventory = user.inventory || {};
      user.inventory.ores = user.inventory.ores || {
        stone: 0,
        coal: 0,
        iron: 0,
        gold: 0,
        diamond: 0,
        platinum: 0
      };
      user.inventory.fish = user.inventory.fish || {
        anchovy: 0,
        catfish: 0,
        tuna: 0,
        salmon: 0,
        swordfish: 0
      };
      user.inventory.crate = user.inventory.crate || {
        common: 0,
        uncommon: 0,
        legendary: 0,
        mythic: 0,
        secret: 0
      };
      user.inventory.nature = user.inventory.nature || {
        bait: 0
      };
      user.inventory.drink = user.inventory.drink || {
        water: 0,
        mana_potion: 0
      };
      user.inventory.food = user.inventory.food || {};
      user.inventory.weapon = user.inventory.weapon || {};
      user.inventory.armor = user.inventory.armor || {};
      user.equipped = user.equipped || {
        weapon: null,
        armor: null
      };
      user.refine = user.refine || {};
      if (action === "equip" || target === "equip") {
        const itemKey = (action === "equip" ? ctx.args[0] : ctx.args[1] || "").toLowerCase();
        if (!itemKey) {
          return ctx.reply(
            `–  *E Q U I P*\n\nFormat: *${prefix}equip <nama_item>*\nContoh: *${prefix}equip sword_iron*`
          );
        }
        if ((user.inventory.weapon[itemKey] || 0) > 0) {
          user.equipped.weapon = itemKey;
          db.write(app.db);
          await ctx.react("⚔️");
          return ctx.reply(
            `–  *E Q U I P*\n\nSenjata tempur berhasil dipasang ke slot aktif.\n\n┌  ◦  *Slot* : Weapon\n└  ◦  *Item* : ${itemKey.replaceAll("_", " ").toUpperCase()}`
          );
        } else if ((user.inventory.armor[itemKey] || 0) > 0) {
          user.equipped.armor = itemKey;
          db.write(app.db);
          await ctx.react("🛡️");
          return ctx.reply(
            `–  *E Q U I P*\n\nBaju zirah pelindung berhasil dipakai ke slot pertahanan.\n\n┌  ◦  *Slot* : Armor\n└  ◦  *Item* : ${itemKey.replaceAll("_", " ").toUpperCase()}`
          );
        } else {
          return ctx.fail(`Kamu tidak memiliki item *${itemKey}* di dalam tas.`);
        }
      }
      if (action === "open") {
        const crateType = target || "common";
        if (!CRATE_REWARDS[crateType]) {
          return ctx.reply(
            `–  *O P E N  C R A T E*\n\nJenis crate tidak valid.\nPilihan: common, uncommon, legendary, mythic, secret.\nContoh: *${prefix}open common*`
          );
        }
        if ((user.inventory.crate[crateType] || 0) <= 0) {
          return ctx.fail(`Kamu tidak memiliki *${crateType.toUpperCase()} CRATE* di dalam tas.`);
        }
        user.inventory.crate[crateType] -= 1;
        const cfg = CRATE_REWARDS[crateType];
        const rewardMoney =
          Math.floor(Math.random() * (cfg.moneyMax - cfg.moneyMin + 1)) + cfg.moneyMin;
        const rewardExp = Math.floor(Math.random() * (cfg.expMax - cfg.expMin + 1)) + cfg.expMin;
        user.money = (Number(user.money) || 0) + rewardMoney;
        user.exp = (Number(user.exp) || 0) + rewardExp;
        user.inventory.nature.bait = (user.inventory.nature.bait || 0) + cfg.bait;
        db.write(app.db);
        await ctx.react("🎁");
        const openText =
          `–  *C R A T E  R E W A R D*\n\n` +
          `Berhasil membuka peti ${crateType.toUpperCase()} CRATE.\n\n` +
          `┌  ◦  *Balance* : +Rp ${rewardMoney.toLocaleString("id-ID")}\n` +
          `│  ◦  *Exp* : +${rewardExp} XP\n` +
          `│  ◦  *Bait* : +${cfg.bait} Pcs\n` +
          `└  ◦  *Remaining* : ${user.inventory.crate[crateType]} Crates\n\n` +
          `Gunakan tombol di bawah untuk membuka kembali atau memeriksa tas.`;
        const openButtons = [
          {
            name: "quick_reply",
            buttonParamsJson: JSON.stringify({
              display_text: "🎁 Buka Crate Lagi",
              id: `${prefix}open ${crateType}`
            })
          },
          {
            name: "quick_reply",
            buttonParamsJson: JSON.stringify({
              display_text: "🎒 Buka Inventory",
              id: `${prefix}inv`
            })
          }
        ];
        const options = {
          params: {
            bottom_sheet: {
              in_thread_buttons_limit: 2,
              list_title: "Crate Rewards",
              button_title: "Opsi Crate"
            }
          },
          contextInfo: {
            mentionedJid: [ctx.sender]
          }
        };
        if (typeof ctx.send.cta === "function")
          return await ctx.send.cta(openText, "Wudysoft • Crate System", openButtons, options);
        return await ctx.send.to(
          ctx.id,
          {
            text: openText,
            mentions: [ctx.sender]
          },
          {
            quoted: msg
          }
        );
      }
      const wpnKey = user.equipped.weapon;
      const armKey = user.equipped.armor;
      const wpnRef = user.refine?.[wpnKey] || 0;
      const armRef = user.refine?.[armKey] || 0;
      const totalAtk = (user.atk || 10) + (WEAPON_BONUS[wpnKey] || 0) + wpnRef * 6;
      const totalDef = (user.def || 5) + (ARMOR_BONUS[armKey] || 0) + armRef * 4;
      const consumableCount =
        Object.values(user.inventory.drink || {}).reduce((a, b) => a + b, 0) +
        Object.values(user.inventory.food || {}).reduce((a, b) => a + b, 0);
      const html = genInventoryHTML({
        playerName: userName,
        level: user.level || 1,
        exp: user.exp || 0,
        expReq: (user.level || 1) * 100,
        hp: user.hp || 100,
        hpMax: user.hpMax || 100,
        mana: user.mana || 50,
        manaMax: user.manaMax || 50,
        money: user.money || 0,
        wpnName: wpnKey ? wpnKey.replaceAll("_", " ").toUpperCase() : "TANGAN KOSONG",
        wpnRefine: wpnRef,
        armName: armKey ? armKey.replaceAll("_", " ").toUpperCase() : "PAKAIAN BIASA",
        armRefine: armRef,
        totalAtk,
        totalDef,
        ores: user.inventory.ores,
        fish: user.inventory.fish,
        crates: user.inventory.crate,
        mats: {
          ...user.inventory.material,
          fruit: Object.values(user.inventory.fruit || {}).reduce((a, b) => a + (Number(b) || 0), 0),
          vegetable: Object.values(user.inventory.vegetable || {}).reduce((a, b) => a + (Number(b) || 0), 0),
          spice: user.inventory.nature?.spice || 0,
          water_jug: user.inventory.nature?.water_jug || 0,
          water: user.inventory.drink?.water || 0
        },
        baitCount: user.inventory.nature.bait || 0,
        consumableCount
      });
      const { buffer } = await renderHtmlToImage(html);
      const shortcutRows = [
        {
          title: "🛡️ Kelola Perlengkapan (.equip)",
          description: "Pasang atau lepas senjata & baju zirah",
          id: `${prefix}equip`
        },
        {
          title: "🎁 Buka Peti Hadiah (.open)",
          description: "Buka kotak harta karun dari dalam tas",
          id: `${prefix}open`
        },
        {
          title: "🔥 Tempa Senjata (.forge)",
          description: "Tingkatkan gear aktif ke +1 s/d +10",
          id: `${prefix}forge`
        },
        {
          title: "🍳 Dapur & Memasak (.cook)",
          description: "Masak ikan & daging menjadi hidangan buff",
          id: `${prefix}cook`
        },
        {
          title: "🏪 Pasar Saudagar (.shop)",
          description: "Jual beli mineral & perlengkapan",
          id: `${prefix}shop`
        }
      ];
      const buttons = [
        {
          name: "single_select",
          buttonParamsJson: JSON.stringify({
            title: "🎒 MENU MANAJEMEN TAS",
            sections: [
              {
                title: "Aksi Tas & Perlengkapan",
                rows: shortcutRows
              }
            ]
          })
        },
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "🗼 Panjat Menara",
            id: `${prefix}tower`
          })
        },
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "⛏️ Gali Gua Tambang",
            id: `${prefix}cavern`
          })
        },
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "🎖️ Profil Jiwa (.hero)",
            id: `${prefix}hero`
          })
        }
      ];
      const bodyText =
        `Hi ${userName}!\nBerikut adalah visual tas ransel petualang dan rincian perbekalanmu saat ini.\n\n` +
        `Gunakan menu dropdown di bawah untuk mengelola barang atau ketuk tombol cepat untuk menjelajah:`;
      const options = {
        image: buffer,
        params: {
          bottom_sheet: {
            in_thread_buttons_limit: 2,
            list_title: "Inventory HUD",
            button_title: "Menu Cepat Tas"
          }
        },
        contextInfo: {
          mentionedJid: [ctx.sender]
        }
      };
      if (typeof ctx.send.cta === "function")
        return await ctx.send.cta(bodyText, "Wudysoft • Master Backpack", buttons, options);
      return await ctx.send.to(
        ctx.id,
        {
          image: buffer,
          caption: bodyText,
          mentions: [ctx.sender]
        },
        {
          quoted: msg
        }
      );
    } catch (err) {
      console.error("[INVENTORY ERROR]", err);
      ctx.fail(`Terjadi kendala saat membuka tas: ${err.message}`);
    }
  }
};
