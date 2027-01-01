import { add as rpgAdd, levelUp as rpgLevelUp } from "@/rpg/core.js";
import { renderHtml } from "@/render/index.js";
import { render as htmlFile } from "@data/html/index.js";
const CRATE_REWARDS = {
  common: {
    name: "Common Wooden Crate",
    emoji: "📦",
    color: "#a0aec0",
    glow: "#718096",
    money: [1e3, 3e3],
    exp: [50, 100],
    bonus: [
      {
        key: "ores.coal",
        name: "Batu Bara",
        icon: "⬛",
        min: 2,
        max: 5,
        chance: 0.6
      },
      {
        key: "ores.iron",
        name: "Bijih Besi",
        icon: "⛓️",
        min: 1,
        max: 3,
        chance: 0.4
      },
      {
        key: "nature.bait",
        name: "Umpan Cacing",
        icon: "🪱",
        min: 2,
        max: 5,
        chance: 0.5
      },
      {
        key: "drink.mana_potion",
        name: "Mana Potion",
        icon: "🧪",
        min: 1,
        max: 2,
        chance: 0.2
      }
    ]
  },
  uncommon: {
    name: "Uncommon Forest Crate",
    emoji: "🎁",
    color: "#48bb78",
    glow: "#38a169",
    money: [4e3, 1e4],
    exp: [150, 300],
    bonus: [
      {
        key: "ores.gold",
        name: "Bijih Emas",
        icon: "🪙",
        min: 1,
        max: 3,
        chance: 0.5
      },
      {
        key: "ores.diamond",
        name: "Diamond",
        icon: "💎",
        min: 1,
        max: 2,
        chance: 0.25
      },
      {
        key: "material.leather",
        name: "Kulit Monster",
        icon: "🥋",
        min: 2,
        max: 4,
        chance: 0.4
      },
      {
        key: "drink.mana_potion",
        name: "Elixir Suci",
        icon: "✨",
        min: 1,
        max: 2,
        chance: 0.2
      }
    ]
  },
  legendary: {
    name: "Legendary Golden Crate",
    emoji: "🏆",
    color: "#ecc94b",
    glow: "#d69e2e",
    money: [2e4, 6e4],
    exp: [500, 1200],
    mcoin: [1, 5],
    bonus: [
      {
        key: "ores.diamond",
        name: "Diamond",
        icon: "💎",
        min: 3,
        max: 6,
        chance: 0.8
      },
      {
        key: "ores.platinum",
        name: "Platinum",
        icon: "💠",
        min: 1,
        max: 3,
        chance: 0.4
      },
      {
        key: "weapon.sword_diamond",
        name: "Diamond Sword (+35 ATK)",
        icon: "⚔️",
        min: 1,
        max: 1,
        chance: 0.15
      },
      {
        key: "armor.armor_iron",
        name: "Iron Plate (+15 DEF)",
        icon: "🛡️",
        min: 1,
        max: 1,
        chance: 0.2
      }
    ]
  },
  mythic: {
    name: "Mythic Royal Crate",
    emoji: "👑",
    color: "#b794f4",
    glow: "#9f7aea",
    money: [8e4, 2e5],
    exp: [2e3, 5e3],
    mcoin: [10, 30],
    bonus: [
      {
        key: "ores.platinum",
        name: "Platinum",
        icon: "💠",
        min: 5,
        max: 10,
        chance: 0.9
      },
      {
        key: "weapon.sword_dark",
        name: "Dark Sword (+85 ATK)",
        icon: "🌑🗡️",
        min: 1,
        max: 1,
        chance: 0.25
      },
      {
        key: "weapon.sword_light",
        name: "Light Sword (+60 ATK)",
        icon: "☀️🗡️",
        min: 1,
        max: 1,
        chance: 0.25
      },
      {
        key: "armor.armor_crystal",
        name: "Crystal Aegis (+32 DEF)",
        icon: "🔮🛡️",
        min: 1,
        max: 1,
        chance: 0.25
      }
    ]
  },
  secret: {
    name: "Secret Ancient Crate",
    emoji: "🗝️",
    color: "#fc8181",
    glow: "#e53e3e",
    money: [25e4, 6e5],
    exp: [8e3, 15e3],
    mcoin: [50, 150],
    bonus: [
      {
        key: "ores.platinum",
        name: "Platinum",
        icon: "💠",
        min: 15,
        max: 25,
        chance: 1
      },
      {
        key: "weapon.sword_dark",
        name: "Dark Sword (+85 ATK)",
        icon: "🌑🗡️",
        min: 1,
        max: 1,
        chance: 0.5
      },
      {
        key: "armor.armor_crystal",
        name: "Crystal Aegis (+32 DEF)",
        icon: "🔮🛡️",
        min: 1,
        max: 1,
        chance: 0.5
      }
    ]
  }
};

function addNested(obj, path, qty) {
  const parts = path.split(".");
  if (parts.length === 1) {
    obj[parts[0]] = (obj[parts[0]] || 0) + qty;
  } else {
    if (!obj[parts[0]]) obj[parts[0]] = {};
    obj[parts[0]][parts[1]] = (obj[parts[0]][parts[1]] || 0) + qty;
  }
}

function checkLevelUp(user) {
  return rpgLevelUp(user);
}

function generateUnboxHTML(data) {
  const {
    playerName,
    crateName,
    crateIcon,
    crateColor,
    moneyGained,
    expGained,
    mcoinGained,
    bonusLoot,
    remainingCrates
  } = data;
  let lootCardsHTML = "";
  if (bonusLoot.length === 0) {
    lootCardsHTML = `<div class="empty-loot">Peti hanya berisi koin emas dan energi pengalaman.</div>`;
  } else {
    bonusLoot.forEach(item => {
      lootCardsHTML += `
        <div class="loot-card">
          <div class="loot-icon">${item.icon}</div>
          <div class="loot-name">${item.name}</div>
          <div class="loot-qty">+${item.qty}</div>
        </div>
      `;
    });
  }
  return htmlFile("rpg/open", { crateColor, remainingCrates, crateIcon, crateName, moneyGained, expGained, mcoinGained, lootCardsHTML, playerName });
}
function renderHtmlToImage(html) {
  return renderHtml(html);
}
async function handleOpenAction(sock, ctx, msg, sender, rawText) {
  db.ensureUser(sender, ctx?.pushName);
  const user = app.db.user[sender];
  const parts = rawText.split(/\s+/);
  const crateType = (parts[1] || "").toLowerCase();
  const prefix = ctx.prefix || ".";
  const userName = ctx.pushName || sender.split("@")[0];
  if (!CRATE_REWARDS[crateType]) return;
  const conf = CRATE_REWARDS[crateType];
  const userCrates = user.inventory?.crate?.[crateType] || 0;
  if (userCrates < 1) {
    return ctx.fail(
      `Kamu tidak memiliki *${conf.name}* di dalam tas.\nDapatkan peti ini dari bertualang di *${prefix}dungeon*, menambang di *${prefix}mine*, atau memanjat *${prefix}tower*!`
    );
  }
  user.inventory.crate[crateType] -= 1;
  const moneyGained =
    Math.floor(Math.random() * (conf.money[1] - conf.money[0] + 1)) + conf.money[0];
  const expGained = Math.floor(Math.random() * (conf.exp[1] - conf.exp[0] + 1)) + conf.exp[0];
  user.money = (Number(user.money) || 0) + moneyGained;
  user.exp = (Number(user.exp) || 0) + expGained;
  let mcoinGained = 0;
  if (conf.mcoin) {
    mcoinGained = Math.floor(Math.random() * (conf.mcoin[1] - conf.mcoin[0] + 1)) + conf.mcoin[0];
    user.mcoin = (user.mcoin || 0) + mcoinGained;
  }
  const bonusLootList = [];
  for (const b of conf.bonus) {
    if (Math.random() < b.chance) {
      const qty = Math.floor(Math.random() * (b.max - b.min + 1)) + b.min;
      addNested(user.inventory, b.key, qty);
      bonusLootList.push({
        name: b.name,
        icon: b.icon || "🎁",
        qty
      });
    }
  }
  const lvlResult = checkLevelUp(user);
  db.write(app.db);
  await ctx.react("🎁");
  const html = generateUnboxHTML({
    playerName: userName,
    crateName: conf.name,
    crateIcon: conf.emoji,
    crateColor: conf.color,
    moneyGained,
    expGained,
    mcoinGained,
    bonusLoot: bonusLootList,
    remainingCrates: user.inventory.crate[crateType]
  });
  const { buffer } = await renderHtmlToImage(html);
  const bonusLines = bonusLootList.length
    ? bonusLootList
        .map(
          (b, i) =>
            `${i === bonusLootList.length - 1 ? "└" : "│"}  ◦  ${b.icon} ${b.name} *(x${b.qty})*`
        )
        .join("\n")
    : "└  ◦  Hanya koin emas dan exp...";
  let resultText =
    `Hi ${userName}!\nPeti harta karun *${conf.name}* berhasil dibuka!\n\n` +
    `–  *P E R O L E H A N  H A R T A*\n\n` +
    `┌  ◦  *Balance* : +Rp ${moneyGained.toLocaleString("id-ID")}\n` +
    `│  ◦  *Exp* : +${expGained} XP\n` +
    `${mcoinGained > 0 ? `│  ◦  *MCoin* : +${mcoinGained} MCoin\n` : ""}` +
    `│  ◦  *Sisa Peti Ini* : ${user.inventory.crate[crateType]} Box\n` +
    `└  ◦  *Level Karakter* : Lv. ${user.level} (${user.exp} / ${user.level * 100} XP)\n\n` +
    `–  *B O N U S  I T E M*\n\n` +
    `${bonusLines}\n\n`;
  if (lvlResult.isLevelUp) {
    resultText += `🌟 *LEVEL UP!* Level karakter naik ke *Lv. ${lvlResult.newLevel}*! Darah & Mana pulih penuh.\n\n`;
  }
  const buttons = [];
  if (user.inventory.crate[crateType] > 0) {
    buttons.push({
      name: "quick_reply",
      buttonParamsJson: JSON.stringify({
        display_text: `📦 Buka Lagi (${user.inventory.crate[crateType]})`,
        id: `${prefix}open ${crateType}`
      })
    });
  }
  buttons.push(
    {
      name: "quick_reply",
      buttonParamsJson: JSON.stringify({
        display_text: "🎒 Cek Inventory",
        id: `${prefix}inv`
      })
    },
    {
      name: "quick_reply",
      buttonParamsJson: JSON.stringify({
        display_text: "🛡️ Pasang Gear (.equip)",
        id: `${prefix}equip`
      })
    }
  );
  const options = {
    image: buffer,
    params: {
      bottom_sheet: {
        in_thread_buttons_limit: 2,
        list_title: "Crate Unboxing",
        button_title: "Aksi Selanjutnya"
      }
    },
    contextInfo: {
      mentionedJid: [sender]
    }
  };
  if (typeof ctx.send.cta === "function")
    return await ctx.send.cta(resultText, "bot-zapo • Crate Center", buttons, options);
  return await ctx.send.to(
    ctx.id,
    {
      image: buffer,
      caption: resultText,
      mentions: [sender]
    },
    {
      quoted: msg
    }
  );
}
export default {
  name: "open",
  aliases: ["bukabox", "opencrate", "crate"],
  description: "Membuka kotak harta karun (Common s/d Secret) dengan Dynamic HTML Canvas",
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
      if (/^[.#/!]?(open|gacha|bukabox|opencrate|crate)\s+[a-zA-Z0-9_]+/i.test(text)) {
        return await handleOpenAction(sock, ctx, msg, sender, text);
      }
    } catch (e) {
      console.error("[OPEN BEFORE ERROR]:", e);
    }
  },
  async execute({ sock, ctx, msg }) {
    try {
      db.ensureUser(ctx.sender, ctx.pushname);
      const user = app.db.user[ctx.sender];
      const prefix = ctx.prefix || ".";
      const crateType = ctx.args[0]?.toLowerCase();
      const userName = ctx.pushname || ctx.sender.split("@")[0];
      if (crateType && CRATE_REWARDS[crateType]) {
        return await handleOpenAction(sock, ctx, msg, ctx.sender, `${prefix}open ${crateType}`);
      }
      const ownedRows = [];
      for (const [key, conf] of Object.entries(CRATE_REWARDS)) {
        const count = user.inventory?.crate?.[key] || 0;
        if (count > 0) {
          ownedRows.push({
            title: `${conf.emoji} Buka ${conf.name}`.slice(0, 24),
            description: `Tersedia: ${count} Box di dalam tas`,
            id: `${prefix}open ${key}`
          });
        }
      }
      const buttons = [];
      if (ownedRows.length > 0) {
        buttons.push({
          name: "single_select",
          buttonParamsJson: JSON.stringify({
            title: "🎁 PILIH CRATE UNTUK DIBUKA",
            sections: [
              {
                title: `Peti Milikmu (${ownedRows.length} Jenis)`,
                rows: ownedRows
              }
            ]
          })
        });
      }
      buttons.push(
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "🗼 Cari di Menara",
            id: `${prefix}tower`
          })
        },
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "⚔️ Cari di Dungeon",
            id: `${prefix}dungeon`
          })
        },
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "🎒 Buka Inventory",
            id: `${prefix}inv`
          })
        }
      );
      const menuText =
        `Hi ${userName}!\nBerikut adalah persediaan peti harta karun (Crate) di dalam tas kamu.\n\n` +
        `–  *P E R S E D I A A N  C R A T E*\n\n` +
        `┌  ◦  *Common* : ${user.inventory?.crate?.common || 0} Box\n` +
        `│  ◦  *Uncommon* : ${user.inventory?.crate?.uncommon || 0} Box\n` +
        `│  ◦  *Legendary* : ${user.inventory?.crate?.legendary || 0} Box\n` +
        `│  ◦  *Mythic* : ${user.inventory?.crate?.mythic || 0} Box\n` +
        `└  ◦  *Secret* : ${user.inventory?.crate?.secret || 0} Box\n\n` +
        `Pilih peti dari menu dropdown di bawah untuk membukanya:`;
      const options = {
        params: {
          bottom_sheet: {
            in_thread_buttons_limit: 2,
            list_title: "Crate Center",
            button_title: "Buka Peti Harta"
          }
        },
        contextInfo: {
          mentionedJid: [ctx.sender]
        }
      };
      if (typeof ctx.send.cta === "function")
        return await ctx.send.cta(menuText, "bot-zapo • Crate Center", buttons, options);
      return await ctx.send.to(
        ctx.id,
        {
          text: menuText,
          mentions: [ctx.sender]
        },
        {
          quoted: msg
        }
      );
    } catch (err) {
      console.error("[CRATE ERROR]", err);
      ctx.fail(`Terjadi kendala saat membuka peti: ${err.message}`);
    }
  }
};
