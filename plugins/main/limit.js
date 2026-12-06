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
  name: "limit",
  aliases: ["ceklimit", "checklimit", "rank"],
  description: "Cek sisa limit, statistik karakter, dan kartu rank RPG kamu",
  category: "Main",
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
      const user = app.db.user[sender] || {};
      const isPremium = user.premium?.status === true;
      const isOwner = user.ownerAcces === true || ctx.isOwner === true;
      const userName = user.name || ctx.pushname || senderNum;
      let expiredText = "";
      if (
        isPremium &&
        user.premium.expiredAt &&
        user.premium.expiredAt !== Number.MAX_SAFE_INTEGER
      ) {
        const remaining = user.premium.expiredAt - Date.now();
        if (remaining > 0) {
          const d = Math.floor(remaining / 864e5);
          const h = Math.floor((remaining % 864e5) / 36e5);
          expiredText = `${d}d ${h}h`;
        }
      }
      const allUsers = Object.entries(app.db?.user || {})
        .map(([jid, data]) => ({
          jid: jid,
          level: data.level || 1,
          exp: data.exp || 0
        }))
        .sort((a, b) => b.level - a.level || b.exp - a.exp);
      const userRank = Math.max(1, allUsers.findIndex(u => u.jid === sender) + 1);
      const userLevel = user.level || 1;
      const currentXp = user.exp || 0;
      const requiredXp = userLevel * 500;
      const rankTier = getRankTitle(userLevel);
      const userStatus = isOwner ? "dnd" : isPremium ? "idle" : "online";
      const borderColor = isOwner ? "ff0055" : isPremium ? "ffd700" : "00b4d8";
      let avatarUrl = app.config?.media?.avatar || "https://files.catbox.moe/8ugr9a.jpg";
      try {
        avatarUrl = await sock.profilePictureUrl(sender, "image");
      } catch {}
      let mediaOutput =
        app.config?.media?.banner1 || app.config?.media?.thumb || app.config?.media?.banner2;
      try {
        const { data } = await axios.post(
          `${app.config?.api?.wudysoft}/api/canvas/canvafy/rank`,
          {
            username: userName.slice(0, 16),
            avatar: avatarUrl,
            status: userStatus,
            level: userLevel,
            rank: userRank,
            currentXp: currentXp,
            requiredXp: requiredXp,
            borderColor: borderColor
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
        console.warn("[Rank Card Canvas Fail]:", err.message);
      }
      const maxLimit = app.config?.defaultLimit || 20;
      const limitDisplay = isOwner
        ? "Unlimited (Owner)"
        : isPremium
          ? "Unlimited (VIP)"
          : `${user.limit ?? 0} / ${maxLimit}`;
      const statusDisplay = isOwner ? "Owner" : isPremium ? "Premium" : "Free User";
      const bodyText = `Hi ${userName}!
Berikut adalah data limit dan status karakter kamu.

–  *S T A T U S*

┌  ◦  *Player* : @${senderNum}
│  ◦  *Limit* : ${limitDisplay}
│  ◦  *Balance* : Rp ${(user.money || 0).toLocaleString("id-ID")}
│  ◦  *Status* : ${statusDisplay}
└  ◦  *Expired* : ${expiredText || "-"}

–  *R P G*

┌  ◦  *Level* : Lv. ${userLevel}
│  ◦  *Rank* : ${rankTier}
│  ◦  *Global* : #${userRank} (${allUsers.length} Players)
└  ◦  *Exp* : ${currentXp.toLocaleString("id-ID")} / ${requiredXp.toLocaleString("id-ID")}

Ketik *${prefix}levelup* jika EXP kamu sudah mencapai target.`;
      const footerText = `${botFooter}`;
      const rpgSections = [
        {
          title: `⚔️ MENU RPG & AKTIVITAS`,
          rows: [
            {
              title: "🆙 Level Up Karakter",
              description: `Tingkatkan level dengan ${requiredXp} EXP`,
              id: `${prefix}levelup`
            },
            {
              title: "🎒 Buka Inventory",
              description: "Cek perlengkapan, ore, dan hasil loot",
              id: `${prefix}inv`
            },
            {
              title: "🌲 Mulai Adventure",
              description: "Jelajahi dungeon untuk mencari EXP & Loot",
              id: `${prefix}adventure`
            },
            {
              title: "🎁 Klaim Daily",
              description: "Ambil bonus exp, limit harian & money gratis",
              id: `${prefix}daily`
            },
            {
              title: "🏆 Leaderboard",
              description: "Cek peringkat pemain tertinggi di server",
              id: `${prefix}lb`
            }
          ]
        }
      ];
      const buttons = [
        {
          name: "single_select",
          buttonParamsJson: JSON.stringify({
            title: "📂 PILIHAN AKSI RPG",
            sections: rpgSections
          })
        },
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "🆙 Naik Level",
            id: `${prefix}levelup`
          })
        },
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "🎒 Inventory",
            id: `${prefix}inv`
          })
        }
      ];
      const options = {
        image: mediaOutput,
        title: `✦ ${botName} • Character Status ✦`,
        params: {
          bottom_sheet: {
            in_thread_buttons_limit: 1,
            divider_indices: [1],
            list_title: `${botName} • RPG Status`,
            button_title: "Aksi Karakter"
          },
          limited_time_offer: {
            text: `🔥 EVENT EXP BOOST 2X SEDANG BERLANGSUNG! 🔥`,
            url: channelUrl,
            copy_code: `${prefix}daily`,
            expiration_time: Date.now() + 24 * 3600 * 1e3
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
        await ctx.send.cta(bodyText, footerText, buttons, options);
      } else {
        await sock.sendMessage(
          chatId,
          {
            image: Buffer.isBuffer(mediaOutput)
              ? mediaOutput
              : {
                  url: mediaOutput
                },
            caption: bodyText,
            mentions: [sender]
          },
          {
            quoted: quotedMsg
          }
        );
      }
      await ctx.react?.("✅");
    } catch (e) {
      await ctx.react?.("❌");
      ctx.reply(`❌ Error: ${e.message}`);
    }
  }
};
