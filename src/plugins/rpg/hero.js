import { renderHtml } from "@/render/index.js";
import { render as htmlFile } from "@data/html/index.js";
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
const GUILD_TITLES = {
  F: "Novice Recruit",
  E: "Apprentice Scout",
  D: "Bronze Mercenary",
  C: "Silver Knight",
  B: "Gold Vanguard",
  A: "Platinum Champion",
  S: "Mythic Grandmaster",
  SSS: "Legendary Guild Sovereign"
};

function genHeroCardHTML(data) {
  const {
    playerName,
    level,
    guildTitle,
    combatPower,
    hp,
    hpMax,
    mana,
    manaMax,
    weaponName,
    weaponRefine,
    armorName,
    armorRefine,
    petName,
    petBuffText,
    stats,
    freePoints
  } = data;
  const hpPct = Math.max(0, Math.min(100, Math.round((hp / hpMax) * 100)));
  const mpPct = Math.max(0, Math.min(100, Math.round((mana / manaMax) * 100)));
  return htmlFile("rpg/hero", { playerName, level, guildTitle, combatPower, hp, hpMax, hpPct, mana, manaMax, mpPct, weaponName, weaponRefine, armorName, armorRefine, petName, petBuffText, stats, freePoints });
}
function renderHtmlToImage(html) {
  return renderHtml(html);
}

function initDB(jid, name = "") {
  if (!app.db) app.db = {};
  if (!app.db.user) app.db.user = {};
  if (jid && !app.db.user[jid]) db.ensureUser(jid, name);
}

function saveDB() {
  if (typeof db?.write === "function" && app.db) db.write(app.db);
}

function ensureStats(user) {
  user.stats = user.stats || {
    str: 10,
    vit: 10,
    agi: 10,
    int: 10,
    allocated: 0
  };
  const totalEarnedPoints = (Number(user.level) || 1) * 3;
  user.stats.freePoints = Math.max(0, totalEarnedPoints - (user.stats.allocated || 0));
}

function calcFightPower(user) {
  const wpnKey = user.equipped?.weapon;
  const armKey = user.equipped?.armor;
  const wpnBase = WEAPON_BONUS[wpnKey] || 0;
  const armBase = ARMOR_BONUS[armKey] || 0;
  const wpnRefine = user.refine?.[wpnKey] || 0;
  const armRefine = user.refine?.[armKey] || 0;
  const totalAtk = (user.atk || 10) + wpnBase + wpnRefine * 6 + (user.stats?.str || 10) * 2;
  const totalDef = (user.def || 5) + armBase + armRefine * 4 + (user.stats?.vit || 10) * 1;
  let petMultiplier = 1;
  if (user.pet) {
    petMultiplier += user.pet.level * 0.05 + user.pet.stage * 0.1;
  }
  const cp = Math.round(
    (totalAtk * 3.5 + totalDef * 4 + (user.hpMax || 100) * 0.4 + (user.manaMax || 50) * 0.3) *
      petMultiplier
  );
  return {
    cp,
    totalAtk,
    totalDef
  };
}
async function sendHeroCTA(
  sock,
  ctx,
  targetId,
  { text, footer, buttons = [], imageBuffer = null, mentions = [] }
) {
  const botName = app.config?.name || "bot-zapo";
  const finalFooter = footer || `${botName} • Master Soul Card`;
  const formattedButtons = buttons.map(b => {
    if (b.buttonParamsJson) return b;
    return {
      name: "quick_reply",
      buttonParamsJson: JSON.stringify({
        display_text: b.display_text || b.text || "Pilih",
        id: b.id || b.command || ""
      })
    };
  });
  const destJid = targetId || ctx?.id;
  const options = {
    jid: destJid,
    to: destJid,
    image: imageBuffer || undefined,
    params: {
      bottom_sheet: {
        in_thread_buttons_limit: 2,
        divider_indices: [1],
        list_title: `${botName} • Poin Atribut`,
        button_title: "Alokasi Stat"
      }
    },
    contextInfo: {
      forwardingScore: 999,
      isForwarded: true,
      mentionedJid: mentions || []
    }
  };
  if (typeof ctx?.send?.cta === "function") {
    return await ctx.send.cta(text, finalFooter, formattedButtons, options);
  }
  return await ctx.send.to(destJid, {
    image: imageBuffer || undefined,
    caption: text,
    mentions
  });
}
async function renderMasterHeroHUD(user, userName) {
  ensureStats(user);
  const { cp } = calcFightPower(user);
  const wpnKey = user.equipped?.weapon;
  const armKey = user.equipped?.armor;
  const wpnName = wpnKey ? wpnKey.replaceAll("_", " ").toUpperCase() : "Tangan Kosong";
  const armName = armKey ? armKey.replaceAll("_", " ").toUpperCase() : "Pakaian Biasa";
  const wpnRefine = user.refine?.[wpnKey] || 0;
  const armRefine = user.refine?.[armKey] || 0;
  const guildRank =
    user.guild?.rankIndex !== undefined
      ? ["F", "E", "D", "C", "B", "A", "S", "SSS"][user.guild.rankIndex]
      : "F";
  const guildTitle = GUILD_TITLES[guildRank] || "Adventurer Recruit";
  let petName = "Tidak Ada Peliharaan";
  let petBuffText = "Tangkap di .pet tame";
  if (user.pet) {
    petName = `${user.pet.name} (Lv. ${user.pet.level})`;
    petBuffText = `Stage ${user.pet.stage} Companion`;
  }
  const html = genHeroCardHTML({
    playerName: userName,
    level: user.level || 1,
    guildTitle,
    combatPower: cp,
    hp: user.hp || 100,
    hpMax: user.hpMax || 100,
    mana: user.mana || 50,
    manaMax: user.manaMax || 50,
    weaponName: wpnName,
    weaponRefine: wpnRefine,
    armorName: armName,
    armorRefine: armRefine,
    petName,
    petBuffText,
    stats: user.stats,
    freePoints: user.stats.freePoints || 0
  });
  return await renderHtmlToImage(html);
}
async function handleHeroAction(sock, ctx, msg, sender, rawText) {
  initDB(sender, ctx?.pushName || "");
  const user = app.db.user[sender];
  ensureStats(user);
  const parts = rawText.split(/\s+/);
  const action = (parts[1] || "").toLowerCase();
  const attr = (parts[2] || "").toLowerCase();
  const prefix = ctx.prefix || ".";
  const userName = ctx.pushName || sender.split("@")[0];
  if (action === "add" || action === "tambah") {
    if (!["str", "vit", "agi", "int"].includes(attr)) {
      return ctx.fail(`Atribut tidak valid. Pilihan: STR, VIT, AGI, INT.`);
    }
    if ((user.stats.freePoints || 0) <= 0) {
      return ctx.fail(
        `Kamu tidak memiliki sisa Poin Status gratis! Naikkan levelmu melalui ekspedisi atau pertarungan.`
      );
    }
    user.stats[attr] += 1;
    user.stats.allocated += 1;
    user.stats.freePoints -= 1;
    if (attr === "vit") {
      user.hpMax = (user.hpMax || 100) + 10;
      user.def = (user.def || 5) + 1;
    } else if (attr === "str") {
      user.atk = (user.atk || 10) + 2;
    } else if (attr === "int") {
      user.manaMax = (user.manaMax || 50) + 8;
    }
    saveDB();
    const hud = await renderMasterHeroHUD(user, userName);
    const buttons = [
      {
        display_text: "💪 +1 STR",
        id: `${prefix}hero add str`
      },
      {
        display_text: "🛡️ +1 VIT",
        id: `${prefix}hero add vit`
      },
      {
        display_text: "⚡ +1 AGI",
        id: `${prefix}hero add agi`
      },
      {
        display_text: "🔮 +1 INT",
        id: `${prefix}hero add int`
      }
    ];
    return await sendHeroCTA(sock, ctx, ctx.id, {
      text: `✨ *POIN STATUS BERHASIL DIALOKASIKAN!* ✨\n\n+1 Poin ditambahkan ke *${attr.toUpperCase()}*.\nSisa Poin Gratis: *${user.stats.freePoints} Poin*.`,
      buttons,
      imageBuffer: hud.buffer,
      mentions: [sender]
    });
  }
  if (action === "reset") {
    const costReset = 5e4;
    if ((user.money || 0) < costReset) {
      return ctx.fail(
        `Biaya reset status adalah *Rp ${costReset.toLocaleString("id-ID")}* (Saldo: Rp ${(user.money || 0).toLocaleString("id-ID")}).`
      );
    }
    user.money -= costReset;
    user.stats.str = 10;
    user.stats.vit = 10;
    user.stats.agi = 10;
    user.stats.int = 10;
    user.stats.allocated = 0;
    user.stats.freePoints = (Number(user.level) || 1) * 3;
    saveDB();
    const hud = await renderMasterHeroHUD(user, userName);
    const buttons = [
      {
        display_text: "💪 +1 STR",
        id: `${prefix}hero add str`
      },
      {
        display_text: "🛡️ +1 VIT",
        id: `${prefix}hero add vit`
      },
      {
        display_text: "⚡ +1 AGI",
        id: `${prefix}hero add agi`
      },
      {
        display_text: "🔮 +1 INT",
        id: `${prefix}hero add int`
      }
    ];
    return await sendHeroCTA(sock, ctx, ctx.id, {
      text: `🔄 *POIN STATUS TELAH DIRESET ULANG!* 🔄\n\nSemua atribut telah dikembalikan ke angka dasar 10.\nKamu mendapatkan kembali *${user.stats.freePoints} Poin Bebas*!`,
      buttons,
      imageBuffer: hud.buffer,
      mentions: [sender]
    });
  }
}
export default {
  name: "hero",
  aliases: ["status", "stats", "soulcard"],
  description: "Master Character Sheet, Total Combat Power, dan Alokasi Poin Atribut Realtime",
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
      if (/^[.#/!]?hero\s+(add|tambah|reset)/i.test(text)) {
        return await handleHeroAction(sock, ctx, msg, sender, text);
      }
    } catch (e) {
      console.error("[HERO BEFORE ERROR]:", e);
    }
  },
  async execute({ sock, ctx, msg }) {
    try {
      const sender = ctx.sender;
      const prefix = ctx.prefix || ".";
      const userName = ctx.pushName || sender.split("@")[0];
      initDB(sender, userName);
      const user = app.db.user[sender];
      const hud = await renderMasterHeroHUD(user, userName);
      const buttons = [
        {
          display_text: "💪 +1 STR",
          id: `${prefix}hero add str`
        },
        {
          display_text: "🛡️ +1 VIT",
          id: `${prefix}hero add vit`
        },
        {
          display_text: "⚡ +1 AGI",
          id: `${prefix}hero add agi`
        },
        {
          display_text: "🔮 +1 INT",
          id: `${prefix}hero add int`
        },
        {
          display_text: "🔄 Reset Status",
          id: `${prefix}hero reset`
        }
      ];
      const { cp, totalAtk, totalDef } = calcFightPower(user);
      const bodyText =
        `🎖️ *MASTER HERO CHARACTER SHEET* 🎖️\n\n` +
        `• 👤 *Petualang:* @${userName}\n` +
        `• 🌟 *Level:* Lv. ${user.level} (${user.exp}/${user.level * 100} XP)\n` +
        `• ⚡ *Total Combat Power:* ${cp.toLocaleString("id-ID")} CP\n` +
        `• ⚔️ *Total Serangan:* ${totalAtk} ATK\n` +
        `• 🛡️ *Total Pertahanan:* ${totalDef} DEF\n` +
        `• 🎁 *Sisa Poin Status:* ${user.stats.freePoints || 0} Poin Bebas\n\n` +
        `_Ketuk tombol di bawah untuk mendistribusikan poin kekuatanmu:_`;
      await sendHeroCTA(sock, ctx, ctx.id, {
        text: bodyText,
        buttons,
        imageBuffer: hud.buffer,
        mentions: [sender]
      });
    } catch (err) {
      console.error("[HERO EXECUTE ERROR]:", err);
      ctx.fail(`Terjadi kendala saat memuat kartu karakter: ${err.message}`);
    }
  }
};
