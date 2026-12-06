import { app } from "../../src/core/state.js";
import axios from "axios";
import db from "../../src/db/index.js";

function getRankTitle(level) {
  if (level >= 100) return "🌟 Mythic Overlord";
  if (level >= 75) return "👑 Grandmaster";
  if (level >= 50) return "⚔️ Master";
  if (level >= 35) return "💎 Diamond Hero";
  if (level >= 20) return "🛡️ Platinum Knight";
  if (level >= 10) return "🥉 Gold Warrior";
  if (level >= 5) return "🥈 Silver Adventurer";
  return "🌱 Novice Traveler";
}

export default {
  name: "levelup",
  aliases: ["up", "naiklevel", "lvlup"],
  description: "Naikkan level karakter RPG dengan EXP yang kamu kumpulkan",
  category: "RPG",
  async run({ sock, ctx, msg }) {
    try {
      await ctx.react?.("⏳");
      const chatId = ctx.id || ctx.from;
      const sender = ctx.sender;
      const senderNum = sender.split("@")[0];
      const prefix = typeof ctx.prefix === "string" ? ctx.prefix : ".";
      const botName = app.config?.name || "Wudysoft";
      const botFooter = app.config?.footer || "Wudysoft • Multi-Device";
      const channelUrl =
        app.config?.link || "https://whatsapp.com/channel/0029VaF5pWj59PwcGj4F4v2w";
      const quotedMsg =
        typeof metaQuoted === "function"
          ? metaQuoted(ctx)
          : typeof simpleQuoted === "function"
            ? simpleQuoted(ctx)
            : msg;
      db.ensureUser(sender, ctx.pushname || senderNum);
      const user = app.db.user[sender];
      const isOwner = user.ownerAcces === true || ctx.isOwner === true;
      const isPremium = user.premium?.status === true;
      const userName = user.name || ctx.pushname || senderNum;
      const currentLevel = Number(user.level) || 1;
      const currentExp = Number(user.exp) || 0;
      const requiredExp = currentLevel * 500;
      if (currentExp < requiredExp) {
        await ctx.react?.("❌");
        const missingExp = requiredExp - currentExp;
        const failText = `Hi ${userName}!
EXP kamu belum mencukupi untuk naik ke level berikutnya.

–  *R E Q U I R E M E N T*

┌  ◦  *Current Level* : Lv. ${currentLevel}
│  ◦  *Current Exp* : ${currentExp.toLocaleString("id-ID")} XP
│  ◦  *Target Exp* : ${requiredExp.toLocaleString("id-ID")} XP
└  ◦  *Missing* : ${missingExp.toLocaleString("id-ID")} XP

Kumpulkan EXP tambahan melalui petualangan atau daily reward.`;
        const buttons = [
          {
            name: "quick_reply",
            buttonParamsJson: JSON.stringify({
              display_text: "🌲 Mulai Adventure",
              id: `${prefix}adventure`
            })
          },
          {
            name: "quick_reply",
            buttonParamsJson: JSON.stringify({
              display_text: "🎁 Klaim Daily",
              id: `${prefix}daily`
            })
          },
          {
            name: "quick_reply",
            buttonParamsJson: JSON.stringify({
              display_text: "📊 Cek Status",
              id: `${prefix}limit`
            })
          }
        ];
        const options = {
          image: app.config?.media?.banner1 || "https://picsum.photos/seed/rpg/800/400",
          title: `✦ EXP Belum Cukup ✦`,
          params: {
            bottom_sheet: {
              in_thread_buttons_limit: 1,
              divider_indices: [1],
              list_title: `${botName} • Level Up`,
              button_title: "Cari EXP Tambahan"
            },
            limited_time_offer: {
              text: `⏳ SISA ${missingExp} EXP LAGI UNTUK NAIK LEVEL!`,
              url: channelUrl,
              copy_code: `${prefix}adventure`,
              expiration_time: Date.now() + 2 * 3600 * 1e3
            }
          },
          contextInfo: {
            mentionedJid: [sender],
            forwardingScore: 999,
            isForwarded: true
          },
          quoted: quotedMsg
        };
        if (typeof ctx.send.cta === "function") {
          return await ctx.send.cta(failText, botFooter, buttons, options);
        } else {
          return await ctx.reply(failText, {
            mentions: [sender],
            quoted: quotedMsg
          });
        }
      }
      const nextLevel = currentLevel + 1;
      const expRemaining = currentExp - requiredExp;
      const bonusMoney = nextLevel * 5e3;
      const bonusLimit = 5;
      user.level = nextLevel;
      user.exp = expRemaining;
      user.money = (user.money || 0) + bonusMoney;
      user.limit = (user.limit || 0) + bonusLimit;
      user.hpMax = (user.hpMax || 100) + 15;
      user.manaMax = (user.manaMax || 50) + 10;
      user.hp = user.hpMax;
      user.mana = user.manaMax;
      user.atk = (user.atk || 10) + 3;
      user.def = (user.def || 5) + 2;
      await db.write(app.db).catch(() => {});
      let avatarUrl = app.config?.media?.avatar || "https://files.catbox.moe/8ugr9a.jpg";
      try {
        avatarUrl = await sock.profilePictureUrl(sender, "image");
      } catch {}
      const borderColor = isOwner ? "ff0055" : isPremium ? "ffd700" : "00b4d8";
      const avatarBorderColor = isOwner ? "ff0055" : isPremium ? "ffd700" : "ffffff";
      let mediaOutput = app.config?.media?.banner1 || app.config?.media?.thumb;
      try {
        const { data } = await axios.post(
          `${app.config?.api?.wudysoft}/api/canvas/canvafy/levelup`,
          {
            avatar: avatarUrl,
            background: app.config?.media?.banner1 || "https://picsum.photos/seed/level/800/400",
            username: userName.slice(0, 16),
            borderColor: borderColor,
            avatarBorderColor: avatarBorderColor,
            overlayOpacity: 0.7,
            currentLevel: currentLevel,
            nextLevel: nextLevel
          },
          {
            responseType: "arraybuffer",
            headers: {
              "Content-Type": "application/json",
              "User-Agent": "Mozilla/5.0"
            },
            timeout: 15e3
          }
        );
        if (data) mediaOutput = Buffer.from(data);
      } catch (err) {
        console.warn("[Levelup Card Fail]:", err.message);
      }
      const newRankTitle = getRankTitle(nextLevel);
      const levelUpText = `Hi ${userName}!
Selamat, level karakter kamu berhasil ditingkatkan.

–  *E V O L U T I O N*

┌  ◦  *Level* : Lv. ${currentLevel} ➔ *Lv. ${nextLevel}*
│  ◦  *Rank* : ${newRankTitle}
└  ◦  *Exp Left* : ${expRemaining.toLocaleString("id-ID")} XP

–  *B O N U S*

┌  ◦  *Balance* : +Rp ${bonusMoney.toLocaleString("id-ID")}
│  ◦  *Limit* : +${bonusLimit} Limit
│  ◦  *Max HP* : +15 (${user.hpMax})
│  ◦  *Max Mana* : +10 (${user.manaMax})
└  ◦  *Stats* : ATK +3 (${user.atk}) | DEF +2 (${user.def})

Gunakan menu di bawah untuk melanjutkan aktivitas berpetualang.`;
      const actionSections = [
        {
          title: `🚀 AKSI SETELAH LEVEL UP`,
          rows: [
            {
              title: "🌲 Mulai Adventure Baru",
              description: `Jelajahi dungeon tier ${newRankTitle}`,
              id: `${prefix}adventure`
            },
            {
              title: "🎒 Periksa Inventory",
              description: "Buka tas penyimpanan dan kelola senjata",
              id: `${prefix}inv`
            },
            {
              title: "📊 Cek Status & Limit",
              description: "Lihat ringkasan kartu profil karakter kamu",
              id: `${prefix}limit`
            },
            {
              title: "🏰 Masuk Dungeon",
              description: "Lawan bos dungeon untuk hadiah langka",
              id: `${prefix}dungeon`
            }
          ]
        }
      ];
      const buttons = [
        {
          name: "single_select",
          buttonParamsJson: JSON.stringify({
            title: `🎮 PILIH AKSI (LV. ${nextLevel})`,
            sections: actionSections
          })
        },
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "📊 Cek Status",
            id: `${prefix}limit`
          })
        },
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "🌲 Adventure",
            id: `${prefix}adventure`
          })
        }
      ];
      const options = {
        image: mediaOutput,
        title: `✦ ${botName} • Level Up (Lv. ${nextLevel}) ✦`,
        params: {
          bottom_sheet: {
            in_thread_buttons_limit: 1,
            divider_indices: [1],
            list_title: `${botName} • Level Up Berhasil`,
            button_title: "Menu Petualang"
          },
          limited_time_offer: {
            text: `👑 BONUS SPESIAL EVOLUSI LV.${nextLevel} AKTIF! 👑`,
            url: channelUrl,
            copy_code: `CLAIM_BONUS_LV${nextLevel}`,
            expiration_time: Date.now() + 3600 * 1e3
          }
        },
        contextInfo: {
          mentionedJid: [sender],
          forwardingScore: 999,
          isForwarded: true
        },
        quoted: quotedMsg
      };
      if (typeof ctx.send.cta === "function") {
        await ctx.send.cta(levelUpText, botFooter, buttons, options);
      } else {
        await sock.sendMessage(
          chatId,
          {
            image: Buffer.isBuffer(mediaOutput)
              ? mediaOutput
              : {
                  url: mediaOutput
                },
            caption: levelUpText,
            mentions: [sender]
          },
          {
            quoted: quotedMsg
          }
        );
      }
      await ctx.react?.("🎉");
    } catch (e) {
      await ctx.react?.("❌");
      ctx.reply(`❌ Error: ${e.message}`);
    }
  }
};
