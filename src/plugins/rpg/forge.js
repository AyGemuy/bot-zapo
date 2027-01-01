import { renderHtml } from "@/render/index.js";
import { render as htmlFile } from "@data/html/index.js";
const BASE_STATS = {
  sword_stone: {
    name: "Stone Sword",
    type: "weapon",
    base: 8
  },
  sword_iron: {
    name: "Iron Sword",
    type: "weapon",
    base: 18
  },
  sword_diamond: {
    name: "Diamond Sword",
    type: "weapon",
    base: 35
  },
  sword_light: {
    name: "Holy Light Blade",
    type: "weapon",
    base: 60
  },
  sword_dark: {
    name: "Dark Abyss Blade",
    type: "weapon",
    base: 85
  },
  armor_leather: {
    name: "Leather Armor",
    type: "armor",
    base: 6
  },
  armor_iron: {
    name: "Iron Plate Armor",
    type: "armor",
    base: 15
  },
  armor_crystal: {
    name: "Crystal Aegis",
    type: "armor",
    base: 32
  }
};
const FORGE_TIERS = {
  1: {
    chance: 100,
    cost: 3e3,
    ores: {
      stone: 5,
      coal: 2
    },
    safe: true
  },
  2: {
    chance: 95,
    cost: 6e3,
    ores: {
      coal: 4,
      iron: 2
    },
    safe: true
  },
  3: {
    chance: 85,
    cost: 12e3,
    ores: {
      iron: 4,
      gold: 1
    },
    safe: true
  },
  4: {
    chance: 70,
    cost: 25e3,
    ores: {
      iron: 6,
      gold: 3
    },
    safe: false
  },
  5: {
    chance: 60,
    cost: 4e4,
    ores: {
      gold: 5,
      diamond: 1
    },
    safe: false
  },
  6: {
    chance: 50,
    cost: 65e3,
    ores: {
      gold: 8,
      diamond: 2
    },
    safe: false
  },
  7: {
    chance: 40,
    cost: 1e5,
    ores: {
      diamond: 4,
      platinum: 1
    },
    safe: false
  },
  8: {
    chance: 30,
    cost: 16e4,
    ores: {
      diamond: 6,
      platinum: 2
    },
    safe: false
  },
  9: {
    chance: 20,
    cost: 25e4,
    ores: {
      platinum: 4
    },
    safe: false
  },
  10: {
    chance: 10,
    cost: 5e5,
    ores: {
      platinum: 8
    },
    safe: false
  }
};

function generateForgeHTML(data) {
  const {
    itemKey,
    itemName,
    itemType,
    currentLevel,
    targetLevel,
    currentStat,
    nextStat,
    chance,
    costMoney,
    playerMoney,
    reqOres,
    playerOres,
    statusText,
    statusColor
  } = data;
  const hasEnoughMoney = playerMoney >= costMoney;
  let oresHTML = "";
  for (const [ore, needed] of Object.entries(reqOres)) {
    const owned = playerOres[ore] || 0;
    const isEnough = owned >= needed;
    oresHTML += `
      <div class="ore-item ${isEnough ? "enough" : "lacking"}">
        <span class="ore-name">💎 ${ore.toUpperCase()}</span>
        <span class="ore-qty">${owned} / ${needed}</span>
      </div>
    `;
  }
  const statLabel = itemType === "weapon" ? "ATTACK POWER" : "DEFENSE POWER";
  const statIcon = itemType === "weapon" ? "⚔️" : "🛡️";
  return htmlFile("rpg/forge", { chance, hasEnoughMoney, statusColor, targetLevel, itemType, itemName, currentLevel, statIcon, currentStat, nextStat, oresHTML, costMoney, statusText, playerMoney });
}
function renderHtmlToImage(html) {
  return renderHtml(html);
}

function initDB(jid, name = "") {
  if (!app.db) app.db = {};
  if (!app.db.user) app.db.user = {};
  if (!app.db.forge) app.db.forge = {};
  if (jid && !app.db.user[jid]) db.ensureUser(jid, name);
}

function saveDB() {
  if (typeof db?.write === "function" && app.db) db.write(app.db);
}

function cleanOldSess(sender = null) {
  if (!app.db?.forge) return;
  const now = Date.now();
  for (const [id, s] of Object.entries(app.db.forge)) {
    if (s?.expireTime && now > s.expireTime) delete app.db.forge[id];
  }
  if (sender && app.db.forge[sender] && now > app.db.forge[sender].expireTime) {
    delete app.db.forge[sender];
  }
  saveDB();
}
async function sendForgeCTA(
  sock,
  ctx,
  targetId,
  { text, footer, buttons = [], imageBuffer = null, mentions = [] }
) {
  const botName = app.config?.name || "bot-zapo";
  const finalFooter = footer || `${botName} • Blacksmith Workshop`;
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
        list_title: `${botName} • Pandai Besi`,
        button_title: "Opsi Tempa"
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
async function handleForgeAction(sock, ctx, msg, sender, rawText) {
  initDB(sender, ctx?.pushName || "");
  cleanOldSess(sender);
  const session = app.db.forge[sender];
  if (!session) return;
  const parts = rawText.split(/\s+/);
  const action = (parts[1] || "").toLowerCase();
  const prefix = ctx.prefix || ".";
  const user = app.db.user[sender];
  user.refine = user.refine || {};
  user.inventory = user.inventory || {};
  user.inventory.ores = user.inventory.ores || {};
  user.money = Number(user.money) || 0;
  session.expireTime = Date.now() + 18e4;
  const itemKey = session.selectedItem;
  const itemInfo = BASE_STATS[itemKey];
  const curLvl = user.refine[itemKey] || 0;
  if (action === "select" || action === "pilih") {
    const newItem = parts[2]?.toLowerCase();
    if (!BASE_STATS[newItem]) {
      return ctx.fail("Jenis item tersebut tidak dapat ditempa.");
    }
    session.selectedItem = newItem;
    saveDB();
    const nLvl = user.refine[newItem] || 0;
    const tLvl = Math.min(10, nLvl + 1);
    const tierCfg = FORGE_TIERS[tLvl];
    const curStat =
      BASE_STATS[newItem].base + nLvl * (BASE_STATS[newItem].type === "weapon" ? 6 : 4);
    const nxtStat =
      BASE_STATS[newItem].base + tLvl * (BASE_STATS[newItem].type === "weapon" ? 6 : 4);
    const hud = await renderHtmlToImage(
      generateForgeHTML({
        itemKey: newItem,
        itemName: BASE_STATS[newItem].name,
        itemType: BASE_STATS[newItem].type,
        currentLevel: nLvl,
        targetLevel: tLvl,
        currentStat: curStat,
        nextStat: nxtStat,
        chance: tierCfg.chance,
        costMoney: tierCfg.cost,
        playerMoney: user.money,
        reqOres: tierCfg.ores,
        playerOres: user.inventory.ores,
        statusText: `Senjata ${BASE_STATS[newItem].name} diletakkan di atas landasan.`,
        statusColor: "#48bb78"
      })
    );
    const buttons = [
      {
        display_text: "🔨 Pukul Palu (Mulai Tempa)",
        id: `${prefix}forge hammer`
      },
      {
        display_text: "🚪 Tinggalkan Bengkel",
        id: `${prefix}forge exit`
      }
    ];
    return await sendForgeCTA(sock, ctx, ctx.id, {
      text: `🔥 *LANDASAN PANDAI BESI DIPERBARUI!*\n\nKamu memilih untuk meningkatkan *${BASE_STATS[newItem].name} (+${nLvl})*.\nTekan tombol di bawah untuk menempa.`,
      buttons,
      imageBuffer: hud.buffer,
      mentions: [sender]
    });
  }
  if (action === "hammer" || action === "tempa") {
    if (curLvl >= 10) {
      return ctx.reply("✨ Perlengkapan ini telah mencapai tingkat tempa maksimal (+10 DIVINE)!");
    }
    const targetLvl = curLvl + 1;
    const tier = FORGE_TIERS[targetLvl];
    if (user.money < tier.cost) {
      return ctx.fail(
        `Uang tidak cukup! Biaya tempa adalah *Rp ${tier.cost.toLocaleString("id-ID")}* (Saldo: Rp ${user.money.toLocaleString("id-ID")}).`
      );
    }
    for (const [ore, needed] of Object.entries(tier.ores)) {
      if ((user.inventory.ores[ore] || 0) < needed) {
        return ctx.fail(
          `Mineral tidak mencukupi! Kamu butuh *${needed}x ${ore.toUpperCase()}* (Milikmu: ${user.inventory.ores[ore] || 0}).\nCari mineral di tambang dengan *${prefix}mine*!`
        );
      }
    }
    user.money -= tier.cost;
    for (const [ore, needed] of Object.entries(tier.ores)) {
      user.inventory.ores[ore] -= needed;
    }
    const roll = Math.random() * 100;
    const isSuccess = roll <= tier.chance;
    let statusMsg = "";
    let statusColor = "";
    if (isSuccess) {
      user.refine[itemKey] = targetLvl;
      statusMsg = `DENTINGAN EMAS! Tempaan berhasil naik ke +${targetLvl}!`;
      statusColor = "#48bb78";
    } else {
      if (tier.safe) {
        statusMsg = `TEMPAAN MELESET! Tempaan gagal namun level item aman (+${curLvl}).`;
        statusColor = "#ecc94b";
      } else {
        user.refine[itemKey] = Math.max(0, curLvl - 1);
        statusMsg = `LOGAM RETAK! Tempaan gagal dan level turun ke +${user.refine[itemKey]}!`;
        statusColor = "#f56565";
      }
    }
    saveDB();
    const newCurLvl = user.refine[itemKey] || 0;
    const newTgtLvl = Math.min(10, newCurLvl + 1);
    const nextCfg = FORGE_TIERS[newTgtLvl] || FORGE_TIERS[10];
    const curStat = itemInfo.base + newCurLvl * (itemInfo.type === "weapon" ? 6 : 4);
    const nxtStat = itemInfo.base + newTgtLvl * (itemInfo.type === "weapon" ? 6 : 4);
    const hud = await renderHtmlToImage(
      generateForgeHTML({
        itemKey,
        itemName: itemInfo.name,
        itemType: itemInfo.type,
        currentLevel: newCurLvl,
        targetLevel: newTgtLvl,
        currentStat: curStat,
        nextStat: nxtStat,
        chance: nextCfg.chance,
        costMoney: nextCfg.cost,
        playerMoney: user.money,
        reqOres: nextCfg.ores,
        playerOres: user.inventory.ores,
        statusText: statusMsg,
        statusColor
      })
    );
    const resultButtons = [
      {
        display_text: "🔨 Tempa Lagi",
        id: `${prefix}forge hammer`
      },
      {
        display_text: "🎒 Cek Tas (.inv)",
        id: `${prefix}inv`
      },
      {
        display_text: "🚪 Selesai",
        id: `${prefix}forge exit`
      }
    ];
    const caption = isSuccess
      ? `🎉 *DENTINGAN PALU BERHASIL!* 🎉\n\nSelamat! *${itemInfo.name}* berhasil ditingkatkan menjadi *+${newCurLvl}*!\nStat tempurmu meningkat pesat!`
      : `💥 *TEMPAAN GAGAL!* 💥\n\n${statusMsg}\nBahan mineral dan biaya telah terpakai oleh pandai besi.`;
    return await sendForgeCTA(sock, ctx, ctx.id, {
      text: caption,
      buttons: resultButtons,
      imageBuffer: hud.buffer,
      mentions: [sender]
    });
  }
  if (action === "exit" || action === "keluar") {
    delete app.db.forge[sender];
    saveDB();
    return ctx.reply(
      "🚪 Kamu telah meninggalkan bengkel pandai besi. Senjatamu telah disimpan kembali ke tas."
    );
  }
}
export default {
  name: "forge",
  aliases: ["tempa", "refine"],
  description:
    "Menempa senjata dan baju zirah ke +1 hingga +10 dengan Dynamic Realistic HTML Canvas",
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
      if (/^[.#/!]?forge\s+(hammer|tempa|select|pilih|exit|keluar)/i.test(text)) {
        return await handleForgeAction(sock, ctx, msg, sender, text);
      }
    } catch (e) {
      console.error("[FORGE BEFORE ERROR]:", e);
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
      user.refine = user.refine || {};
      user.equipped = user.equipped || {
        weapon: "sword_stone",
        armor: null
      };
      user.inventory = user.inventory || {};
      user.inventory.ores = user.inventory.ores || {};
      user.money = Number(user.money) || 0;
      const defaultItem = user.equipped.weapon || "sword_stone";
      const itemInfo = BASE_STATS[defaultItem];
      const curLvl = user.refine[defaultItem] || 0;
      const targetLvl = Math.min(10, curLvl + 1);
      const tier = FORGE_TIERS[targetLvl];
      const curStat = itemInfo.base + curLvl * (itemInfo.type === "weapon" ? 6 : 4);
      const nxtStat = itemInfo.base + targetLvl * (itemInfo.type === "weapon" ? 6 : 4);
      app.db.forge[sender] = {
        sessionId: Date.now(),
        selectedItem: defaultItem,
        expireTime: Date.now() + 18e4
      };
      saveDB();
      const hud = await renderHtmlToImage(
        generateForgeHTML({
          itemKey: defaultItem,
          itemName: itemInfo.name,
          itemType: itemInfo.type,
          currentLevel: curLvl,
          targetLevel: targetLvl,
          currentStat: curStat,
          nextStat: nxtStat,
          chance: tier.chance,
          costMoney: tier.cost,
          playerMoney: user.money,
          reqOres: tier.ores,
          playerOres: user.inventory.ores,
          statusText: "Bengkel siap. Masukkan bahan dan ketuk palu tempa!",
          statusColor: "#ffd08a"
        })
      );
      const startButtons = [
        {
          display_text: "🔨 Pukul Palu (Tempa)",
          id: `${prefix}forge hammer`
        },
        {
          display_text: "🛡️ Tempa Armor Iron",
          id: `${prefix}forge select armor_iron`
        },
        {
          display_text: "🚪 Batal",
          id: `${prefix}forge exit`
        }
      ];
      const introText =
        `🔥 *SELAMAT DATANG DI BENGKEL PANDAI BESI KERAJAAN!* 🔥\n\n` +
        `Pandai Besi siap menempa perlengkapanmu hingga *+10 DIVINE*!\n` +
        `• Target Item: *${itemInfo.name} (+${curLvl})*\n` +
        `• Target Tingkat: *+${targetLvl}*\n` +
        `• Peluang Sukses: *${tier.chance}%*\n` +
        `• Biaya Jasa: *Rp ${tier.cost.toLocaleString("id-ID")}*\n\n` +
        `_Pastikan kantong mineralmu mencukupi sebelum memukul palu!_`;
      await sendForgeCTA(sock, ctx, ctx.id, {
        text: introText,
        buttons: startButtons,
        imageBuffer: hud.buffer,
        mentions: [sender]
      });
    } catch (err) {
      console.error("[FORGE EXECUTE ERROR]:", err);
      ctx.fail(`Terjadi kendala di bengkel pandai besi: ${err.message}`);
    }
  }
};
