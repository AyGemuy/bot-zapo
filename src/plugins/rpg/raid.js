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
const RAID_BOSSES = [
  {
    name: "Infernal Dragon",
    icon: "🐉",
    hpMax: 2e3,
    atk: 45,
    def: 15,
    expReward: 1e3,
    goldReward: 6e4,
    crate: "legendary"
  },
  {
    name: "Abyssal Behemoth",
    icon: "👹",
    hpMax: 3500,
    atk: 65,
    def: 25,
    expReward: 2e3,
    goldReward: 12e4,
    crate: "mythic"
  },
  {
    name: "Demon King Malgor",
    icon: "👿",
    hpMax: 6e3,
    atk: 90,
    def: 35,
    expReward: 4e3,
    goldReward: 3e5,
    crate: "secret"
  }
];

function initDB(jid = null, name = "") {
  if (!app.db) app.db = {};
  if (!app.db.user) app.db.user = {};
  if (!app.db.raid) app.db.raid = {};
  if (jid && !jid.includes("BOT") && !app.db.user[jid]) {
    db.ensureUser(jid, name);
  }
}

function saveDB() {
  if (typeof db?.write === "function" && app.db) db.write(app.db);
}

function clearSession(chatId) {
  if (app.db?.raid?.[chatId]) {
    delete app.db.raid[chatId];
    saveDB();
  }
}

function checkCleanOldSess(currentChatId = null) {
  if (!app.db?.raid) return;
  const now = Date.now();
  let changed = false;
  for (const [cId, session] of Object.entries(app.db.raid)) {
    const isExpired = session?.expireTime && now > session.expireTime;
    const isCorrupt = !session || !session.state || (!session.players && !session.host);
    if (isExpired || isCorrupt) {
      delete app.db.raid[cId];
      changed = true;
    }
  }
  if (currentChatId && app.db.raid[currentChatId]) {
    const s = app.db.raid[currentChatId];
    if (s.expireTime && now > s.expireTime) {
      delete app.db.raid[currentChatId];
      changed = true;
    }
  }
  if (changed) saveDB();
}

function calcRaidFightStats(user) {
  const wpnKey = user.equipped?.weapon;
  const armKey = user.equipped?.armor;
  const wpnBase = WEAPON_BONUS[wpnKey] || 0;
  const armBase = ARMOR_BONUS[armKey] || 0;
  const wpnRefine = user.refine?.[wpnKey] || 0;
  const armRefine = user.refine?.[armKey] || 0;
  const strBonus = (user.stats?.str || 10) * 2;
  const vitBonus = (user.stats?.vit || 10) * 1;
  const now = Date.now();
  let foodAtkBonus = 0;
  let foodDefBonus = 0;
  if (user.buffs?.atk && user.buffs.atk.expireTime > now) foodAtkBonus = user.buffs.atk.val || 0;
  if (user.buffs?.def && user.buffs.def.expireTime > now) foodDefBonus = user.buffs.def.val || 0;
  let petAtkBonus = 0;
  if (user.pet && user.pet.type === "wolf") petAtkBonus = 8 + user.pet.level * 2;
  const totalAtk =
    (user.atk || 10) + wpnBase + wpnRefine * 6 + strBonus + foodAtkBonus + petAtkBonus;
  const totalDef = (user.def || 5) + armBase + armRefine * 4 + vitBonus + foodDefBonus;
  return {
    totalAtk,
    totalDef
  };
}

function genRaidBattleHTML(data) {
  const { boss, bossHp, bossMaxHp, players, battleLog } = data;
  const bossHpPct = Math.max(0, Math.min(100, Math.round((bossHp / bossMaxHp) * 100)));
  let playersListHTML = "";
  players.forEach((p, idx) => {
    const u = app.db?.user?.[p.id] || {};
    const pName = u.name || p.id.split("@")[0];
    const dmgPct = Math.min(100, Math.round(((p.damageDealt || 0) / bossMaxHp) * 100));
    playersListHTML += `
      <div class="player-row">
        <div class="p-meta">
          <span class="p-rank">#${idx + 1}</span>
          <span class="p-name">${pName}</span>
          <span class="p-dmg">${(p.damageDealt || 0).toLocaleString()} DMG</span>
        </div>
        <div class="bar-shell"><div class="bar-fill" style="width: ${dmgPct}%;"></div></div>
      </div>
    `;
  });
  return htmlFile("rpg/raid", { boss, bossHpPct, Math, bossHp, bossMaxHp, playersListHTML, battleLog });
}
function renderHtmlToImage(html) {
  return renderHtml(html);
}
async function sendRaidCTA(
  sock,
  ctx,
  targetId,
  { text, footer, buttons = [], imageBuffer = null, mentions = [] }
) {
  const botName = app.config?.name || "bot-zapo";
  const finalFooter = footer || `${botName} • World Boss Raid`;
  const formattedButtons = buttons.map(b => {
    if (b.buttonParamsJson) return b;
    return {
      name: "quick_reply",
      buttonParamsJson: JSON.stringify({
        display_text: b.display_text || b.text || "Klik",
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
        list_title: "Raid Actions",
        button_title: "Aksi Tempur"
      }
    },
    contextInfo: {
      forwardingScore: 999,
      isForwarded: true,
      mentionedJid: mentions || []
    }
  };
  if (typeof ctx?.send?.cta === "function")
    return await ctx.send.cta(text, finalFooter, formattedButtons, options);
  return await ctx.send.to(destJid, {
    image: imageBuffer || undefined,
    caption: text,
    mentions
  });
}
async function handleRaidAction(sock, ctx, msg, sender, rawText) {
  initDB(sender, ctx?.pushName || "");
  checkCleanOldSess();
  const chatId = ctx.id;
  const session = app.db.raid[chatId];
  if (!session || session.state !== "BATTLE") return;
  const playerObj = session.players.find(p => p.id === sender);
  if (!playerObj) return;
  const parts = rawText.split(/\s+/);
  const action = (parts[1] || "").toLowerCase();
  const prefix = ctx.prefix || ".";
  const user = app.db.user[sender];
  session.expireTime = Date.now() + 3e5;
  const { totalAtk, totalDef } = calcRaidFightStats(user);
  if (action === "serang" || action === "attack") {
    const dmg = Math.max(18, Math.floor(totalAtk - session.boss.def * 0.3 + Math.random() * 14));
    session.boss.hp = Math.max(0, session.boss.hp - dmg);
    playerObj.damageDealt = (playerObj.damageDealt || 0) + dmg;
    user.mana = Math.min(user.manaMax || 50, (user.mana || 0) + 5);
    let battleLog = `⚔️ *@${sender.split("@")[0]}* melancarkan tebasan fisik sebesar *${dmg} DMG*!`;
    if (session.boss.hp > 0) {
      const bossDmg = Math.max(
        8,
        Math.floor(session.boss.atk - totalDef * 0.4 + Math.random() * 8)
      );
      user.hp = Math.max(0, (user.hp || 100) - bossDmg);
      battleLog += ` | 💥 ${session.boss.name} membalas -${bossDmg} HP!`;
    }
    return await checkBattleOutcome(sock, ctx, chatId, session, battleLog, prefix);
  }
  if (action === "skill" || action === "magic") {
    if ((user.mana || 0) < 20) {
      return ctx.fail(
        `Mana tidak mencukupi untuk Ultimate Skill! (Sisa MP: ${user.mana || 0}/${user.manaMax || 50}).`
      );
    }
    user.mana -= 20;
    const dmg = Math.max(
      35,
      Math.floor(totalAtk * 2.2 - session.boss.def * 0.2 + Math.random() * 22)
    );
    session.boss.hp = Math.max(0, session.boss.hp - dmg);
    playerObj.damageDealt = (playerObj.damageDealt || 0) + dmg;
    let battleLog = `🔮 *@${sender.split("@")[0]}* meledakkan *Ultimate Skill* sebesar *${dmg} DMG*! (-20 MP)`;
    if (session.boss.hp > 0) {
      const bossDmg = Math.max(
        8,
        Math.floor(session.boss.atk - totalDef * 0.4 + Math.random() * 8)
      );
      user.hp = Math.max(0, (user.hp || 100) - bossDmg);
      battleLog += ` | 💥 ${session.boss.name} menyerang balik -${bossDmg} HP!`;
    }
    return await checkBattleOutcome(sock, ctx, chatId, session, battleLog, prefix);
  }
  if (action === "heal" || action === "rest") {
    if ((user.mana || 0) < 15) {
      return ctx.fail(`Mana tidak cukup untuk menyembuhkan diri! Butuh minimal 15 MP.`);
    }
    user.mana -= 15;
    const healVal = Math.floor((user.hpMax || 100) * 0.35);
    user.hp = Math.min(user.hpMax || 100, (user.hp || 0) + healVal);
    saveDB();
    return ctx.reply(
      `✨ *@${sender.split("@")[0]}* melafalkan mantra suci dan memulihkan *+${healVal} HP*! (Sisa: ${user.hp}/${user.hpMax} HP).`,
      {
        mentions: [sender]
      }
    );
  }
  if (action === "run" || action === "kabur") {
    session.players = session.players.filter(p => p.id !== sender);
    saveDB();
    await ctx.reply(`🏃 *@${sender.split("@")[0]}* melarikan diri dari medan Boss Raid!`, {
      mentions: [sender]
    });
    if (session.players.length === 0) {
      clearSession(chatId);
      return ctx.reply("💀 Semua petualang telah mundur. World Boss kembali ke sarangnya!");
    }
  }
}
async function checkBattleOutcome(sock, ctx, chatId, session, battleLog, prefix) {
  if (session.boss.hp <= 0) {
    const b = session.boss;
    const mentions = session.players.map(p => p.id);
    session.players.sort((a, b) => (b.damageDealt || 0) - (a.damageDealt || 0));
    let winText =
      `🎊 *WORLD BOSS BERHASIL DITUMBANGKAN!* 🎊\n\n` +
      `👹 *Target:* ${b.name} berhasil dimusnahkan oleh pasukan party!\n\n` +
      `🏆 *KONTRIBUSI DAMAGE PARTY:*\n`;
    session.players.forEach((p, idx) => {
      const u = app.db.user[p.id];
      if (u) {
        u.money = (Number(u.money) || 0) + b.goldReward;
        u.exp = (Number(u.exp) || 0) + b.expReward;
        u.inventory = u.inventory || {};
        u.inventory.crate = u.inventory.crate || {};
        u.inventory.crate[b.crate] = (u.inventory.crate[b.crate] || 0) + 1;
      }
      winText += `${idx + 1}. @${p.id.split("@")[0]} ➔ ${(p.damageDealt || 0).toLocaleString()} DMG\n`;
    });
    winText +=
      `\n🎁 *REWARD MASING-MASING ANGGOTA:*\n` +
      `• +Rp ${b.goldReward.toLocaleString("id-ID")} Balance\n` +
      `• +${b.expReward} EXP Tempur\n` +
      `• +1x ${b.crate.toUpperCase()} CRATE 📦\n`;
    clearSession(chatId);
    saveDB();
    const endButtons = [
      {
        name: "quick_reply",
        buttonParamsJson: JSON.stringify({
          display_text: "🎒 Buka Peti Hadiah (.open)",
          id: `${prefix}open ${b.crate}`
        })
      },
      {
        name: "quick_reply",
        buttonParamsJson: JSON.stringify({
          display_text: "⚔️ Buka Raid Baru",
          id: `${prefix}raid`
        })
      }
    ];
    return await sendRaidCTA(sock, ctx, chatId, {
      text: winText,
      buttons: endButtons,
      mentions
    });
  }
  saveDB();
  const html = genRaidBattleHTML({
    boss: session.boss,
    bossHp: session.boss.hp,
    bossMaxHp: session.boss.hpMax,
    players: session.players,
    battleLog
  });
  const { buffer } = await renderHtmlToImage(html);
  const statusText =
    `–  *W O R L D  B O S S  R A I D*\n\n` +
    `• 👹 *Boss:* ${session.boss.name}\n` +
    `• 🩸 *Darah Boss:* ${session.boss.hp.toLocaleString()} / ${session.boss.hpMax.toLocaleString()} HP\n\n` +
    `📜 *Log:* ${battleLog}\n\n` +
    `_Lanjutkan serangan serempak party melalui tombol di bawah:_`;
  const combatButtons = [
    {
      name: "quick_reply",
      buttonParamsJson: JSON.stringify({
        display_text: "⚔️ Serang (Normal)",
        id: `${prefix}raid serang`
      })
    },
    {
      name: "quick_reply",
      buttonParamsJson: JSON.stringify({
        display_text: "🔮 Skill (20 MP)",
        id: `${prefix}raid skill`
      })
    },
    {
      name: "quick_reply",
      buttonParamsJson: JSON.stringify({
        display_text: "✨ Heal (15 MP)",
        id: `${prefix}raid heal`
      })
    },
    {
      name: "quick_reply",
      buttonParamsJson: JSON.stringify({
        display_text: "🏃 Kabur",
        id: `${prefix}raid run`
      })
    }
  ];
  const mentions = session.players.map(p => p.id);
  return await sendRaidCTA(sock, ctx, chatId, {
    text: statusText,
    buttons: combatButtons,
    imageBuffer: buffer,
    mentions
  });
}
export default {
  name: "raid",
  aliases: ["boss", "worldboss", "bossraid"],
  description: "Membuka lobi pertempuran party menaklukkan World Boss dengan Dynamic HTML Canvas",
  category: "RPG",
  group: true,
  register: true,
  async before({ msg, sock, ctx }) {
    try {
      const isFromMe = Boolean(msg?.key?.fromMe || ctx?.isFromMe);
      if (isFromMe) return;
      checkCleanOldSess();
      const sender = ctx?.sender || msg?.key?.participant || msg?.key?.remoteJid;
      const text = (
        ctx?.text ||
        ctx?.query ||
        msg?.message?.conversation ||
        msg?.message?.extendedTextMessage?.text ||
        ""
      ).trim();
      if (/^[.#/!]?raid\s+(serang|attack|skill|magic|heal|rest|run|kabur)/i.test(text)) {
        return await handleRaidAction(sock, ctx, msg, sender, text);
      }
    } catch (e) {
      console.error("[RAID BEFORE ERROR]:", e);
    }
  },
  async execute({ sock, ctx, msg }) {
    try {
      const chatId = ctx.id;
      const sender = ctx.sender;
      const prefix = ctx.prefix || ".";
      const rawText = (ctx.query || "").trim().toLowerCase();
      initDB(sender, ctx.pushName || "");
      checkCleanOldSess(chatId);
      const activeSession = app.db.raid[chatId];
      if (rawText === "stop" || rawText === "batal") {
        if (!activeSession) return ctx.fail("Tidak ada sesi Raid yang aktif di grup ini.");
        if (activeSession.host !== sender) {
          return ctx.reply(
            `❌ Hanya Party Leader (@${activeSession.host.split("@")[0]}) yang bisa membatalkan!`,
            {
              mentions: [activeSession.host]
            }
          );
        }
        clearSession(chatId);
        return ctx.reply("🚪 Sesi Boss Raid telah dibubarkan oleh Host.");
      }
      if (rawText === "join" || rawText === "gabung") {
        if (!activeSession || activeSession.state !== "LOBBY") {
          return ctx.fail("Tidak ada lobi Raid yang sedang dibuka.");
        }
        if (activeSession.players.some(p => p.id === sender)) {
          return ctx.warn("Kamu sudah terdaftar di dalam party Raid!");
        }
        if (activeSession.players.length >= 5) {
          return ctx.fail("Party Raid sudah penuh (Maksimal 5 Petualang)!");
        }
        activeSession.players.push({
          id: sender,
          damageDealt: 0
        });
        activeSession.expireTime = Date.now() + 18e4;
        saveDB();
        let joinMsg = `🤝 *@${sender.split("@")[0]}* bergabung ke Party Raid!\n\n*Petualang Terkumpul (${activeSession.players.length}/5):*\n`;
        activeSession.players.forEach((p, i) => {
          joinMsg += `${i + 1}. @${p.id.split("@")[0]}\n`;
        });
        const lobbyButtons = [
          {
            name: "quick_reply",
            buttonParamsJson: JSON.stringify({
              display_text: "🤝 Gabung Party",
              id: `${prefix}raid join`
            })
          },
          {
            name: "quick_reply",
            buttonParamsJson: JSON.stringify({
              display_text: "⚔️ Mulai Serbu",
              id: `${prefix}raid start`
            })
          },
          {
            name: "quick_reply",
            buttonParamsJson: JSON.stringify({
              display_text: "🚪 Batal",
              id: `${prefix}raid stop`
            })
          }
        ];
        return await sendRaidCTA(sock, ctx, chatId, {
          text: joinMsg,
          buttons: lobbyButtons,
          mentions: activeSession.players.map(p => p.id)
        });
      }
      if (rawText === "start" || rawText === "mulai") {
        if (!activeSession || activeSession.state !== "LOBBY") {
          return ctx.fail("Lobi belum dibuka atau pertempuran sedang berlangsung.");
        }
        if (activeSession.host !== sender) {
          return ctx.reply(
            `❌ Hanya Party Leader (@${activeSession.host.split("@")[0]}) yang berhak memulai penyerbuan!`,
            {
              mentions: [activeSession.host]
            }
          );
        }
        const chosenBoss = {
          ...RAID_BOSSES[Math.floor(Math.random() * RAID_BOSSES.length)]
        };
        activeSession.state = "BATTLE";
        activeSession.boss = {
          name: chosenBoss.name,
          icon: chosenBoss.icon,
          hp: chosenBoss.hpMax,
          hpMax: chosenBoss.hpMax,
          atk: chosenBoss.atk,
          def: chosenBoss.def,
          expReward: chosenBoss.expReward,
          goldReward: chosenBoss.goldReward,
          crate: chosenBoss.crate
        };
        activeSession.expireTime = Date.now() + 3e5;
        saveDB();
        const html = genRaidBattleHTML({
          boss: activeSession.boss,
          bossHp: activeSession.boss.hp,
          bossMaxHp: activeSession.boss.hpMax,
          players: activeSession.players,
          battleLog: "Gerbang dimensi terbuka! World Boss telah muncul di arena!"
        });
        const { buffer } = await renderHtmlToImage(html);
        const battleStartText =
          `🚨 *WORLD BOSS TELAH BANGKIT DARI GERBANG DIMENSI!* 🚨\n\n` +
          `• 👹 *Boss:* ${chosenBoss.name}\n` +
          `• 🩸 *Darah Boss:* ${chosenBoss.hpMax.toLocaleString()} HP\n` +
          `• ⚔️ *Kekuatan Serangan:* ${chosenBoss.atk} ATK | 🛡️ ${chosenBoss.def} DEF\n` +
          `• 👥 *Pasukan Party:* ${activeSession.players.length} Petualang\n\n` +
          `_Lancarkan serangan serentak melalui tombol tindakan di bawah:_`;
        const combatButtons = [
          {
            name: "quick_reply",
            buttonParamsJson: JSON.stringify({
              display_text: "⚔️ Serang (Normal)",
              id: `${prefix}raid serang`
            })
          },
          {
            name: "quick_reply",
            buttonParamsJson: JSON.stringify({
              display_text: "🔮 Skill (20 MP)",
              id: `${prefix}raid skill`
            })
          },
          {
            name: "quick_reply",
            buttonParamsJson: JSON.stringify({
              display_text: "✨ Heal (15 MP)",
              id: `${prefix}raid heal`
            })
          },
          {
            name: "quick_reply",
            buttonParamsJson: JSON.stringify({
              display_text: "🏃 Kabur",
              id: `${prefix}raid run`
            })
          }
        ];
        return await sendRaidCTA(sock, ctx, chatId, {
          text: battleStartText,
          buttons: combatButtons,
          imageBuffer: buffer,
          mentions: activeSession.players.map(p => p.id)
        });
      }
      if (activeSession) {
        return ctx.warn(
          `Sedang ada ekspedisi Raid aktif di grup ini (${activeSession.state}). Ketik *${prefix}raid join* untuk bergabung!`
        );
      }
      clearSession(chatId);
      app.db.raid[chatId] = {
        sessionId: Date.now(),
        state: "LOBBY",
        host: sender,
        players: [
          {
            id: sender,
            damageDealt: 0
          }
        ],
        createdAt: Date.now(),
        expireTime: Date.now() + 18e4
      };
      saveDB();
      const lobbyBody =
        `🏰 *LOBBY DUNGEON WORLD BOSS RAID* 🏰\n\n` +
        `• 👑 *Party Leader:* @${sender.split("@")[0]}\n` +
        `• 👥 *Anggota Party:* 1/5 Terdaftar\n` +
        `• ⏳ *Waktu Persiapan:* 3 Menit\n\n` +
        `Ajak petualang lain di grup untuk bergabung mengalahkan Monster Legendaris dan membawa pulang peti harta karun langka!`;
      const lobbyButtons = [
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "🤝 Gabung Party",
            id: `${prefix}raid join`
          })
        },
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "⚔️ Mulai Serbu",
            id: `${prefix}raid start`
          })
        },
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "🚪 Batalkan",
            id: `${prefix}raid stop`
          })
        }
      ];
      await sendRaidCTA(sock, ctx, chatId, {
        text: lobbyBody,
        buttons: lobbyButtons,
        mentions: [sender]
      });
    } catch (err) {
      console.error("[RAID EXECUTE ERROR]:", err);
      ctx.fail(`Terjadi kendala pada sistem raid: ${err.message}`);
    }
  }
};
