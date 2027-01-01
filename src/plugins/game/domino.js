import { saveDB } from "@/helper/utils/util.js";
import { renderHtml } from "@/render/index.js";
import { render as htmlFile } from "@data/html/index.js";

const processedMsgIds = new Set();

const PIP_PATTERNS = {
  0: [],
  1: [4],
  2: [2, 6],
  3: [2, 4, 6],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8]
};

function isDuplicateMessage(msgId) {
  if (!msgId) return false;
  if (processedMsgIds.has(msgId)) return true;
  processedMsgIds.add(msgId);
  if (processedMsgIds.size > 200) {
    const firstItem = processedMsgIds.values().next().value;
    processedMsgIds.delete(firstItem);
  }
  return false;
}

function initDB(jid = null, name = "") {
  if (!app.db) app.db = {};
  if (!app.db.user) app.db.user = {};
  if (!app.db.domino) app.db.domino = {};
  if (jid && !jid.includes("BOT") && !app.db.user[jid]) {
    app.db.user[jid] = {
      name: name || "",
      money: 1e4,
      exp: 0
    };
  }
}

function clearSession(chatId) {
  if (app.db?.domino?.[chatId]) {
    delete app.db.domino[chatId];
    saveDB();
  }
}

function rewardWinner(jid, name = "", prizeMoney = 1e4, prizeExp = 300) {
  if (!jid || jid.includes("BOT")) return;
  initDB(jid, name);
  app.db.user[jid].money = (Number(app.db.user[jid].money) || 0) + prizeMoney;
  app.db.user[jid].exp = (Number(app.db.user[jid].exp) || 0) + prizeExp;
  saveDB();
}

function checkCleanOldSess(currentChatId = null) {
  if (!app.db?.domino) return;
  const now = Date.now();
  let changed = false;
  for (const [cId, session] of Object.entries(app.db.domino)) {
    const isExpired = session?.expireTime && now > session.expireTime;
    const isCorrupt = !session || !session.state || (!session.players && !session.host);
    if (isExpired || isCorrupt) {
      delete app.db.domino[cId];
      changed = true;
    }
  }
  if (currentChatId && app.db.domino[currentChatId]) {
    const s = app.db.domino[currentChatId];
    if (s.expireTime && now > s.expireTime) {
      delete app.db.domino[currentChatId];
      changed = true;
    }
  }
  if (changed) saveDB();
}

function purgePlOthSess(playerJid) {
  if (!app.db?.domino || !playerJid || playerJid.includes("BOT")) return;
  let changed = false;
  for (const [cId, session] of Object.entries(app.db.domino)) {
    if (session.state === "LOBBY") {
      if (session.host === playerJid) {
        delete app.db.domino[cId];
        changed = true;
      } else if (Array.isArray(session.players)) {
        const idx = session.players.indexOf(playerJid);
        if (idx !== -1) {
          session.players.splice(idx, 1);
          changed = true;
        }
      }
    }
  }
  if (changed) saveDB();
}

function renderHalfSlotsHTML(pips) {
  const active = PIP_PATTERNS[pips] || [];
  let slots = "";
  for (let i = 0; i < 9; i++) {
    slots += active.includes(i)
      ? `<div class="slot"><div class="pip"></div></div>`
      : `<div class="slot"></div>`;
  }
  return slots;
}

async function sendCTA(
  sock,
  ctx,
  targetId,
  { text, footer, buttons = [], image = null, quoted = null, mentions = [] }
) {
  const botName = app.config?.name || "bot-zapo";
  const finalFooter = footer || `${botName} • Domino Arena`;
  const formattedButtons = buttons.map(b => {
    if (b.buttonParamsJson) return b;
    if (b.name === "cta_url") {
      return {
        name: "cta_url",
        buttonParamsJson: JSON.stringify({
          display_text: b.display_text || b.text || "Buka Tautan",
          url: b.url || ""
        })
      };
    }
    if (b.type === "list" || b.name === "single_select") {
      return {
        name: "single_select",
        buttonParamsJson: JSON.stringify({
          title: b.title || "PILIH KARTU",
          sections: b.sections || []
        })
      };
    }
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
    image: image || undefined,
    params: {
      bottom_sheet: {
        in_thread_buttons_limit: 1,
        divider_indices: [1],
        list_title: `${botName} • Domino Gaple`,
        button_title: "Menu Opsi"
      }
    },
    contextInfo: {
      forwardingScore: 999,
      isForwarded: true,
      mentionedJid: mentions || []
    },
    quoted: quoted || undefined
  };
  if (typeof ctx?.send?.cta === "function" && (!targetId || targetId === ctx?.id)) {
    try {
      return await ctx.send.cta(text, finalFooter, formattedButtons, options);
    } catch {}
  }
  try {
    return await ctx.send.to(
      destJid,
      {
        ...(image
          ? {
              image
            }
          : {}),
        caption: text,
        footer: finalFooter
      },
      {
        quoted: quoted || undefined
      }
    );
  } catch {
    if (image) {
      return await ctx.send.to(
        destJid,
        {
          image,
          caption: `${text}\n\n_${finalFooter}_`,
          mentions
        },
        {
          quoted: quoted || undefined
        }
      );
    }
    return await ctx.send.to(
      destJid,
      {
        text: `${text}\n\n_${finalFooter}_`,
        mentions
      },
      {
        quoted: quoted || undefined
      }
    );
  }
}

function generateDominoHTML(cardsArray) {
  const total = cardsArray.length;
  const spreadAngle = 6;
  const xSpread = 86;
  let wrappers = "";
  cardsArray.forEach((c, idx) => {
    const [t, b] = c.split("/").map(Number);
    const offset = idx - (total - 1) / 2;
    const transform = `transform: translateX(${offset * xSpread}px) translateY(${Math.abs(offset) * 8}px) rotateZ(${offset * spreadAngle}deg); z-index: ${idx + 1};`;
    wrappers += `
      <div class="card-wrapper" style="${transform}">
        <div class="domino-card">
          <div class="half-box">${renderHalfSlotsHTML(t)}</div>
          <div class="divider"></div>
          <div class="half-box">${renderHalfSlotsHTML(b)}</div>
          <div class="badge-num">${t}:${b}</div>
        </div>
      </div>
    `;
  });
  return htmlFile("game/domino", { wrappers });
}

function genDominoBoardHTML(
  boardArray = [],
  leftEnd = null,
  rightEnd = null,
  players = [],
  currentTurn = null
) {
  let tilesHTML = "";
  if (boardArray.length === 0) {
    tilesHTML = `
      <div class="empty-board">
        <div class="empty-icon">🪵</div>
        <div class="empty-title">MEJA MASIH KOSONG</div>
        <div class="empty-sub">Menunggu giliran pertama melangkah...</div>
      </div>
    `;
  } else {
    boardArray.forEach((t, idx) => {
      const [a, b] = t.split("/").map(Number);
      const isDouble = a === b;
      if (isDouble) {
        tilesHTML += `
          <div class="domino-tile-v">
            <div class="half-box-v">${renderHalfSlotsHTML(a)}</div>
            <div class="divider-h"></div>
            <div class="half-box-v">${renderHalfSlotsHTML(b)}</div>
            <div class="tile-tag">${a}:${b}</div>
          </div>
        `;
      } else {
        tilesHTML += `
          <div class="domino-tile-h">
            <div class="half-box-h">${renderHalfSlotsHTML(a)}</div>
            <div class="divider-v"></div>
            <div class="half-box-h">${renderHalfSlotsHTML(b)}</div>
            <div class="tile-tag">${a}:${b}</div>
          </div>
        `;
      }
      if (idx < boardArray.length - 1) {
        tilesHTML += `<div class="chain-dot"></div>`;
      }
    });
  }
  let playersHTML = "";
  players.forEach(p => {
    const isBot = p.id.includes("BOT");
    const botName = app.config?.name || "bot-zapo";
    const rawName = isBot ? `🤖 ${botName}` : app.db?.user?.[p.id]?.name || p.id.split("@")[0];
    const cleanName = rawName.length > 13 ? rawName.slice(0, 11) + ".." : rawName;
    const isTurn = p.id === currentTurn;
    const cardCount = p.cards ? p.cards.length : 0;
    const icon = isBot ? "🤖" : "👤";
    playersHTML += `
      <div class="player-pod ${isTurn ? "active-pod" : ""}">
        <div class="player-avatar">${icon}</div>
        <div class="player-meta">
          <div class="player-name">${cleanName}</div>
          <div class="player-cards">🎴 <b>${cardCount}</b> Kartu</div>
        </div>
        ${isTurn ? '<div class="turn-chip">GILIRAN</div>' : ""}
      </div>
    `;
  });
  return htmlFile("game/domino-2", { leftEnd, rightEnd, playersHTML, tilesHTML });
}

function renderHtmlToImage(html) {
  return renderHtml(html);
}

function generateFullDeck() {
  const deck = [];
  for (let i = 0; i <= 6; i++) {
    for (let j = i; j <= 6; j++) {
      deck.push(`${i}/${j}`);
    }
  }
  return deck.sort(() => Math.random() - 0.5);
}

function canPlay(card, leftEnd, rightEnd) {
  if (leftEnd === null || rightEnd === null) return true;
  const [a, b] = card.split("/").map(Number);
  return a === leftEnd || b === leftEnd || a === rightEnd || b === rightEnd;
}

function getHighestDouble(cards) {
  let highest = -1;
  for (const c of cards) {
    const [a, b] = c.split("/").map(Number);
    if (a === b && a > highest) highest = a;
  }
  return highest;
}

function getFirstTurnMulti(players) {
  let highestDouble = -1;
  let starterJid = players[0].id;
  for (const p of players) {
    const d = getHighestDouble(p.cards);
    if (d > highestDouble) {
      highestDouble = d;
      starterJid = p.id;
    }
  }
  if (highestDouble !== -1) return starterJid;
  let maxPip = -1;
  for (const p of players) {
    for (const c of p.cards) {
      const [a, b] = c.split("/").map(Number);
      if (a + b > maxPip) {
        maxPip = a + b;
        starterJid = p.id;
      }
    }
  }
  return starterJid;
}

function getNextPlayer(players, currentTurnId) {
  const currentIndex = players.findIndex(p => p.id === currentTurnId);
  if (currentIndex === -1) return players[0];
  const nextIndex = (currentIndex + 1) % players.length;
  return players[nextIndex];
}

function countTotalPips(cards) {
  return cards.reduce((sum, c) => {
    const [a, b] = c.split("/").map(Number);
    return sum + a + b;
  }, 0);
}

async function sendPrivHandCTA(sock, ctx, playerJid, session, gameChatId, prefix = ".") {
  try {
    if (!playerJid || playerJid.includes("BOT")) return;
    const player = session.players.find(p => p.id === playerJid);
    if (!player) return;
    const cards = player.cards;
    const isMyTurn = session.turn === playerJid;
    const left = session.leftEnd;
    const right = session.rightEnd;
    const botName = app.config?.name || "bot-zapo";
    const { buffer: imgBuffer } = await renderHtmlToImage(generateDominoHTML(cards));
    const choiceRows = cards.map((c, idx) => {
      const playable = canPlay(c, left, right) && isMyTurn;
      return {
        title: `[ ${c} ] - Kartu #${idx + 1}`,
        id: `${prefix}domino play ${idx + 1} ${gameChatId}`,
        description: isMyTurn
          ? playable
            ? "✅ Cocok! Klik untuk mainkan kartu ini"
            : "❌ Tidak cocok dengan angka meja"
          : "⏳ Tunggu giliran kamu"
      };
    });
    const buttons = [
      {
        name: "single_select",
        buttonParamsJson: JSON.stringify({
          title: "🎴 PILIH KARTU UNTUK DIMAINKAN",
          sections: [
            {
              title: `KARTU ANDA (${cards.length} BATU)`,
              rows: choiceRows
            }
          ]
        })
      },
      {
        name: "quick_reply",
        buttonParamsJson: JSON.stringify({
          display_text: "⏩ Lewat (Pass)",
          id: `${prefix}domino pass ${gameChatId}`
        })
      },
      {
        name: "quick_reply",
        buttonParamsJson: JSON.stringify({
          display_text: "🚪 Nyerah",
          id: `${prefix}domino stop ${gameChatId}`
        })
      }
    ];
    const boardText =
      session.board.length > 0
        ? session.board.map(c => `[${c}]`).join("-")
        : "_(Meja Masih Kosong)_";
    const statusTurn = isMyTurn ? "🟢 *GILIRAN ANDA!*" : "⏳ *Menunggu Giliran Lawan...*";
    const bodyText =
      `🎴 *KARTU DOMINO ANDA (PC RAHASIA)*\n\n` +
      `🪵 *Rangkaian Meja:* \n${boardText}\n\n` +
      `🎯 *Ujung Sambungan:* [ ${left ?? "Bebas"} ] ↔ [ ${right ?? "Bebas"} ]\n` +
      `📌 *Status:* ${statusTurn}\n\n` +
      `_Pilih kartu pada tombol pilihan di bawah:_`;
    await sendCTA(sock, ctx, playerJid, {
      text: bodyText,
      footer: `${botName} • Sisa ${cards.length} Kartu`,
      buttons,
      image: imgBuffer
    });
  } catch (err) {
    console.error("[Send Hand Error]:", err?.message || err);
  }
}

async function announceGameState(sock, ctx, chatId, session, extraNote = "", prefix = ".") {
  const boardStr = session.board.map(c => `[${c}]`).join("-");
  let playersListStr = "";
  const mentions = [];
  const botName = app.config?.name || "bot-zapo";
  session.players.forEach((p, idx) => {
    const isBot = p.id.includes("BOT");
    const nameStr = isBot ? `🤖 ${botName}` : `@${p.id.split("@")[0]}`;
    const turnIndicator = p.id === session.turn ? " 👈 *[GILIRAN BERJALAN]*" : "";
    playersListStr += `${idx + 1}. ${nameStr} (${p.cards.length} kartu)${turnIndicator}\n`;
    if (!isBot) mentions.push(p.id);
  });
  let text = `🎲 *ARENA MEJA DOMINO GAPLE*\n\n`;
  if (extraNote) text += `📢 ${extraNote}\n\n`;
  text += `👥 *Pemain (${session.players.length}/4):*\n${playersListStr}\n`;
  text += `🪵 *Rangkaian Meja:* \n${boardStr || "_(Belum ada kartu di meja)_"}\n\n`;
  text += `🎯 *Ujung Sambung:* [ ${session.leftEnd ?? "Bebas"} ] ↔ [ ${session.rightEnd ?? "Bebas"} ]\n\n`;
  text += `💡 _Buka Private Chat (PC) kamu untuk memilih kartu via tombol interaktif!_`;
  let boardImg = null;
  try {
    const { buffer: bBuf } = await renderHtmlToImage(
      genDominoBoardHTML(
        session.board,
        session.leftEnd,
        session.rightEnd,
        session.players,
        session.turn
      )
    );
    boardImg = bBuf;
  } catch {}
  const groupButtons = [
    {
      name: "quick_reply",
      buttonParamsJson: JSON.stringify({
        display_text: "🔄 Perbarui Meja",
        id: `${prefix}domino board`
      })
    },
    {
      name: "quick_reply",
      buttonParamsJson: JSON.stringify({
        display_text: "⏩ Lewat (Pass)",
        id: `${prefix}domino pass ${chatId}`
      })
    },
    {
      name: "quick_reply",
      buttonParamsJson: JSON.stringify({
        display_text: "🚪 Akhiri Game",
        id: `${prefix}domino stop ${chatId}`
      })
    }
  ];
  await sendCTA(sock, ctx, chatId, {
    text,
    buttons: groupButtons,
    image: boardImg,
    mentions
  });
}

async function handleBotTurn(sock, ctx, chatId, session) {
  const currentSessionId = session?.sessionId;
  setTimeout(async () => {
    try {
      const active = app.db.domino?.[chatId];
      if (!active || active.sessionId !== currentSessionId || active.state !== "PLAYING") {
        return;
      }
      const bot = active.players.find(p => p.id.includes("BOT"));
      if (!bot) return;
      let validIndex = -1;
      let placeSide = null;
      if (active.board.length === 0) {
        let bestIdx = 0;
        let bestScore = -1;
        for (let i = 0; i < bot.cards.length; i++) {
          const [a, b] = bot.cards[i].split("/").map(Number);
          const score = (a === b ? 100 : 0) + (a + b);
          if (score > bestScore) {
            bestScore = score;
            bestIdx = i;
          }
        }
        validIndex = bestIdx;
      } else {
        for (let i = 0; i < bot.cards.length; i++) {
          const [a, b] = bot.cards[i].split("/").map(Number);
          if (a === active.leftEnd || b === active.leftEnd) {
            validIndex = i;
            placeSide = "left";
            break;
          }
          if (a === active.rightEnd || b === active.rightEnd) {
            validIndex = i;
            placeSide = "right";
            break;
          }
        }
      }
      const prefix = ctx?.prefix || ".";
      if (validIndex === -1) {
        active.consecutivePasses = (active.consecutivePasses || 0) + 1;
        if (active.consecutivePasses >= active.players.length) {
          const p1 = active.players.find(p => !p.id.includes("BOT")) || active.players[0];
          const p1Total = countTotalPips(p1.cards);
          const botTotal = countTotalPips(bot.cards);
          clearSession(chatId);
          let buntuText =
            `🛑 *PERMAINAN BUNTU (GAPLE DEADLOCK)!* 🛑\n\n` +
            `• Titik @${p1.id.split("@")[0]}: *${p1Total} titik*\n` +
            `• Titik 🤖 Bot: *${botTotal} titik*\n\n`;
          if (p1Total < botTotal) {
            rewardWinner(p1.id, "", 8e3, 200);
            buntuText += `🏆 *Pemenang:* @${p1.id.split("@")[0]}!\n🎁 *Hadiah:* +Rp 8.000 Money & +200 EXP!`;
          } else if (botTotal < p1Total) {
            buntuText += `🤖 *Bot Menang!*`;
          } else {
            buntuText += `🤝 *Hasil Seri!*`;
          }
          const overButtons = [
            {
              name: "quick_reply",
              buttonParamsJson: JSON.stringify({
                display_text: "🎮 Main Lagi",
                id: `${prefix}domino`
              })
            },
            {
              name: "quick_reply",
              buttonParamsJson: JSON.stringify({
                display_text: "🤖 Lawan Bot",
                id: `${prefix}domino bot`
              })
            }
          ];
          return await sendCTA(sock, ctx, chatId, {
            text: buntuText,
            buttons: overButtons,
            mentions: [p1.id]
          });
        }
        const nextPlayer = getNextPlayer(active.players, bot.id);
        active.turn = nextPlayer.id;
        saveDB();
        if (!nextPlayer.id.includes("BOT")) {
          await sendPrivHandCTA(sock, ctx, active.turn, active, chatId, prefix);
        }
        await announceGameState(
          sock,
          ctx,
          chatId,
          active,
          "🤖 *Bot memilih PASS* karena tidak memiliki kartu cocok.",
          prefix
        );
        if (nextPlayer.id.includes("BOT")) {
          await handleBotTurn(sock, ctx, chatId, active);
        }
        return;
      }
      const card = bot.cards.splice(validIndex, 1)[0];
      const [a, b] = card.split("/").map(Number);
      if (active.board.length === 0) {
        active.board.push(card);
        active.leftEnd = a;
        active.rightEnd = b;
      } else if (placeSide === "left") {
        if (b === active.leftEnd) {
          active.board.unshift(card);
          active.leftEnd = a;
        } else {
          active.board.unshift(`${b}/${a}`);
          active.leftEnd = b;
        }
      } else {
        if (a === active.rightEnd) {
          active.board.push(card);
          active.rightEnd = b;
        } else {
          active.board.push(`${b}/${a}`);
          active.rightEnd = a;
        }
      }
      active.consecutivePasses = 0;
      if (bot.cards.length === 0) {
        clearSession(chatId);
        const retryButtons = [
          {
            name: "quick_reply",
            buttonParamsJson: JSON.stringify({
              display_text: "🎮 Main Lagi",
              id: `${prefix}domino`
            })
          },
          {
            name: "quick_reply",
            buttonParamsJson: JSON.stringify({
              display_text: "🤖 Tantang Balik",
              id: `${prefix}domino bot`
            })
          }
        ];
        return await sendCTA(sock, ctx, chatId, {
          text: "🤖 *Bot berhasil menghabiskan kartu dan menang!* Tetap semangat dan coba lagi.",
          buttons: retryButtons
        });
      }
      const nextPlayer = getNextPlayer(active.players, bot.id);
      active.turn = nextPlayer.id;
      saveDB();
      if (!nextPlayer.id.includes("BOT")) {
        await sendPrivHandCTA(sock, ctx, active.turn, active, chatId, prefix);
      }
      await announceGameState(
        sock,
        ctx,
        chatId,
        active,
        `🤖 Bot memainkan kartu: *[ ${card} ]*`,
        prefix
      );
      if (nextPlayer.id.includes("BOT")) {
        await handleBotTurn(sock, ctx, chatId, active);
      }
    } catch (e) {
      console.error("[BOT TURN ERROR]:", e);
    }
  }, 1600);
}

async function handleDominoAction(sock, ctx, msg, sender, rawText) {
  initDB(sender, ctx?.pushName || "");
  checkCleanOldSess();
  const parts = rawText.split(/\s+/);
  const action = (parts[1] || "").toLowerCase();
  let targetChatId = parts[3] || parts[2];
  if (!targetChatId || !app.db.domino[targetChatId]) {
    for (const [cId, sess] of Object.entries(app.db.domino)) {
      if (sess.players?.some(p => p.id === sender)) {
        targetChatId = cId;
        break;
      }
    }
  }
  if (!targetChatId && app.db.domino[ctx?.id]) {
    targetChatId = ctx?.id;
  }
  const session = app.db.domino[targetChatId];
  if (!session) {
    return ctx.fail("Tidak ada sesi Domino aktif yang kamu ikuti.");
  }
  const prefix = ctx?.prefix || ".";
  if (action === "stop" || action === "nyerah" || action === "batal") {
    clearSession(targetChatId);
    const restartButtons = [
      {
        name: "quick_reply",
        buttonParamsJson: JSON.stringify({
          display_text: "🎮 Main Lagi",
          id: `${prefix}domino`
        })
      },
      {
        name: "quick_reply",
        buttonParamsJson: JSON.stringify({
          display_text: "🤖 Lawan Bot",
          id: `${prefix}domino bot`
        })
      }
    ];
    await sendCTA(sock, ctx, targetChatId, {
      text: `🏳️ Permainan Domino dihentikan oleh @${sender.split("@")[0]}. Meja telah dibersihkan!`,
      buttons: restartButtons,
      mentions: [sender]
    });
    return ctx.reply("🚪 Sesi permainan Domino telah dihentikan.");
  }
  if (session.state !== "PLAYING") {
    return ctx.reply("⏳ Permainan belum dimulai. Masih menunggu di lobi!");
  }
  session.expireTime = Date.now() + 6e5;
  saveDB();
  if (action === "pass") {
    if (session.turn !== sender) {
      return ctx.reply("⏳ Bukan giliran kamu untuk melangkah!");
    }
    const player = session.players.find(p => p.id === sender);
    const hasMove = player.cards.some(c => canPlay(c, session.leftEnd, session.rightEnd));
    if (hasMove) {
      return ctx.fail(
        `kamu masih memiliki kartu yang cocok dengan meja [ ${session.leftEnd} ] atau [ ${session.rightEnd} ]!`
      );
    }
    session.consecutivePasses = (session.consecutivePasses || 0) + 1;
    if (session.consecutivePasses >= session.players.length) {
      const scores = session.players.map(p => ({
        id: p.id,
        name: p.id.includes("BOT") ? "🤖 Bot" : `@${p.id.split("@")[0]}`,
        pips: countTotalPips(p.cards),
        cardsCount: p.cards.length
      }));
      scores.sort((a, b) => a.pips - b.pips);
      const winner = scores[0];
      clearSession(targetChatId);
      if (!winner.id.includes("BOT")) {
        rewardWinner(winner.id, "", 8e3, 200);
      }
      let buntuText = `🛑 *PERMAINAN BUNTU (GAPLE DEADLOCK)!* 🛑\n\nSemua pemain tidak dapat melangkah lagi.\n\n*Rekapitulasi Titik:* \n`;
      scores.forEach((s, idx) => {
        buntuText += `${idx + 1}. ${s.name}: *${s.pips} titik* (${s.cardsCount} kartu)\n`;
      });
      buntuText += `\n🏆 *Pemenang:* ${winner.name} (Titik kartu terendah)!\n🎁 *Hadiah:* +Rp 8.000 Money & +200 EXP!`;
      const mentions = session.players.filter(p => !p.id.includes("BOT")).map(p => p.id);
      const endButtons = [
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "🎮 Main Lagi",
            id: `${prefix}domino`
          })
        },
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "🤖 Lawan Bot",
            id: `${prefix}domino bot`
          })
        }
      ];
      await sendCTA(sock, ctx, targetChatId, {
        text: buntuText,
        buttons: endButtons,
        mentions
      });
      return;
    }
    const nextPlayer = getNextPlayer(session.players, sender);
    session.turn = nextPlayer.id;
    saveDB();
    const note = `@${sender.split("@")[0]} memilih *PASS/LEWAT*.`;
    if (session.isBot && session.turn.includes("BOT")) {
      await announceGameState(sock, ctx, targetChatId, session, note, prefix);
      await handleBotTurn(sock, ctx, targetChatId, session);
    } else {
      await sendPrivHandCTA(sock, ctx, session.turn, session, targetChatId, prefix);
      await announceGameState(sock, ctx, targetChatId, session, note, prefix);
    }
    return true;
  }
  if (action === "play") {
    const cardIndex = parseInt(parts[2]) - 1;
    if (session.turn !== sender) {
      return ctx.reply("⏳ Bukan giliran kamu! Tunggu giliran pemain lain.");
    }
    const player = session.players.find(p => p.id === sender);
    if (!player || isNaN(cardIndex) || cardIndex < 0 || cardIndex >= player.cards.length) {
      return ctx.fail("Kartu yang dipilih tidak valid!");
    }
    const selectedCard = player.cards[cardIndex];
    const [a, b] = selectedCard.split("/").map(Number);
    let placed = false;
    if (session.board.length === 0) {
      session.board.push(selectedCard);
      session.leftEnd = a;
      session.rightEnd = b;
      placed = true;
    } else {
      if (b === session.leftEnd) {
        session.board.unshift(selectedCard);
        session.leftEnd = a;
        placed = true;
      } else if (a === session.leftEnd) {
        session.board.unshift(`${b}/${a}`);
        session.leftEnd = b;
        placed = true;
      } else if (a === session.rightEnd) {
        session.board.push(selectedCard);
        session.rightEnd = b;
        placed = true;
      } else if (b === session.rightEnd) {
        session.board.push(`${b}/${a}`);
        session.rightEnd = a;
        placed = true;
      }
    }
    if (!placed) {
      return ctx.fail(
        `Kartu [ ${selectedCard} ] tidak cocok dengan ujung meja [ ${session.leftEnd} ] atau [ ${session.rightEnd} ]!`
      );
    }
    player.cards.splice(cardIndex, 1);
    session.consecutivePasses = 0;
    if (player.cards.length === 0) {
      clearSession(targetChatId);
      const prizeMoney = session.players.length > 2 ? 15e3 : 8e3;
      const prizeExp = session.players.length > 2 ? 400 : 200;
      rewardWinner(sender, ctx?.pushName || "", prizeMoney, prizeExp);
      const winButtons = [
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "🎮 Main Lagi",
            id: `${prefix}domino`
          })
        },
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "🤖 Lawan Bot",
            id: `${prefix}domino bot`
          })
        }
      ];
      await sendCTA(sock, ctx, targetChatId, {
        text: `🎉 *KARTU HABIS!* @${sender.split("@")[0]} memenangkan game Domino! 🏆\n🎁 *Hadiah:* +Rp ${prizeMoney.toLocaleString("id-ID")} Money & +${prizeExp} EXP!`,
        buttons: winButtons,
        mentions: [sender]
      });
      return ctx.reply("🏆 *Selamat! Kamu memenangkan permainan Domino!*");
    }
    const nextPlayer = getNextPlayer(session.players, sender);
    session.turn = nextPlayer.id;
    saveDB();
    const note = `@${sender.split("@")[0]} memainkan kartu: *[ ${selectedCard} ]*`;
    await sendPrivHandCTA(sock, ctx, sender, session, targetChatId, prefix);
    if (session.isBot && session.turn.includes("BOT")) {
      await announceGameState(sock, ctx, targetChatId, session, note, prefix);
      await handleBotTurn(sock, ctx, targetChatId, session);
    } else {
      await sendPrivHandCTA(sock, ctx, nextPlayer.id, session, targetChatId, prefix);
      await announceGameState(sock, ctx, targetChatId, session, note, prefix);
    }
    return true;
  }
}

async function startMultiGame(sock, ctx, chatId, playerIds, isBot = false, prefix = ".") {
  clearSession(chatId);
  const deck = generateFullDeck();
  const players = [];
  for (const pId of playerIds) {
    if (!pId.includes("BOT")) {
      initDB(pId);
      purgePlOthSess(pId);
    }
    players.push({
      id: pId,
      cards: deck.splice(0, 7)
    });
  }
  const firstTurn = getFirstTurnMulti(players);
  const now = Date.now();
  app.db.domino[chatId] = {
    sessionId: now,
    state: "PLAYING",
    isBot,
    players,
    board: [],
    leftEnd: null,
    rightEnd: null,
    turn: firstTurn,
    consecutivePasses: 0,
    deck,
    startTime: now,
    expireTime: now + 6e5
  };
  saveDB();
  for (const p of players) {
    if (!p.id.includes("BOT")) {
      await sendPrivHandCTA(sock, ctx, p.id, app.db.domino[chatId], chatId, prefix);
    }
  }
  const botName = app.config?.name || "bot-zapo";
  const startNote = `🎯 Giliran Pertama: ${firstTurn.includes("BOT") ? `🤖 ${botName}` : `@${firstTurn.split("@")[0]}`}`;
  await announceGameState(sock, ctx, chatId, app.db.domino[chatId], startNote, prefix);
  if (firstTurn.includes("BOT")) {
    await handleBotTurn(sock, ctx, chatId, app.db.domino[chatId]);
  }
}

export default {
  name: "domino",
  aliases: ["gaple", "balak"],
  description: "Bermain Domino Gaple Full CTA: Solo lawan Bot atau Multiplayer",
  category: "Game",
  limit: true,
  example: ".domino atau .domino bot",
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
      if (/^[.#/!]?domino\s+(play|pass|stop|nyerah|batal)/i.test(text)) {
        const msgId = msg?.key?.id;
        if (isDuplicateMessage(msgId)) return;
        return await handleDominoAction(sock, ctx, msg, sender, text);
      }
    } catch (e) {
      console.error("[DOMINO BEFORE ERROR]:", e);
    }
  },
  async execute({ sock, ctx, msg }) {
    try {
      const isGroup = Boolean(ctx?.isGroup || ctx?.id?.endsWith("@g.us"));
      const chatId = ctx.id;
      const sender = ctx.sender;
      const senderName = ctx.pushName || "Player";
      const rawText = (ctx.query || "").trim();
      const prefix = ctx.prefix || ".";
      const bannerImage = app.config?.media?.banner1 || "https://files.catbox.moe/g2e6i5.jpg";
      const rawBotJid = sock?.user?.id || sock?.user?.jid || "";
      const botJid = rawBotJid.includes(":")
        ? `${rawBotJid.split(":")[0]}@s.whatsapp.net`
        : rawBotJid;
      initDB(sender, senderName);
      checkCleanOldSess(chatId);
      const msgId = msg?.key?.id;
      if (/^(play|pass|stop|nyerah|batal)/i.test(rawText)) {
        if (isDuplicateMessage(msgId)) return;
        return await handleDominoAction(sock, ctx, msg, sender, `${prefix}domino ${rawText}`);
      }
      if (rawText.toLowerCase() === "board" || rawText.toLowerCase() === "meja") {
        const session = app.db.domino[chatId];
        if (!session || session.state !== "PLAYING") {
          return ctx.fail("Tidak ada permainan domino aktif di room ini.");
        }
        return await announceGameState(sock, ctx, chatId, session, "", prefix);
      }
      if (rawText.toLowerCase() === "stop" || rawText.toLowerCase() === "reset") {
        if (app.db.domino[chatId]) {
          clearSession(chatId);
          const newButtons = [
            {
              name: "quick_reply",
              buttonParamsJson: JSON.stringify({
                display_text: "🎴 Buat Lobi Baru",
                id: `${prefix}domino`
              })
            },
            {
              name: "quick_reply",
              buttonParamsJson: JSON.stringify({
                display_text: "🤖 Lawan Bot (Solo)",
                id: `${prefix}domino bot`
              })
            }
          ];
          return await sendCTA(sock, ctx, chatId, {
            text: "🚪 Sesi permainan / lobby domino telah dibersihkan secara tuntas.",
            buttons: newButtons,
            quoted: msg
          });
        }
        return ctx.fail("Tidak ada sesi domino yang sedang berlangsung.");
      }
      if (rawText.toLowerCase() === "bot" || rawText.toLowerCase() === "solo") {
        const existing = app.db.domino[chatId];
        if (existing && existing.state === "PLAYING") {
          return ctx.warn(
            "Masih ada sesi domino aktif. Ketik `.domino stop` untuk menghentikan terlebih dahulu."
          );
        }
        return await startMultiGame(sock, ctx, chatId, [sender, "BOT"], true, prefix);
      }
      if (rawText.toLowerCase() === "addbot") {
        const activeSession = app.db.domino[chatId];
        if (!activeSession || activeSession.state !== "LOBBY") {
          return ctx.fail("Tidak ada lobi yang sedang terbuka.");
        }
        if (activeSession.players.includes("BOT")) {
          return ctx.warn("Bot sudah ada di dalam lobi ini!");
        }
        if (activeSession.players.length >= 4) {
          return ctx.fail("Lobi sudah penuh (Maksimal 4 pemain)!");
        }
        activeSession.players.push("BOT");
        activeSession.isBot = true;
        saveDB();
        let addBotText = `🤖 Bot berhasil ditambahkan ke lobi!\n\n*Pemain Terkumpul (${activeSession.players.length}/4):*\n`;
        activeSession.players.forEach((p, idx) => {
          addBotText += `${idx + 1}. ${p.includes("BOT") ? "🤖 Bot Gaple" : `@${p.split("@")[0]}`}\n`;
        });
        const lobbyButtons = [
          {
            name: "quick_reply",
            buttonParamsJson: JSON.stringify({
              display_text: "🤝 Gabung (Join)",
              id: `${prefix}domino join`
            })
          },
          {
            name: "quick_reply",
            buttonParamsJson: JSON.stringify({
              display_text: "🎮 Mulai Game",
              id: `${prefix}domino start`
            })
          },
          {
            name: "quick_reply",
            buttonParamsJson: JSON.stringify({
              display_text: "🚪 Batal",
              id: `${prefix}domino stop`
            })
          }
        ];
        return await sendCTA(sock, ctx, chatId, {
          text: addBotText,
          buttons: lobbyButtons,
          mentions: activeSession.players.filter(p => !p.includes("BOT"))
        });
      }
      const mentioned = (ctx.mentionedJid || []).filter(id => id !== sender);
      if (mentioned.length > 0 && mentioned.includes(botJid)) {
        return await startMultiGame(sock, ctx, chatId, [sender, "BOT"], true, prefix);
      }
      if (!isGroup) {
        return await startMultiGame(sock, ctx, chatId, [sender, "BOT"], true, prefix);
      }
      if (mentioned.length > 0) {
        const existing = app.db.domino[chatId];
        if (existing && existing.state === "PLAYING") {
          return ctx.warn(
            "Masih ada sesi domino aktif di grup ini. Ketik `.domino stop` terlebih dahulu."
          );
        }
        const participants = [sender, ...new Set(mentioned)].slice(0, 4);
        if (participants.length < 2) {
          return ctx.fail("Minimal butuh 2 pemain!");
        }
        return await startMultiGame(sock, ctx, chatId, participants, false, prefix);
      }
      const activeSession = app.db.domino[chatId];
      if (rawText.toLowerCase() === "join" || rawText.toLowerCase() === "gabung") {
        if (!activeSession || activeSession.state !== "LOBBY") {
          return ctx.fail(`Tidak ada lobby domino yang sedang terbuka.`);
        }
        if (activeSession.players.includes(sender)) {
          return ctx.warn("kamu sudah terdaftar di dalam lobi ini!");
        }
        if (activeSession.players.length >= 4) {
          return ctx.fail("Lobi sudah penuh (Maksimal 4 pemain)!");
        }
        activeSession.players.push(sender);
        activeSession.expireTime = Date.now() + 12e4;
        saveDB();
        let joinText = `🤝 @${sender.split("@")[0]} bergabung ke lobi!\n\n*Pemain Terkumpul (${activeSession.players.length}/4):*\n`;
        activeSession.players.forEach((p, idx) => {
          joinText += `${idx + 1}. ${p.includes("BOT") ? "🤖 Bot Gaple" : `@${p.split("@")[0]}`}\n`;
        });
        const lobbyButtons = [
          {
            name: "quick_reply",
            buttonParamsJson: JSON.stringify({
              display_text: "🤝 Gabung (Join)",
              id: `${prefix}domino join`
            })
          },
          {
            name: "quick_reply",
            buttonParamsJson: JSON.stringify({
              display_text: "🎮 Mulai Game",
              id: `${prefix}domino start`
            })
          },
          {
            name: "quick_reply",
            buttonParamsJson: JSON.stringify({
              display_text: "🤖 Tambah Bot",
              id: `${prefix}domino addbot`
            })
          },
          {
            name: "quick_reply",
            buttonParamsJson: JSON.stringify({
              display_text: "🚪 Batal",
              id: `${prefix}domino stop`
            })
          }
        ];
        return await sendCTA(sock, ctx, chatId, {
          text: joinText,
          buttons: lobbyButtons,
          mentions: activeSession.players.filter(p => !p.includes("BOT"))
        });
      }
      if (rawText.toLowerCase() === "start" || rawText.toLowerCase() === "mulai") {
        if (!activeSession || activeSession.state !== "LOBBY") {
          return ctx.fail("Tidak ada lobi yang siap dimulai.");
        }
        if (activeSession.host !== sender) {
          return ctx.reply(
            `❌ Hanya Host lobi (@${activeSession.host.split("@")[0]}) yang berhak memulai game!`,
            {
              mentions: [activeSession.host]
            }
          );
        }
        if (activeSession.players.length < 2) {
          return ctx.fail(
            `Minimal butuh 2 pemain untuk mulai! Saat ini baru ada ${activeSession.players.length} orang (bisa tambah dengan \`${prefix}domino addbot\`).`
          );
        }
        return await startMultiGame(
          sock,
          ctx,
          chatId,
          activeSession.players,
          activeSession.isBot || false,
          prefix
        );
      }
      if (activeSession) {
        if (activeSession.state === "PLAYING") {
          return ctx.warn(
            "Permainan sedang berlangsung! Ketik `.domino stop` untuk menghentikan paksa."
          );
        }
        let lobbyText = `📢 *LOBBY DOMINO MASIH TERBUKA!*\n👑 Host: @${activeSession.host.split("@")[0]}\n\n*Daftar Pemain (${activeSession.players.length}/4):*\n`;
        activeSession.players.forEach((p, idx) => {
          lobbyText += `${idx + 1}. ${p.includes("BOT") ? "🤖 Bot Gaple" : `@${p.split("@")[0]}`}\n`;
        });
        lobbyText += `\n_Klik tombol di bawah untuk bergabung atau mulai!_`;
        const existingButtons = [
          {
            name: "quick_reply",
            buttonParamsJson: JSON.stringify({
              display_text: "🤝 Gabung (Join)",
              id: `${prefix}domino join`
            })
          },
          {
            name: "quick_reply",
            buttonParamsJson: JSON.stringify({
              display_text: "🎮 Mulai Game",
              id: `${prefix}domino start`
            })
          },
          {
            name: "quick_reply",
            buttonParamsJson: JSON.stringify({
              display_text: "🤖 Tambah Bot",
              id: `${prefix}domino addbot`
            })
          },
          {
            name: "quick_reply",
            buttonParamsJson: JSON.stringify({
              display_text: "🚪 Batal",
              id: `${prefix}domino stop`
            })
          }
        ];
        return await sendCTA(sock, ctx, chatId, {
          text: lobbyText,
          buttons: existingButtons,
          mentions: activeSession.players.filter(p => !p.includes("BOT"))
        });
      }
      clearSession(chatId);
      purgePlOthSess(sender);
      app.db.domino[chatId] = {
        sessionId: Date.now(),
        state: "LOBBY",
        host: sender,
        players: [sender],
        isBot: false,
        createdAt: Date.now(),
        expireTime: Date.now() + 12e4
      };
      saveDB();
      const lobbyBody =
        `🎴 *LOBBY DOMINO GAPLE (2 - 4 PEMAIN)* 🎴\n\n` +
        `• 👑 *Host:* @${sender.split("@")[0]}\n` +
        `• 👥 *Pemain:* 1/4 Terkumpul\n\n` +
        `Silakan klik tombol di bawah untuk bergabung, bermain 1v1 lawan Bot, atau tambah Bot ke lobi!\n` +
        `_Batas waktu persiapan: 2 Menit._`;
      const lobbyButtons = [
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "🤝 Gabung (Join)",
            id: `${prefix}domino join`
          })
        },
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "🎮 Mulai Game",
            id: `${prefix}domino start`
          })
        },
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "🤖 Lawan Bot (Solo)",
            id: `${prefix}domino bot`
          })
        },
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "🚪 Batal Lobi",
            id: `${prefix}domino stop`
          })
        }
      ];
      await sendCTA(sock, ctx, chatId, {
        text: lobbyBody,
        buttons: lobbyButtons,
        image: bannerImage,
        mentions: [sender],
        quoted: msg
      });
    } catch (err) {
      console.error("[DOMINO EXECUTE ERROR]:", err);
      ctx.fail(`Terjadi kesalahan: ${err.message}`);
    }
  }
};
