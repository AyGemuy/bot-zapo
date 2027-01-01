import { add as rpgAdd, levelUp as rpgLevelUp } from "@/rpg/core.js";
import { renderHtml } from "@/render/index.js";
import { render as htmlFile } from "@data/html/index.js";

function checkLevelUp(user) {
  return rpgLevelUp(user);
}

function generateDailyHTML(data) {
  const {
    playerName,
    isPremium,
    streak,
    moneyGained,
    expGained,
    bonusItems,
    totalBalance,
    level,
    exp,
    expReq
  } = data;
  const expPct = Math.max(0, Math.min(100, Math.round((exp / expReq) * 100)));
  let bonusCardsHTML = "";
  bonusItems.forEach(item => {
    bonusCardsHTML += `
      <div class="bonus-card">
        <div class="bonus-icon">${item.icon}</div>
        <div class="bonus-name">${item.name}</div>
        <div class="bonus-qty">+${item.qty}</div>
      </div>
    `;
  });
  return htmlFile("rpg/daily", { isPremium, streak, moneyGained, expGained, bonusCardsHTML, level, exp, expReq, expPct, playerName, totalBalance });
}
function renderHtmlToImage(html) {
  return renderHtml(html);
}
export default {
  name: "daily",
  aliases: ["hadiahHarian", "claimdaily", "claim", "harian"],
  description: "Klaim hadiah harian (Uang, EXP, Potion, Umpan & Crate) dengan Dynamic HTML Canvas",
  category: "RPG",
  register: true,
  async execute({ sock, ctx, msg, app }) {
    try {
      db.ensureUser(ctx.sender, ctx.pushname);
      const user = app.db.user[ctx.sender];
      const botName = app.config?.name || "bot-zapo";
      const botFooter = app.config?.footer || `${botName} • Daily Reward`;
      const prefix = ctx.prefix || ".";
      const userName = ctx.pushname || ctx.sender.split("@")[0];
      const senderNum = ctx.sender.split("@")[0];
      const now = Date.now();
      const COOLDOWN_DAILY = 24 * 60 * 60 * 1e3;
      const ONE_DAY_MARGIN = 48 * 60 * 60 * 1e3;
      user.cooldown = user.cooldown || {};
      user.inventory = user.inventory || {};
      user.inventory.drink = user.inventory.drink || {
        water: 0,
        mana_potion: 0
      };
      user.inventory.nature = user.inventory.nature || {
        bait: 0
      };
      user.inventory.crate = user.inventory.crate || {
        common: 0,
        uncommon: 0
      };
      user.money = Number(user.money) || 0;
      user.exp = Number(user.exp) || 0;
      user.dailyStreak = Number(user.dailyStreak) || 1;
      if (user.cooldown.daily && now - user.cooldown.daily < COOLDOWN_DAILY) {
        const sisa = COOLDOWN_DAILY - (now - user.cooldown.daily);
        const h = Math.floor(sisa / 36e5);
        const m = Math.floor((sisa % 36e5) / 6e4);
        const s = Math.floor((sisa % 6e4) / 1e3);
        const cdText =
          `Hi ${userName}!\nKamu sudah mengklaim jatah hadiah harian sebelumnya.\n\n` +
          `–  *C O O L D O W N*\n\n` +
          `┌  ◦  *Remaining* : ${h}h ${m}m ${s}s\n` +
          `│  ◦  *Streak* : 🔥 Day ${user.dailyStreak}\n` +
          `└  ◦  *Status* : Claimed\n\n` +
          `Silakan kembali lagi nanti untuk mengambil jatah hadiah harian berikutnya.`;
        const cdButtons = [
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
              display_text: "🎒 Buka Inventory",
              id: `${prefix}inv`
            })
          }
        ];
        const options = {
          params: {
            bottom_sheet: {
              in_thread_buttons_limit: 2,
              list_title: "Daily Cooldown",
              button_title: "Aktivitas Lain"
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
      await ctx.react("🎁");
      if (user.cooldown.daily && now - user.cooldown.daily > ONE_DAY_MARGIN) {
        user.dailyStreak = 1;
      } else {
        user.dailyStreak = (user.dailyStreak || 0) + 1;
      }
      const isPremium = Boolean(user.premium?.status);
      const mult = isPremium ? 2 : 1;
      const streakBonus = Math.min(2, 1 + user.dailyStreak * 0.05);
      const moneyGained = Math.floor((6e3 + Math.floor(Math.random() * 8e3)) * mult * streakBonus);
      const expGained = Math.floor((30 + Math.floor(Math.random() * 30)) * mult * streakBonus);
      const bonusItems = [];
      const roll = Math.random();
      if (roll < 0.3) {
        user.inventory.drink.water = (user.inventory.drink.water || 0) + 2;
        bonusItems.push({
          name: "Air Mineral (Cook)",
          icon: "💧",
          qty: 2
        });
      } else if (roll < 0.55) {
        user.inventory.nature.bait = (user.inventory.nature.bait || 0) + 5;
        bonusItems.push({
          name: "Umpan Cacing (Fish/Pet)",
          icon: "🪱",
          qty: 5
        });
      } else if (roll < 0.7) {
        user.inventory.drink.mana_potion = (user.inventory.drink.mana_potion || 0) + 1;
        bonusItems.push({
          name: "Mana Potion",
          icon: "🧪",
          qty: 1
        });
      } else if (roll < 0.85) {
        user.inventory.crate.common = (user.inventory.crate.common || 0) + 1;
        bonusItems.push({
          name: "Common Crate",
          icon: "📦",
          qty: 1
        });
      } else {
        user.inventory.crate.uncommon = (user.inventory.crate.uncommon || 0) + 1;
        bonusItems.push({
          name: "Uncommon Crate",
          icon: "🎁",
          qty: 1
        });
      }
      if (isPremium) {
        user.inventory.nature.bait = (user.inventory.nature.bait || 0) + 3;
        bonusItems.push({
          name: "Umpan VIP Bonus",
          icon: "👑",
          qty: 3
        });
      }
      user.money += moneyGained;
      user.exp += expGained;
      user.cooldown.daily = now;
      const lvlResult = checkLevelUp(user);
      db.write(app.db);
      const html = generateDailyHTML({
        playerName: userName,
        isPremium,
        streak: user.dailyStreak,
        moneyGained,
        expGained,
        bonusItems,
        totalBalance: user.money,
        level: user.level,
        exp: user.exp,
        expReq: user.level * 100
      });
      const { buffer } = await renderHtmlToImage(html);
      const itemsText = bonusItems.map(i => `${i.icon} ${i.name} *(+${i.qty})*`).join(", ");
      let bodyText =
        `Hi ${userName}!\nKlaim hadiah harian kamu berhasil diproses.\n\n` +
        `–  *D A I L Y  C L A I M*\n\n` +
        `┌  ◦  *Player* : @${senderNum}\n` +
        `│  ◦  *Status* : ${isPremium ? "Premium (2x Mult)" : "Free User"}\n` +
        `│  ◦  *Streak* : 🔥 Day ${user.dailyStreak} (Bonus x${streakBonus.toFixed(2)})\n` +
        `│  ◦  *Balance* : +Rp ${moneyGained.toLocaleString("id-ID")}\n` +
        `│  ◦  *Exp* : +${expGained} XP\n` +
        `└  ◦  *Loot Perbekalan* : ${itemsText}\n\n` +
        `–  *A C C O U N T*\n\n` +
        `┌  ◦  *Total Balance* : Rp ${user.money.toLocaleString("id-ID")}\n` +
        `└  ◦  *Current Level* : Lv. ${user.level} (${user.exp} / ${user.level * 100} XP)\n\n`;
      if (lvlResult.isLevelUp) {
        bodyText += `–  *L E V E L  U P*\n\nSelamat, level karakter kamu naik ke *Lv. ${lvlResult.newLevel}*!\nHP dan Mana telah dipulihkan penuh.\n\n`;
      }
      bodyText += `Gunakan perbekalan ini untuk memasak, memancing, atau menjelajahi dungeon!`;
      const buttons = [
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "🗼 Panjat Menara (.tower)",
            id: `${prefix}tower`
          })
        },
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "⛏️ Gali Gua (.cavern)",
            id: `${prefix}cavern`
          })
        },
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "🍳 Masak Santapan (.cook)",
            id: `${prefix}cook`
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
            list_title: `${botName} • Daily Claim`,
            button_title: "Aksi Petualang"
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
      console.error("[DAILY ERROR]", err);
      ctx.fail(`Terjadi kesalahan saat klaim harian: ${err.message}`);
    }
  }
};
