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

function getZoneInfo(floor) {
  if (floor <= 5)
    return {
      name: "Ancient Ruins",
      color: "#48bb78",
      bg: "#0a1f14"
    };
  if (floor <= 10)
    return {
      name: "Magma Crypt",
      color: "#f56565",
      bg: "#2d0f0e"
    };
  if (floor <= 15)
    return {
      name: "Abyssal Nether",
      color: "#9f7aea",
      bg: "#170f2d"
    };
  return {
    name: "Celestial Dragon Spire",
    color: "#ecc94b",
    bg: "#2b2207"
  };
}

function generateTowerHTML(data) {
  const {
    floor,
    zone,
    playerName,
    playerHp,
    playerHpMax,
    playerMana,
    playerManaMax,
    weaponName,
    armorName,
    totalAtk,
    totalDef,
    event,
    loot
  } = data;
  const hpPct = Math.max(0, Math.min(100, Math.round((playerHp / playerHpMax) * 100)));
  const mpPct = Math.max(0, Math.min(100, Math.round((playerMana / playerManaMax) * 100)));
  let eventHTML = "";
  if (event.type === "MONSTER") {
    const monHpPct = Math.max(0, Math.min(100, Math.round((event.hp / event.hpMax) * 100)));
    eventHTML = `
      <div class="encounter-card monster">
        <div class="card-badge">ENEMY GUARDIAN</div>
        <div class="entity-avatar">👹</div>
        <div class="entity-name">${event.title}</div>
        <div class="bar-container">
          <div class="bar-fill hp-enemy" style="width: ${monHpPct}%;"></div>
          <span class="bar-text">${event.hp} / ${event.hpMax} HP</span>
        </div>
        <div class="stat-pills">
          <span class="pill atk">⚔️ ${event.atk} ATK</span>
          <span class="pill reward">💰 +${event.rewardGold.toLocaleString()}</span>
        </div>
      </div>
    `;
  } else if (event.type === "CHEST") {
    eventHTML = `
      <div class="encounter-card chest">
        <div class="card-badge gold">TREASURE CHEST</div>
        <div class="entity-avatar chest-glow">📦</div>
        <div class="entity-name">${event.title}</div>
        <div class="chest-desc">Peti terpatri segel magis kuno. Simpan mineral langka dan berkantung-kantung emas!</div>
        <div class="stat-pills">
          <span class="pill reward">💰 +${event.rewardGold.toLocaleString()}</span>
          <span class="pill ore">💎 Rare Ore</span>
        </div>
      </div>
    `;
  } else if (event.type === "SHRINE") {
    eventHTML = `
      <div class="encounter-card shrine">
        <div class="card-badge cyan">HOLY SANCTUARY</div>
        <div class="entity-avatar shrine-glow">🕊️</div>
        <div class="entity-name">${event.title}</div>
        <div class="chest-desc">Mata air suci Dewi memancarkan aura murni. Seluruh luka dan tenaga dipulihkan!</div>
        <div class="stat-pills">
          <span class="pill hp-pill">💖 +${event.healHp} HP</span>
          <span class="pill mp-pill">🔷 +${event.healMp} MP</span>
        </div>
      </div>
    `;
  }
  const oresDisplay =
    Object.entries(loot.ores || {})
      .filter(([_, q]) => q > 0)
      .map(([k, q]) => `<span>💎 ${q}x ${k.toUpperCase()}</span>`)
      .join(" ") || "<i>Kosong</i>";
  return htmlFile("rpg/tower", { zone, floor, playerName, weaponName, armorName, hpPct, playerHp, playerHpMax, mpPct, playerMana, playerManaMax, totalAtk, totalDef, eventHTML, loot, oresDisplay });
}
function renderHtmlToImage(html) {
  return renderHtml(html);
}

function initDB(jid, name = "") {
  if (!app.db) app.db = {};
  if (!app.db.user) app.db.user = {};
  if (!app.db.tower) app.db.tower = {};
  if (jid && !app.db.user[jid]) db.ensureUser(jid, name);
}

function saveDB() {
  if (typeof db?.write === "function" && app.db) db.write(app.db);
}

function cleanOldSess(sender = null) {
  if (!app.db?.tower) return;
  const now = Date.now();
  for (const [id, s] of Object.entries(app.db.tower)) {
    if (s?.expireTime && now > s.expireTime) delete app.db.tower[id];
  }
  if (sender && app.db.tower[sender] && now > app.db.tower[sender].expireTime) {
    delete app.db.tower[sender];
  }
  saveDB();
}

function generateFloorEvent(floor) {
  const roll = Math.random();
  if (roll < 0.6) {
    const hpMon = 65 + floor * 32;
    const atkMon = 14 + floor * 6;
    return {
      type: "MONSTER",
      title: floor % 5 === 0 ? `Boss Penjaga Lantai ${floor}` : `Monster Lv. ${floor}`,
      hp: hpMon,
      hpMax: hpMon,
      atk: atkMon,
      rewardExp: 40 + floor * 18,
      rewardGold: 2e3 + floor * 800
    };
  } else if (roll < 0.85) {
    return {
      type: "CHEST",
      title: `Peti Harta Lantai ${floor}`,
      rewardGold: 3500 + floor * 1200,
      rewardOre: floor > 8 ? "diamond" : floor > 4 ? "gold" : "iron"
    };
  } else {
    return {
      type: "SHRINE",
      title: `Altar Dewi Lantai ${floor}`,
      healHp: 45 + floor * 6,
      healMp: 25 + floor * 4
    };
  }
}
async function renderCurrentStateHUD(user, session, userName) {
  const weaponName = user.equipped?.weapon
    ? user.equipped.weapon.replaceAll("_", " ").toUpperCase()
    : "Tangan Kosong";
  const armorName = user.equipped?.armor
    ? user.equipped.armor.replaceAll("_", " ").toUpperCase()
    : "Pakaian Biasa";
  const userWpn = WEAPON_BONUS[user.equipped?.weapon] || 0;
  const userArm = ARMOR_BONUS[user.equipped?.armor] || 0;
  const html = generateTowerHTML({
    floor: session.floor,
    zone: getZoneInfo(session.floor),
    playerName: userName,
    playerHp: user.hp || 100,
    playerHpMax: user.hpMax || 100,
    playerMana: user.mana || 50,
    playerManaMax: user.manaMax || 50,
    weaponName,
    armorName,
    totalAtk: (user.atk || 10) + userWpn,
    totalDef: (user.def || 5) + userArm,
    event: session.event || {
      type: "NONE"
    },
    loot: session.loot
  });
  return await renderHtmlToImage(html);
}
async function sendTowerCTA(
  sock,
  ctx,
  targetId,
  { text, footer, buttons = [], imageBuffer = null, mentions = [] }
) {
  const botName = app.config?.name || "bot-zapo";
  const finalFooter = footer || `${botName} • Menara Langit`;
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
        list_title: `${botName} • Aksi Ekspedisi`,
        button_title: "Opsi Lantai"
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
async function handleTowerAction(sock, ctx, msg, sender, rawText) {
  initDB(sender, ctx?.pushName || "");
  cleanOldSess(sender);
  const session = app.db.tower[sender];
  if (!session || session.state !== "EXPLORING") return;
  const parts = rawText.split(/\s+/);
  const action = (parts[1] || "").toLowerCase();
  const prefix = ctx.prefix || ".";
  const user = app.db.user[sender];
  const userName = ctx.pushName || sender.split("@")[0];
  session.expireTime = Date.now() + 18e4;
  const userWpn = WEAPON_BONUS[user.equipped?.weapon] || 0;
  const userArm = ARMOR_BONUS[user.equipped?.armor] || 0;
  const totalAtk = (user.atk || 10) + userWpn;
  const totalDef = (user.def || 5) + userArm;
  if (action === "attack" || action === "serang") {
    if (session.event?.type !== "MONSTER") return ctx.fail("Tidak ada musuh di hadapanmu.");
    const ev = session.event;
    const pDmg = Math.max(12, Math.floor(totalAtk + Math.random() * 12));
    ev.hp = Math.max(0, ev.hp - pDmg);
    let log = `⚔️ *@${sender.split("@")[0]}* melancarkan tebasan mematikan sebesar *${pDmg} DMG*!\n`;
    if (ev.hp <= 0) {
      session.loot.gold += ev.rewardGold;
      session.loot.exp += ev.rewardExp;
      session.event = {
        type: "NONE"
      };
      saveDB();
      log += `🎉 *${ev.title}* tumbang berkalang tanah!\n💰 +Rp ${ev.rewardGold.toLocaleString("id-ID")} | ✨ +${ev.rewardExp} EXP aman di tas sementara.`;
      const hud = await renderCurrentStateHUD(user, session, userName);
      const winButtons = [
        {
          display_text: "⬆️ Naik ke Lantai Berikutnya",
          id: `${prefix}tower next`
        },
        {
          display_text: "🚪 Evakuasi (Bawa Pulang Loot)",
          id: `${prefix}tower claim`
        }
      ];
      return await sendTowerCTA(sock, ctx, ctx.id, {
        text: `–  *L A N T A I  ${session.floor}  C L E A R*\n\n${log}\n\nLanjut ke lantai lebih tinggi atau mundur membawa jarahan?`,
        buttons: winButtons,
        imageBuffer: hud.buffer,
        mentions: [sender]
      });
    }
    const mDmg = Math.max(6, Math.floor(ev.atk - totalDef * 0.4 + Math.random() * 6));
    user.hp = Math.max(0, (user.hp || 100) - mDmg);
    if (user.hp <= 0) {
      user.hp = 1;
      const lostGold = Math.floor(session.loot.gold * 0.5);
      delete app.db.tower[sender];
      saveDB();
      return ctx.reply(
        `💀 *KAMU TEWAS DI LANTAI ${session.floor}!* 💀\n\nTubuhmu dihempas keluar dari Menara. Kamu kehilangan 50% jarahan (-Rp ${lostGold.toLocaleString("id-ID")}).\nGunakan *${prefix}rest* untuk memulihkan diri!`
      );
    }
    log += `💥 Monster membalas serbuan sebesar *-${mDmg} HP*!\n🩸 Kondisimu: ${user.hp}/${user.hpMax} HP.`;
    saveDB();
    const hud = await renderCurrentStateHUD(user, session, userName);
    const combatButtons = [
      {
        display_text: "⚔️ Serang Lagi",
        id: `${prefix}tower attack`
      },
      {
        display_text: "🏃 Mundur & Evakuasi",
        id: `${prefix}tower claim`
      }
    ];
    return await sendTowerCTA(sock, ctx, ctx.id, {
      text: `–  *T E M P U R  L A N T A I  ${session.floor}*\n\n${log}`,
      buttons: combatButtons,
      imageBuffer: hud.buffer,
      mentions: [sender]
    });
  }
  if (action === "chest" || action === "buka") {
    if (session.event?.type !== "CHEST") return ctx.fail("Tidak ada peti di lantai ini.");
    const ev = session.event;
    session.loot.gold += ev.rewardGold;
    session.loot.ores[ev.rewardOre] = (session.loot.ores[ev.rewardOre] || 0) + 1;
    session.event = {
      type: "NONE"
    };
    saveDB();
    const hud = await renderCurrentStateHUD(user, session, userName);
    const nextButtons = [
      {
        display_text: "⬆️ Lanjut Naik Lantai",
        id: `${prefix}tower next`
      },
      {
        display_text: "🚪 Evakuasi Bawa Loot",
        id: `${prefix}tower claim`
      }
    ];
    return await sendTowerCTA(sock, ctx, ctx.id, {
      text: `📦 *PETI KUNO TERBUKA!*\n\n• +Rp ${ev.rewardGold.toLocaleString("id-ID")} Gold\n• +1x ${ev.rewardOre.toUpperCase()} Ore\n\nHarta telah dimasukkan ke kantong sementara.`,
      buttons: nextButtons,
      imageBuffer: hud.buffer,
      mentions: [sender]
    });
  }
  if (action === "next" || action === "naik") {
    session.floor += 1;
    session.event = generateFloorEvent(session.floor);
    if (session.event.type === "SHRINE") {
      user.hp = Math.min(user.hpMax || 100, (user.hp || 0) + session.event.healHp);
      user.mana = Math.min(user.manaMax || 50, (user.mana || 0) + session.event.healMp);
    }
    saveDB();
    const hud = await renderCurrentStateHUD(user, session, userName);
    const ev = session.event;
    const actBtns = [];
    if (ev.type === "MONSTER") {
      actBtns.push({
        display_text: "⚔️ Tebas Monster",
        id: `${prefix}tower attack`
      });
    } else if (ev.type === "CHEST") {
      actBtns.push({
        display_text: "📦 Buka Peti",
        id: `${prefix}tower chest`
      });
    } else {
      actBtns.push({
        display_text: "⬆️ Lanjut Naik",
        id: `${prefix}tower next`
      });
    }
    actBtns.push({
      display_text: "🚪 Keluar & Amankan Loot",
      id: `${prefix}tower claim`
    });
    return await sendTowerCTA(sock, ctx, ctx.id, {
      text: `🗼 *TIBA DI LANTAI ${session.floor}*\nZona: *${getZoneInfo(session.floor).name}*\n\nTentukan langkahmu berikutnya melalui tombol di bawah:`,
      buttons: actBtns,
      imageBuffer: hud.buffer,
      mentions: [sender]
    });
  }
  if (action === "claim" || action === "keluar") {
    const l = session.loot;
    user.money = (Number(user.money) || 0) + l.gold;
    user.exp = (Number(user.exp) || 0) + l.exp;
    user.inventory = user.inventory || {};
    user.inventory.ores = user.inventory.ores || {};
    for (const [ore, q] of Object.entries(l.ores || {})) {
      user.inventory.ores[ore] = (user.inventory.ores[ore] || 0) + q;
    }
    let bonus = "";
    if (session.floor >= 10) {
      user.inventory.crate = user.inventory.crate || {};
      user.inventory.crate.mythic = (user.inventory.crate.mythic || 0) + 1;
      bonus = "\n📦 *Bonus Ekspedisi Tinggi:* +1x MYTHIC CRATE!";
    }
    const reach = session.floor;
    delete app.db.tower[sender];
    saveDB();
    const claimText =
      `🎉 *EVAKUASI MENARA BERHASIL!* 🎉\n\n` +
      `Petualang @${userName} mundur dengan selamat dari *Lantai ${reach}*.\n\n` +
      `–  *H A S I L  J A R A H A N*\n\n` +
      `┌  ◦  *Total Gold* : +Rp ${l.gold.toLocaleString("id-ID")}\n` +
      `├  ◦  *Total EXP* : +${l.exp} XP\n` +
      `└  ◦  *Mineral* : ${
        Object.entries(l.ores)
          .map(([k, v]) => `${v}x ${k.toUpperCase()}`)
          .join(", ") || "Tidak ada"
      }` +
      `${bonus}\n\nSeluruh jarahan telah diamankan ke tas inventaris kamu.`;
    const exitButtons = [
      {
        display_text: "🎒 Cek Tas (.inv)",
        id: `${prefix}inv`
      },
      {
        display_text: "🗼 Panjat Lagi",
        id: `${prefix}tower`
      }
    ];
    return await sendTowerCTA(sock, ctx, ctx.id, {
      text: claimText,
      buttons: exitButtons,
      mentions: [sender]
    });
  }
}
export default {
  name: "tower",
  aliases: ["menara", "spire", "climb"],
  description: "Mendaki Menara Langit dengan Dynamic Realistic HTML Canvas HUD",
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
      if (/^[.#/!]?tower\s+(attack|serang|chest|buka|next|naik|claim|keluar)/i.test(text)) {
        return await handleTowerAction(sock, ctx, msg, sender, text);
      }
    } catch (e) {
      console.error("[TOWER BEFORE ERROR]:", e);
    }
  },
  async execute({ sock, ctx, msg }) {
    try {
      const sender = ctx.sender;
      const prefix = ctx.prefix || ".";
      const userName = ctx.pushName || sender.split("@")[0];
      initDB(sender, userName);
      cleanOldSess(sender);
      const user = app.db.user[sender];
      if ((user.hp || 0) < 25) {
        return ctx.fail(
          `Tubuhmu terlalu sekarat (*${user.hp}/${user.hpMax} HP*). Istirahatlah dengan *${prefix}rest* sebelum mendaki!`
        );
      }
      if (app.db.tower[sender]) {
        const s = app.db.tower[sender];
        return ctx.warn(
          `Kamu sedang bertualang di *Lantai ${s.floor}* Menara Langit! Ketik *${prefix}tower next* untuk melangkah atau *${prefix}tower claim* untuk evakuasi.`
        );
      }
      const firstEvent = generateFloorEvent(1);
      app.db.tower[sender] = {
        sessionId: Date.now(),
        state: "EXPLORING",
        floor: 1,
        event: firstEvent,
        loot: {
          gold: 0,
          exp: 0,
          ores: {}
        },
        expireTime: Date.now() + 18e4
      };
      saveDB();
      const hud = await renderCurrentStateHUD(user, app.db.tower[sender], userName);
      const startButtons = [];
      if (firstEvent.type === "MONSTER") {
        startButtons.push({
          display_text: "⚔️ Serang Musuh",
          id: `${prefix}tower attack`
        });
      } else if (firstEvent.type === "CHEST") {
        startButtons.push({
          display_text: "📦 Buka Peti",
          id: `${prefix}tower chest`
        });
      } else {
        startButtons.push({
          display_text: "⬆️ Lanjut Naik",
          id: `${prefix}tower next`
        });
      }
      startButtons.push({
        display_text: "🚪 Putar Balik",
        id: `${prefix}tower claim`
      });
      await sendTowerCTA(sock, ctx, ctx.id, {
        text: `🗼 *GERBANG MENARA LANGIT DIBUKA!* 🗼\n\nSelamat datang petualang @${userName}!\nKamu memasuki *Lantai 1*.\nLawan rintangan di hadapanmu atau putar balik!`,
        buttons: startButtons,
        imageBuffer: hud.buffer,
        mentions: [sender]
      });
    } catch (err) {
      console.error("[TOWER EXECUTE ERROR]:", err);
      ctx.fail(`Terjadi kendala di menara: ${err.message}`);
    }
  }
};
