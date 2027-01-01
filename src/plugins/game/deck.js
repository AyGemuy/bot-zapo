import axios from "axios";

import { saveDB } from "@/helper/utils/util.js";
import { renderHtml } from "@/render/index.js";
import { render as htmlFile } from "@data/html/index.js";

const API_URL = `${app.config?.api?.wudysoft}/api/game/deck`;
const SUIT_SYMBOLS = {
  SPADES: {
    symbol: "♠",
    color: "black"
  },
  HEARTS: {
    symbol: "♥",
    color: "red"
  },
  DIAMONDS: {
    symbol: "♦",
    color: "red"
  },
  CLUBS: {
    symbol: "♣",
    color: "black"
  }
};

function initDB(jid = null, name = "") {
  if (!app.db) app.db = {};
  if (!app.db.user) app.db.user = {};
  if (!app.db.deck) app.db.deck = {};
  if (jid && !jid.includes("BOT") && !app.db.user[jid]) {
    app.db.user[jid] = {
      name: name || "",
      money: 1e4,
      exp: 0
    };
  }
}

function clearSession(sessionKey) {
  if (app.db?.deck?.[sessionKey]) {
    delete app.db.deck[sessionKey];
    saveDB();
  }
}

function rewardPlayer(jid, name = "", prizeMoney = 1e4, prizeExp = 300) {
  if (!jid || jid.includes("BOT")) return;
  initDB(jid, name);
  app.db.user[jid].money = (Number(app.db.user[jid].money) || 0) + prizeMoney;
  app.db.user[jid].exp = (Number(app.db.user[jid].exp) || 0) + prizeExp;
  saveDB();
}
async function requestDeck(payload) {
  try {
    const res = await axios.post(API_URL, payload, {
      headers: {
        "Content-Type": "application/json"
      },
      timeout: 3e4,
      validateStatus(status) {
        return status < 500;
      }
    });
    return res.data;
  } catch (err) {
    return {
      error: err.message || "Network Error"
    };
  }
}

function cleanOldSess() {
  if (!app.db?.deck) return;
  const now = Date.now();
  let changed = false;
  for (const [key, session] of Object.entries(app.db.deck)) {
    const isExpired = session?.expireTime && now > session.expireTime;
    if (isExpired) {
      requestDeck({
        action: "delete",
        gameId: session.gameId
      }).catch(() => {});
      delete app.db.deck[key];
      changed = true;
    }
  }
  if (changed) saveDB();
}
async function sendCTA(
  sock,
  ctx,
  targetId,
  { text, footer, buttons = [], image = null, quoted = null, mentions = [] }
) {
  const botName = app.config?.name || "bot-zapo";
  const finalFooter = footer || `${botName} • Blackjack 21 Casino`;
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
        list_title: `${botName} • Blackjack 21`,
        button_title: "Menu Aksi"
      }
    },
    contextInfo: {
      forwardingScore: 999,
      isForwarded: true,
      mentionedJid: mentions || []
    },
    quoted: quoted || undefined
  };
  return await ctx.send.cta(text, finalFooter, formattedButtons, options);
}
function renderHtmlToImage(html) {
  return renderHtml(html);
}

function parseCard(apiCard) {
  if (!apiCard)
    return {
      val: "?",
      suit: "♠",
      color: "black",
      isHidden: true
    };
  const rawSuit = String(apiCard.suit || "").toUpperCase();
  const suitInfo = SUIT_SYMBOLS[rawSuit] || {
    symbol: "♠",
    color: "black"
  };
  const val = apiCard.value || "?";
  return {
    val,
    suit: suitInfo.symbol,
    color: suitInfo.color,
    isHidden: false
  };
}

function renderCardHTML(cardData, isHidden = false) {
  if (isHidden) {
    return `
      <div class="playing-card face-down">
        <div class="card-back-pattern"></div>
      </div>
    `;
  }
  return `
    <div class="playing-card ${cardData.color}">
      <div class="corner top-left">
        <span class="c-val">${cardData.val}</span>
        <span class="c-suit">${cardData.suit}</span>
      </div>
      <div class="center-suit">${cardData.suit}</div>
      <div class="corner bottom-right">
        <span class="c-val">${cardData.val}</span>
        <span class="c-suit">${cardData.suit}</span>
      </div>
    </div>
  `;
}

function genBjTableHTML(session, gameData) {
  const isPlaying = gameData.status === "active" || session.state === "PLAYING";
  const rawName = session.playerName || session.playerJid.split("@")[0];
  const cleanName = rawName.length > 12 ? rawName.slice(0, 10) + ".." : rawName;
  let dealerCardsHTML = "";
  if (isPlaying) {
    const visible = parseCard(gameData.dealerVisibleCard);
    dealerCardsHTML += renderCardHTML(visible, false);
    dealerCardsHTML += renderCardHTML({}, true);
  } else {
    const dealerCards = gameData.dealerHand || [gameData.dealerVisibleCard];
    dealerCards.forEach(c => {
      dealerCardsHTML += renderCardHTML(parseCard(c), false);
    });
  }
  let playerCardsHTML = "";
  (gameData.playerHand || []).forEach(c => {
    playerCardsHTML += renderCardHTML(parseCard(c), false);
  });
  const dealerScoreText = isPlaying
    ? `${gameData.dealerVisibleCardValue || "?"} + ?`
    : `${gameData.dealerScore || "?"}`;
  return htmlFile("game/deck", { dealerScoreText, dealerCardsHTML, playerCardsHTML, cleanName, gameData });
}
async function tellBjTable(sock, ctx, chatId, session, gameData, extraNote = "", prefix = ".") {
  const { buffer: imgBuffer } = await renderHtmlToImage(genBjTableHTML(session, gameData));
  const isGameOver = gameData.status !== "active" && session.state !== "PLAYING";
  const buttons = [];
  if (!isGameOver) {
    buttons.push(
      {
        name: "quick_reply",
        buttonParamsJson: JSON.stringify({
          display_text: "🃏 Tambah Kartu (Hit)",
          id: `${prefix}deck hit`
        })
      },
      {
        name: "quick_reply",
        buttonParamsJson: JSON.stringify({
          display_text: "🛑 Tahan (Stand)",
          id: `${prefix}deck stand`
        })
      },
      {
        name: "quick_reply",
        buttonParamsJson: JSON.stringify({
          display_text: "🚪 Nyerah (Surrender)",
          id: `${prefix}deck stop`
        })
      }
    );
  } else {
    buttons.push({
      name: "quick_reply",
      buttonParamsJson: JSON.stringify({
        display_text: "🔄 Main Lagi",
        id: `${prefix}deck`
      })
    });
  }
  let text = `♠️ *MEJA BLACKJACK 21 CASINO* ♥️\n\n`;
  if (extraNote) text += `📢 ${extraNote}\n\n`;
  text += `• 👤 *Pemain:* @${session.playerJid.split("@")[0]}\n`;
  text += `• 📊 *Skor Kamu:* *${gameData.playerScore || 0}* / 21\n`;
  text += `• 💰 *Taruhan:* Rp ${session.bet.toLocaleString("id-ID")}\n\n`;
  text += isGameOver
    ? `_Permainan selesai. Klik tombol di bawah untuk membuka putaran baru!_`
    : `_Klik tombol **Hit** untuk menambah kartu atau **Stand** untuk mengunci skor!_`;
  await sendCTA(sock, ctx, chatId, {
    text,
    buttons,
    image: imgBuffer,
    mentions: [session.playerJid]
  });
}
async function onBjAction(sock, ctx, msg, sender, rawText) {
  initDB(sender, ctx?.pushName || "");
  cleanOldSess();
  const parts = rawText.split(/\s+/);
  const action = (parts[1] || "").toLowerCase();
  const chatId = ctx?.id || msg?.key?.remoteJid;
  let sessionKey = null;
  for (const [key, sess] of Object.entries(app.db.deck)) {
    if (sess.playerJid === sender) {
      sessionKey = key;
      break;
    }
  }
  if (!sessionKey || !app.db.deck[sessionKey]) {
    return ctx?.reply ? ctx.fail("Tidak ada sesi Blackjack aktif. Mulai dengan `.deck`") : null;
  }
  const session = app.db.deck[sessionKey];
  const targetChatId = session.chatId;
  const prefix = ctx?.prefix || ".";
  if (action === "stop" || action === "nyerah" || action === "batal") {
    clearSession(sessionKey);
    await requestDeck({
      action: "delete",
      gameId: session.gameId
    });
    const restartButtons = [
      {
        name: "quick_reply",
        buttonParamsJson: JSON.stringify({
          display_text: "♠️ Main Lagi",
          id: `${prefix}deck`
        })
      }
    ];
    return await sendCTA(sock, ctx, targetChatId, {
      text: `🏳️ Permainan Blackjack dibatalkan atas permintaan @${sender.split("@")[0]}. Taruhan hangus!`,
      buttons: restartButtons,
      mentions: [sender]
    });
  }
  if (session.state !== "PLAYING") return;
  if (action === "hit" || action === "tarik" || action === "tambah") {
    const data = await requestDeck({
      action: "hit",
      gameId: session.gameId
    });
    if (data.error) {
      clearSession(sessionKey);
      return ctx.warn(`Terjadi kesalahan API: ${data.error}`);
    }
    session.lastData = data;
    session.expireTime = Date.now() + 18e4;
    if (data.status === "player_bust") {
      session.state = "DEALER_WIN";
      clearSession(sessionKey);
      const note = `💥 *PLAYER BUST!* Kartu kamu melebihi 21 (*${data.playerScore}*). Dealer Menang!`;
      return await tellBjTable(sock, ctx, targetChatId, session, data, note, prefix);
    }
    saveDB();
    const note = `@${sender.split("@")[0]} melakukan *HIT* ➔ Skor saat ini: *${data.playerScore}*`;
    return await tellBjTable(sock, ctx, targetChatId, session, data, note, prefix);
  }
  if (action === "stand" || action === "tahan" || action === "pas") {
    const data = await requestDeck({
      action: "stand",
      gameId: session.gameId
    });
    clearSession(sessionKey);
    if (data.error) {
      return ctx.warn(`Terjadi kesalahan API: ${data.error}`);
    }
    session.state = data.status || "GAME_OVER";
    let note = "";
    let winMultiplier = 0;
    if (data.status === "player_win" || data.status === "dealer_bust") {
      winMultiplier = 2;
      note = `🏆 *KAMU MENANG!* ${data.message || `Skor ${data.playerScore} mengalahkan Dealer (${data.dealerScore})`}`;
    } else if (data.status === "dealer_win") {
      note = `💀 *DEALER MENANG!* ${data.message || `Skor Dealer (${data.dealerScore}) mengalahkan kamu (${data.playerScore})`}`;
    } else {
      winMultiplier = 1;
      note = `🤝 *PUSH (SERI)!* Skor sama kuat (${data.playerScore} vs ${data.dealerScore}). Modal kembali.`;
    }
    if (winMultiplier > 0) {
      const prize = Math.floor(session.bet * winMultiplier);
      const expReward = winMultiplier === 2 ? 300 : 50;
      rewardPlayer(sender, session.playerName, prize, expReward);
      note += `\n🎁 *Hadiah:* +Rp ${prize.toLocaleString("id-ID")} Money & +${expReward} EXP!`;
    }
    return await tellBjTable(sock, ctx, targetChatId, session, data, note, prefix);
  }
}
export default {
  name: "deck",
  aliases: ["blackjack", "bj21", "kartu21", "mainkartu"],
  description: "Game Blackjack 21 Casino Visual Meja HTML Anti-Crop Full CTA (API Sync)",
  category: "Game",
  limit: true,
  example: ".deck | .deck hit | .deck stand",
  async before({ msg, sock, ctx }) {
    try {
      const isFromMe = Boolean(msg?.key?.fromMe || ctx?.isFromMe);
      if (isFromMe) return;
      cleanOldSess();
      const sender = ctx?.sender || msg?.key?.participant || msg?.key?.remoteJid;
      const text = (
        ctx?.text ||
        ctx?.query ||
        msg?.message?.conversation ||
        msg?.message?.extendedTextMessage?.text ||
        ""
      ).trim();
      if (/^[.#/!]?(deck|blackjack|bj21)\s+(hit|stand|tarik|tahan|pas|stop|nyerah)/i.test(text)) {
        return await onBjAction(sock, ctx, msg, sender, text);
      }
    } catch (e) {
      console.error("[BLACKJACK BEFORE ERROR]:", e);
    }
  },
  async execute({ sock, ctx, msg }) {
    try {
      const chatId = ctx.id;
      const sender = ctx.sender;
      const senderName = ctx.pushName || "Pemain";
      const rawText = (ctx.query || "").trim();
      const prefix = ctx.prefix || ".";
      initDB(sender, senderName);
      cleanOldSess();
      if (/^(hit|stand|tarik|tahan|pas|stop|nyerah)/i.test(rawText)) {
        return await onBjAction(sock, ctx, msg, sender, `${prefix}deck ${rawText}`);
      }
      const sessionKey = `${chatId}_${sender}`;
      if (app.db.deck[sessionKey]) {
        return await tellBjTable(
          sock,
          ctx,
          chatId,
          app.db.deck[sessionKey],
          app.db.deck[sessionKey].lastData,
          "⚠️ Selesaikan terlebih dahulu meja aktif kamu!",
          prefix
        );
      }
      await ctx.react("⏳");
      const data = await requestDeck({
        action: "create"
      });
      if (!data?.gameId) {
        await ctx.react("❌");
        return ctx.fail("Gagal membuat meja kartu dari server. Silakan coba lagi.");
      }
      const newSession = {
        sessionId: Date.now(),
        gameId: data.gameId,
        chatId,
        playerJid: sender,
        playerName: senderName,
        lastData: data,
        bet: 5e3,
        state: "PLAYING",
        expireTime: Date.now() + 18e4
      };
      if (data.playerScore === 21) {
        const standData = await requestDeck({
          action: "stand",
          gameId: data.gameId
        });
        newSession.state = "PLAYER_WIN";
        const prize = Math.floor(newSession.bet * 2.5);
        rewardPlayer(sender, senderName, prize, 450);
        await ctx.react("🎉");
        return await tellBjTable(
          sock,
          ctx,
          chatId,
          newSession,
          standData,
          `🔥 *NATURAL BLACKJACK (SKOR 21)!* 🔥\n🎁 Payout 3:2 (+Rp ${prize.toLocaleString("id-ID")} & +450 EXP)!`,
          prefix
        );
      }
      app.db.deck[sessionKey] = newSession;
      saveDB();
      await ctx.react("🃏");
      await tellBjTable(
        sock,
        ctx,
        chatId,
        newSession,
        data,
        "🎲 Kartu dibagikan! Ambil keputusanmu via tombol di bawah.",
        prefix
      );
    } catch (err) {
      console.error("[BLACKJACK EXECUTE ERROR]:", err);
      ctx.fail(`Terjadi kesalahan: ${err.message}`);
    }
  }
};
