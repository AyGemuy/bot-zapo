import { add as rpgAdd, levelUp as rpgLevelUp } from "@/rpg/core.js";
import { renderHtml } from "@/render/index.js";
import { render as htmlFile } from "@data/html/index.js";
const FISH_TABLE = [
  {
    key: "fish.anchovy",
    name: "Ikan Teri",
    emoji: "🐟",
    chance: 0.55,
    exp: 6,
    rarity: "Common"
  },
  {
    key: "fish.shrimp",
    name: "Udang Segar",
    emoji: "🦐",
    chance: 0.45,
    exp: 9,
    rarity: "Common"
  },
  {
    key: "fish.catfish",
    name: "Ikan Lele",
    emoji: "🐟",
    chance: 0.4,
    exp: 12,
    rarity: "Common"
  },
  {
    key: "fish.carp",
    name: "Ikan Mas",
    emoji: "🐡",
    chance: 0.3,
    exp: 15,
    rarity: "Uncommon"
  },
  {
    key: "fish.squid",
    name: "Cumi-Cumi",
    emoji: "🦑",
    chance: 0.22,
    exp: 20,
    rarity: "Uncommon"
  },
  {
    key: "fish.tuna",
    name: "Ikan Tuna",
    emoji: "🐠",
    chance: 0.18,
    exp: 25,
    rarity: "Rare"
  },
  {
    key: "fish.salmon",
    name: "Ikan Salmon",
    emoji: "🐟",
    chance: 0.15,
    exp: 30,
    rarity: "Rare"
  },
  {
    key: "fish.clownfish",
    name: "Ikan Badut",
    emoji: "🐠",
    chance: 0.1,
    exp: 35,
    rarity: "Rare"
  },
  {
    key: "fish.swordfish",
    name: "Ikan Pedang",
    emoji: "🗡️",
    chance: 0.06,
    exp: 50,
    rarity: "Epic"
  },
  {
    key: "fish.pufferfish",
    name: "Ikan Buntal",
    emoji: "🐡",
    chance: 0.04,
    exp: 70,
    rarity: "Epic"
  },
  {
    key: "crate.uncommon",
    name: "Peti Harta Karun Laut",
    emoji: "🎁",
    chance: 0.08,
    exp: 20,
    rarity: "Treasure"
  }
];

function addInventoryNested(inv, dotKey, qty) {
  rpgAdd({ inventory: inv }, dotKey, qty);
}

function checkLevelUp(user) {
  return rpgLevelUp(user);
}

function generateFishingHTML(data) {
  const { playerName, rodLabel, remainingBait, totalExp, catches, waterZone } = data;
  let catchCardsHTML = "";
  if (catches.length === 0) {
    catchCardsHTML = `
      <div class="empty-catch">
        <div style="font-size: 48px;">🌊</div>
        <div style="font-size: 16px; font-weight: 800; color: #cbd5e0;">Ikan Memakan Umpan Lalu Menyelam Kabur!</div>
      </div>
    `;
  } else {
    catches.forEach(c => {
      catchCardsHTML += `
        <div class="fish-card">
          <div class="rarity-badge ${c.rarity.toLowerCase()}">${c.rarity}</div>
          <div class="fish-icon">${c.emoji}</div>
          <div class="fish-name">${c.name}</div>
          <div class="fish-exp">+${c.exp} XP</div>
        </div>
      `;
    });
  }
  return htmlFile("rpg/fish", { waterZone, rodLabel, remainingBait, catchCardsHTML, playerName, totalExp });
}
function renderHtmlToImage(html) {
  return renderHtml(html);
}
export default {
  name: "fish",
  aliases: ["mancing", "fishing", "pancing"],
  description: "Memancing ikan di perairan sungai dan laut dengan Dynamic HTML Canvas",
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
      if (/^[.#/!]?fish\s+(again|lagi)/i.test(text)) {
        return await ctx.reply("🎣 Melempar joran kembali ke perairan!");
      }
    } catch (e) {
      console.error("[FISH BEFORE ERROR]:", e);
    }
  },
  async execute({ sock, ctx, msg, app }) {
    try {
      db.ensureUser(ctx.sender, ctx.pushname);
      const user = app.db.user[ctx.sender];
      const botName = app.config?.name || "bot-zapo";
      const botFooter = app.config?.footer || `${botName} • Fishery System`;
      const prefix = ctx.prefix || ".";
      const userName = ctx.pushname || ctx.sender.split("@")[0];
      const senderNum = ctx.sender.split("@")[0];
      const now = Date.now();
      const COOLDOWN_TIME = 10 * 60 * 1e3;
      if (user.cooldown?.fish && now - user.cooldown.fish < COOLDOWN_TIME) {
        const sisa = COOLDOWN_TIME - (now - user.cooldown.fish);
        const m = Math.floor(sisa / 6e4);
        const s = Math.floor((sisa % 6e4) / 1e3);
        const cdText =
          `Hi ${userName}!\nIkan sedang menjauhi tepi sungai, tunggu beberapa saat lagi.\n\n` +
          `–  *C O O L D O W N*\n\n` +
          `┌  ◦  *Activity* : Fishing\n` +
          `│  ◦  *Remaining* : ${m}m ${s}s\n` +
          `└  ◦  *Status* : Calming Water\n\n` +
          `Silakan tunggu hingga kondisi perairan kembali tenang.`;
        const cdButtons = [
          {
            name: "quick_reply",
            buttonParamsJson: JSON.stringify({
              display_text: "⛏️ Pergi Menambang",
              id: `${prefix}mine`
            })
          },
          {
            name: "quick_reply",
            buttonParamsJson: JSON.stringify({
              display_text: "🎒 Cek Inventory",
              id: `${prefix}inv`
            })
          }
        ];
        const options = {
          params: {
            bottom_sheet: {
              in_thread_buttons_limit: 2,
              list_title: "Fishing Cooldown",
              button_title: "Aksi Lain"
            }
          },
          contextInfo: {
            mentionedJid: [ctx.sender]
          }
        };
        if (typeof ctx.send.cta === "function")
          return await ctx.send.cta(cdText, botFooter, cdButtons, options);
        return await ctx.send.to(
          ctx.id,
          {
            text: cdText,
            mentions: [ctx.sender]
          },
          {
            quoted: msg
          }
        );
      }
      if ((user.inventory?.nature?.bait || 0) <= 0) {
        const noBaitText =
          `–  *N O  B A I T*\n\nKamu tidak memiliki umpan cacing di dalam tas.\n\n` +
          `┌  ◦  *Item* : Umpan Cacing (Bait)\n` +
          `└  ◦  *Stock* : 0 Pcs\n\n` +
          `Dapatkan umpan dari hadiah harian (*${prefix}daily*) atau buka peti (*${prefix}open*).`;
        const noBaitButtons = [
          {
            name: "quick_reply",
            buttonParamsJson: JSON.stringify({
              display_text: "🎁 Klaim Hadiah Harian",
              id: `${prefix}daily`
            })
          },
          {
            name: "quick_reply",
            buttonParamsJson: JSON.stringify({
              display_text: "📦 Buka Crate",
              id: `${prefix}open common`
            })
          }
        ];
        const options = {
          params: {
            bottom_sheet: {
              in_thread_buttons_limit: 2,
              list_title: "No Bait",
              button_title: "Dapatkan Umpan"
            }
          },
          contextInfo: {
            mentionedJid: [ctx.sender]
          }
        };
        if (typeof ctx.send.cta === "function")
          return await ctx.send.cta(noBaitText, botFooter, noBaitButtons, options);
        return await ctx.send.to(
          ctx.id,
          {
            text: noBaitText,
            mentions: [ctx.sender]
          },
          {
            quoted: msg
          }
        );
      }
      const hasPremRod = (user.inventory?.tools?.rod_premium || 0) > 0;
      const hasWoodRod = (user.inventory?.tools?.rod_wood || 0) > 0;
      const rodMultiplier = hasPremRod ? 2 : hasWoodRod ? 1.4 : 1;
      const rodLabel = hasPremRod
        ? "Joran Premium (+100%)"
        : hasWoodRod
          ? "Joran Kayu (+40%)"
          : "Tangan Kosong";
      user.inventory.nature.bait -= 1;
      await ctx.react("🎣");
      const caughtItems = [];
      let totalExp = 0;
      for (const fish of FISH_TABLE) {
        if (Math.random() < fish.chance * rodMultiplier) {
          addInventoryNested(user.inventory, fish.key, 1);
          totalExp += fish.exp;
          caughtItems.push(fish);
        }
      }
      user.exp = (user.exp || 0) + totalExp;
      user.cooldown = user.cooldown || {};
      user.cooldown.fish = now;
      const lvlResult = checkLevelUp(user);
      db.write(app.db);
      const html = generateFishingHTML({
        playerName: userName,
        rodLabel,
        remainingBait: user.inventory.nature.bait,
        totalExp,
        catches: caughtItems,
        waterZone: caughtItems.some(c => c.rarity === "Epic")
          ? "Deep Ocean Abyss"
          : "Crystal Blue River"
      });
      const { buffer } = await renderHtmlToImage(html);
      const catchLines = caughtItems.length
        ? caughtItems
            .map(
              (c, i) =>
                `${i === caughtItems.length - 1 ? "└" : "│"}  ◦  ${c.emoji} ${c.name} *(${c.rarity})*`
            )
            .join("\n")
        : "└  ◦  Ikan memakan umpan lalu kabur...";
      let bodyText =
        `Hi ${userName}!\nBerikut adalah hasil tangkapan memancing di sungai.\n\n` +
        `–  *F I S H I N G*\n\n` +
        `┌  ◦  *Player* : @${senderNum}\n` +
        `│  ◦  *Tool* : ${rodLabel}\n` +
        `│  ◦  *Remaining Bait* : ${user.inventory.nature.bait} Pcs\n` +
        `│  ◦  *Exp Gained* : +${totalExp} XP\n` +
        `└  ◦  *Exp Progress* : ${user.exp} / ${user.level * 100} (Lv. ${user.level})\n\n` +
        `–  *C A T C H E S*\n\n` +
        `${catchLines}\n\n`;
      if (lvlResult.isLevelUp) {
        bodyText += `–  *L E V E L  U P*\n\nSelamat, level karakter kamu naik ke *Lv. ${lvlResult.newLevel}*!\nHP dan Mana telah dipulihkan penuh.\n\n`;
      }
      bodyText += `Gunakan tangkapan ini untuk memasak hidangan buff atau memberi makan peliharaanmu!`;
      const buttons = [
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "🍳 Masak Ikan (.cook)",
            id: `${prefix}cook make 2`
          })
        },
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "🎒 Inventory",
            id: `${prefix}inventory`
          })
        },
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "📈 Jual di Bursa (.market)",
            id: `${prefix}market`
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
        image: buffer,
        params: {
          bottom_sheet: {
            in_thread_buttons_limit: 2,
            divider_indices: [1],
            list_title: `${botName} • Fishery Harvest`,
            button_title: "Opsi Tangkapan"
          }
        },
        mentions: [ctx.sender],
        contextInfo: {
          mentionedJid: [ctx.sender]
        }
      };
      if (typeof ctx.send.cta === "function") {
        return await ctx.send.cta(bodyText, botFooter, buttons, options);
      }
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
      console.error("[FISH ERROR]", err);
      ctx.fail(`Terjadi kesalahan saat memancing: ${err.message}`);
    }
  }
};
