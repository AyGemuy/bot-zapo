import { renderHtml } from "@/render/index.js";
import { lastSent } from "@/core/scope.js";
import { render as htmlFile } from "@data/html/index.js";

const SIZE = 6;

const LETTERS = ["A", "B", "C", "D", "E", "F"];

const DIRECTIONS = [
  [-1, -1],
  [-1, 0],
  [-1, 1],
  [0, -1],
  [0, 1],
  [1, -1],
  [1, 0],
  [1, 1]
];

function renderHtmlToImage(html) {
  return renderHtml(html);
}

function buildOthelloHtml(game, statusText = "PLAYING") {
  const botName = app.config?.name || "bot-zapo";
  const board = game.board || [];
  const legalMoves = getLegalMoves(board, game.turn);
  let gridCells = "";
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      const val = board[r]?.[c];
      const isLegal = legalMoves.some(([lr, lc]) => lr === r && lc === c);
      let pieceHtml = "";
      if (val === 1) pieceHtml = `<div class="piece black-piece"></div>`;
      else if (val === 2) pieceHtml = `<div class="piece white-piece"></div>`;
      else if (isLegal)
        pieceHtml = `<div class="hint-dot"><span>${LETTERS[r]}${c + 1}</span></div>`;
      gridCells += `<div class="cell">${pieceHtml}</div>`;
    }
  }
  const p1Count = board.flat().filter(v => v === 1).length;
  const p2Count = board.flat().filter(v => v === 2).length;
  const p1Name = game.player1?.name || "Player 1";
  const p2Name = game.isBot ? `🤖 ${botName} AI` : game.player2?.name || "Player 2";
  return htmlFile("game/othello", { statusText, game, p1Name, p1Count, gridCells, p2Name, p2Count, botName });
}

function initDB(jid = null, name = "") {
  if (!app.db) app.db = {};
  if (!app.db.user) app.db.user = {};
  if (!app.db.othello) app.db.othello = {};
  if (jid && !app.db.user[jid])
    app.db.user[jid] = {
      name: name || "",
      money: 1e4,
      exp: 0
    };
}

function saveDB() {
  if (typeof db?.write === "function" && app.db) db.write(app.db);
}

function createInitialBoard() {
  const board = Array.from(
    {
      length: SIZE
    },
    () => Array(SIZE).fill(0)
  );
  board[2][2] = 2;
  board[2][3] = 1;
  board[3][2] = 1;
  board[3][3] = 2;
  return board;
}

function isValidMove(board, r, c, player) {
  if (board[r][c] !== 0) return false;
  const opponent = player === 1 ? 2 : 1;
  for (const [dr, dc] of DIRECTIONS) {
    let nr = r + dr,
      nc = c + dc,
      foundOpponent = false;
    while (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE) {
      if (board[nr][nc] === opponent) foundOpponent = true;
      else if (board[nr][nc] === player) {
        if (foundOpponent) return true;
        break;
      } else break;
      nr += dr;
      nc += dc;
    }
  }
  return false;
}

function getLegalMoves(board, player) {
  const moves = [];
  for (let r = 0; r < SIZE; r++)
    for (let c = 0; c < SIZE; c++) if (isValidMove(board, r, c, player)) moves.push([r, c]);
  return moves;
}

function executeMove(board, r, c, player) {
  const opponent = player === 1 ? 2 : 1;
  board[r][c] = player;
  for (const [dr, dc] of DIRECTIONS) {
    let nr = r + dr,
      nc = c + dc;
    const toFlip = [];
    while (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE) {
      if (board[nr][nc] === opponent) toFlip.push([nr, nc]);
      else if (board[nr][nc] === player) {
        for (const [fr, fc] of toFlip) board[fr][fc] = player;
        break;
      } else break;
      nr += dr;
      nc += dc;
    }
  }
}

function getBestOthelloAiMove(board) {
  const moves = getLegalMoves(board, 2);
  if (!moves.length) return null;
  const corners = [
    [0, 0],
    [0, SIZE - 1],
    [SIZE - 1, 0],
    [SIZE - 1, SIZE - 1]
  ];
  for (const [cr, cc] of corners)
    if (moves.some(([mr, mc]) => mr === cr && mc === cc)) return [cr, cc];
  let bestMove = moves[0],
    maxScore = -1;
  for (const [mr, mc] of moves) {
    const tempBoard = board.map(row => [...row]);
    executeMove(tempBoard, mr, mc, 2);
    const score = tempBoard.flat().filter(v => v === 2).length;
    if (score > maxScore) {
      maxScore = score;
      bestMove = [mr, mc];
    }
  }
  return bestMove;
}

async function sendNeoxrOthello(
  sock,
  ctx,
  targetJid,
  bodyText,
  footerText,
  buttons,
  quoted = null,
  mentions = [],
  imageBuffer = null,
  imageUrl = null
) {
  const botName = app.config?.name || "bot-zapo";
  const defaultBanner =
    app.config?.media?.banner1 ||
    app.config?.media?.banner2 ||
    "https://files.catbox.moe/g2e6i5.jpg";
  const mediaSource =
    imageBuffer ||
    (imageUrl
      ? {
          url: imageUrl
        }
      : defaultBanner);
  const options = {
    image: mediaSource,
    title: `✦ ${botName} • Othello Arena ✦`,
    params: {
      bottom_sheet: {
        in_thread_buttons_limit: 3,
        divider_indices: [2],
        list_title: `${botName} • Letakkan Koin`,
        button_title: "⚪ Pasang Koin"
      }
    },
    contextInfo: {
      mentionedJid: mentions.length ? mentions : [ctx?.sender].filter(Boolean),
      forwardingScore: 999,
      isForwarded: true
    },
    quoted: quoted || undefined
  };
  if (typeof ctx?.send?.cta === "function" && targetJid === ctx.id) {
    try {
      return await ctx.send.cta(bodyText, footerText, buttons, options);
    } catch (e) {
      console.error("[Othello ctx.send.cta Error]:", e.message);
    }
  }
  try {
    const nativeButtons = buttons.map(b => ({
      name: b.name || "quick_reply",
      buttonParamsJson: JSON.stringify({
        display_text: b.display_text,
        id: b.id || b.copy_code || ""
      })
    }));
    const mediaPayload = imageBuffer
      ? {
          image: imageBuffer
        }
      : imageUrl
        ? {
            image: {
              url: imageUrl
            }
          }
        : {};
    return await ctx.send.to(
      targetJid,
      {
        ...mediaPayload,
        caption: bodyText,
        footer: footerText
      },
      {
        quoted
      }
    );
  } catch {}
  if (imageBuffer || imageUrl) {
    return await ctx.send.to(
      targetJid,
      {
        image: imageBuffer || {
          url: imageUrl
        },
        caption: `${bodyText}\n\n_${footerText}_`,
        mentions
      },
      {
        quoted
      }
    );
  }
  return await ctx.send.to(
    targetJid,
    {
      text: `${bodyText}\n\n_${footerText}_`,
      mentions
    },
    {
      quoted
    }
  );
}

async function runBotMoves(sock, ctx, chatId, game, quotedMsg, accumulatedNotice = "") {
  let log = accumulatedNotice;
  let safety = 0;
  while (safety++ < 30) {
    if (game.turn !== 2 || !game.isBot) break;
    const aiMove = getBestOthelloAiMove(game.board);
    if (!aiMove) {
      log += `\n⏭️ Bot tidak punya langkah valid dan dilewati (Pass).`;
      const userMoves = getLegalMoves(game.board, 1);
      if (userMoves.length === 0) {
        return await endOthelloGameOver(sock, ctx, chatId, game, quotedMsg, log);
      }
      game.turn = 1;
      game.expireTime = Date.now() + 60 * 1e3;
      saveDB();
      break;
    }
    const [aiR, aiC] = aiMove;
    executeMove(game.board, aiR, aiC, 2);
    log += `\n🤖 Bot meletakkan koin di sektor *${LETTERS[aiR]}${aiC + 1}*.`;
    const userMoves = getLegalMoves(game.board, 1);
    if (userMoves.length > 0) {
      game.turn = 1;
      game.expireTime = Date.now() + 60 * 1e3;
      saveDB();
      break;
    }
    const aiMoves = getLegalMoves(game.board, 2);
    if (aiMoves.length === 0) {
      return await endOthelloGameOver(sock, ctx, chatId, game, quotedMsg, log);
    }
    log += `\n⏭️ Kamu tidak punya langkah valid, giliran dilewati. Bot bermain lagi.`;
  }
  saveDB();
  return await sendOthelloBoard(sock, ctx, chatId, game, log, quotedMsg);
}

async function onMakeOthelloMove(sock, ctx, chatId, r, c, senderJid, quotedMsg) {
  initDB();
  const game = app.db.othello[chatId];
  if (!game || game.status !== "PLAYING") return;
  const currentTurnPlayer = game.turn;
  if (!isValidMove(game.board, r, c, currentTurnPlayer)) {
    return ctx.warn(
      `Langkah ${LETTERS[r]}${c + 1} tidak valid! Letakkan koin pada posisi yang menjepit koin lawan (lihat petunjuk lingkaran).`
    );
  }
  executeMove(game.board, r, c, currentTurnPlayer);
  let nextPlayer = currentTurnPlayer === 1 ? 2 : 1;
  const nextMoves = getLegalMoves(game.board, nextPlayer);
  let skipNotice = "";
  if (nextMoves.length === 0) {
    const currentMovesAgain = getLegalMoves(game.board, currentTurnPlayer);
    if (currentMovesAgain.length === 0) {
      saveDB();
      return await endOthelloGameOver(
        sock,
        ctx,
        chatId,
        game,
        quotedMsg,
        `Koin diletakkan di *${LETTERS[r]}${c + 1}*.`
      );
    }
    skipNotice = `\n⚠️ Lawan tidak punya langkah valid dan dilewati (Pass).`;
    nextPlayer = currentTurnPlayer;
  }
  game.turn = nextPlayer;
  game.expireTime = Date.now() + 60 * 1e3;
  saveDB();
  const moveNotice = `Koin diletakkan di *${LETTERS[r]}${c + 1}*.${skipNotice}`;
  if (game.isBot && game.turn === 2) {
    return await runBotMoves(sock, ctx, chatId, game, quotedMsg, moveNotice);
  }
  const nextJid = game.turn === 1 ? game.player1.jid : game.player2?.jid || "UNKNOWN";
  return await sendOthelloBoard(
    sock,
    ctx,
    chatId,
    game,
    `${moveNotice}\nSekarang giliran @${nextJid.split("@")[0]}!`,
    quotedMsg
  );
}

async function endOthelloGameOver(sock, ctx, chatId, game, quotedMsg, extraLog = "") {
  if (app.db.othello[chatId]) {
    delete app.db.othello[chatId];
    saveDB();
  }
  const p1Count = game.board.flat().filter(v => v === 1).length;
  const p2Count = game.board.flat().filter(v => v === 2).length;
  let winnerObj = null,
    isDraw = false;
  if (p1Count > p2Count) winnerObj = game.player1;
  else if (p2Count > p1Count) winnerObj = game.player2;
  else isDraw = true;
  let rewardText = "";
  if (!isDraw && winnerObj?.jid && winnerObj.jid !== "BOT") {
    if (game.bet > 0) {
      initDB(winnerObj.jid, winnerObj.name);
      app.db.user[winnerObj.jid].money =
        (Number(app.db.user[winnerObj.jid].money) || 0) + game.bet * 2;
      app.db.user[winnerObj.jid].exp = (Number(app.db.user[winnerObj.jid].exp) || 0) + 100;
      rewardText = `+Rp ${(game.bet * 2).toLocaleString()} & +100 EXP`;
    } else {
      initDB(winnerObj.jid, winnerObj.name);
      app.db.user[winnerObj.jid].money = (Number(app.db.user[winnerObj.jid].money) || 0) + 5e3;
      app.db.user[winnerObj.jid].exp = (Number(app.db.user[winnerObj.jid].exp) || 0) + 60;
      rewardText = `+Rp 5.000 & +60 EXP`;
    }
  }
  saveDB();
  const statusTitle = isDraw
    ? "MATCH DRAW!"
    : `${(winnerObj?.name || "WINNER").toUpperCase()} WINS!`;
  const canvasHtml = buildOthelloHtml(game, statusTitle);
  const { buffer, url } = await renderHtmlToImage(canvasHtml);
  const gameOverText = `Hi Survivors!
${extraLog ? extraLog + "\n\n" : ""}Pertandingan Othello selesai! Tidak ada langkah tersisa di papan. 🏆

–  *F I N A L  S C O R E*

┌  ◦  *Player 1 (⚫)* : ${p1Count} Koin
│  ◦  *Player 2 (⚪)* : ${p2Count} Koin
└  ◦  *Hasil* : ${isDraw ? "SERI (DRAW)" : `Pemenang: ${winnerObj.name}`}

${rewardText ? `🎁 *Reward:* ${rewardText}\n\n` : ""}_Ketik \`.othello\` untuk memulai duel baru!_`;
  return await sendNeoxrOthello(
    sock,
    ctx,
    chatId,
    gameOverText,
    "Othello Game Over",
    [
      {
        name: "quick_reply",
        display_text: "⚪ Main Lagi",
        id: `${ctx?.prefix || "."}othello`
      }
    ],
    quotedMsg,
    !isDraw && winnerObj?.jid !== "BOT" ? [winnerObj.jid] : [],
    buffer,
    url
  );
}

async function sendOthelloBoard(sock, ctx, chatId, game, noticeText, quotedMsg) {
  const prefix = ctx?.prefix || ".";
  const botName = app.config?.name || "bot-zapo";
  const footerText = `${app.config?.footer || botName}`;
  const currentTurnJid =
    game.turn === 1 ? game.player1.jid : game.isBot ? "BOT" : game.player2?.jid || "UNKNOWN";
  const currentCoin = game.turn === 1 ? "⚫ Hitam" : "⚪ Putih";
  const legalMoves = getLegalMoves(game.board, game.turn);
  const buttons = legalMoves.slice(0, 3).map(([r, c]) => ({
    name: "quick_reply",
    display_text: `Sektor ${LETTERS[r]}${c + 1}`,
    id: `${prefix}othello ${LETTERS[r]}${c + 1}`
  }));
  const boardStatusText = `Hi Survivors!
${noticeText}

–  *O T H E L L O  S T A T U S*

┌  ◦  *Giliran Aktif* : ${currentTurnJid !== "BOT" && currentTurnJid !== "UNKNOWN" ? `@${currentTurnJid.split("@")[0]}` : "🤖 AI Bot"} (${currentCoin})
│  ◦  *Pilihan Sektor Valid* : ${legalMoves.map(([r, c]) => `${LETTERS[r]}${c + 1}`).join(", ") || "Tidak ada"}
└  ◦  *Timeout* : 60 Detik

_Ketik koordinat sektor (Contoh: *C2*, *D5*, *B4*) atau ketuk tombol di bawah!_`;
  const canvasHtml = buildOthelloHtml(game, "TURN ACTIVE");
  const { buffer, url } = await renderHtmlToImage(canvasHtml);
  const mentions = currentTurnJid !== "BOT" && currentTurnJid !== "UNKNOWN" ? [currentTurnJid] : [];
  return await sendNeoxrOthello(
    sock,
    ctx,
    chatId,
    boardStatusText,
    footerText,
    buttons,
    quotedMsg,
    mentions,
    buffer,
    url
  );
}

export default {
  name: "othello",
  aliases: ["reversi", "otelo", "pembalikkoin"],
  description:
    "Game strategi penjepit koin Othello (Reversi) 6x6 PvP antar user atau lawan AI Bot bertema Neoxr",
  category: "Game",
  limit: false,
  example: "othello bot (lawan AI) atau othello @user 10000 (tantang user)",
  async before({ msg, sock, ctx }) {
    try {
      if (msg?.key?.fromMe || ctx?.isFromMe) return;
      const senderJid = ctx?.sender || msg?.key?.participant || msg?.key?.remoteJid;
      if (!senderJid) return;
      initDB();
      const userText = (
        ctx?.text ||
        ctx?.query ||
        msg?.message?.conversation ||
        msg?.message?.extendedTextMessage?.text ||
        ""
      )
        .trim()
        .toUpperCase();
      const prefix = ctx?.prefix || ".";
      const prefixUpper = prefix.toUpperCase();
      const CMD1 = `${prefixUpper}OTHELLO`;
      const CMD2 = `${prefixUpper}REVERSI`;
      if (
        userText.startsWith(prefixUpper) &&
        !userText.startsWith(CMD1) &&
        !userText.startsWith(CMD2)
      )
        return;
      const cleanInput = userText.replace(CMD1, "").replace(CMD2, "").trim();
      const coordMatch = cleanInput.match(/^([A-F])([1-6])$/i);
      if (!coordMatch) return;
      const r = LETTERS.indexOf(coordMatch[1].toUpperCase());
      const c = parseInt(coordMatch[2]) - 1;
      const chatId = ctx.id;
      const game = app.db.othello[chatId];
      if (!game || game.status !== "PLAYING") return;
      const currentTurnJid =
        game.turn === 1 ? game.player1.jid : game.isBot ? "BOT" : game.player2?.jid || null;
      if (!currentTurnJid || senderJid !== currentTurnJid) return;
      await onMakeOthelloMove(sock, ctx, chatId, r, c, senderJid, msg);
      return true;
    } catch (err) {
      console.error("[OTHELLO BEFORE ERROR]:", err);
    }
  },
  async execute({ sock, ctx, msg }) {
    try {
      const botName = app.config?.name || "bot-zapo";
      const footerText = `${app.config?.footer || botName}`;
      const prefix = ctx.prefix || ".";
      const senderJid = ctx.sender || msg?.key?.participant || msg?.key?.remoteJid || "";
      if (!senderJid) return ctx.fail("Tidak dapat mengidentifikasi pengirim pesan.");
      const senderName = ctx.pushName || ctx.pushname || senderJid.split("@")[0];
      const chatId = ctx.id;
      const args = ctx.args || [];
      const subCommand = (args[0] || "").trim().toLowerCase();
      initDB(senderJid, senderName);
      const userData = app.db.user[senderJid];
      if (["surrender", "nyerah", "batal", "cancel"].includes(subCommand)) {
        if (!app.db.othello[chatId])
          return ctx.warn("Tidak ada papan Othello yang sedang aktif di chat ini.");
        const game = app.db.othello[chatId];
        if (game.player1.jid !== senderJid && (!game.player2 || game.player2.jid !== senderJid))
          return ctx.fail("Kamu bukan pemain di papan ini!");
        delete app.db.othello[chatId];
        saveDB();
        return await ctx.send.to(
          chatId,
          {
            text: `Hi ${senderName}!\nPertandingan Othello telah dihentikan.\n\n–  *S U R R E N D E R*\n\n_Gunakan perintah \`${prefix}othello\` untuk memulai permainan baru._`
          },
          {
            quoted: msg
          }
        );
      }
      if (["join", "terima", "accept", "gas"].includes(subCommand)) {
        if (!app.db.othello[chatId])
          return ctx.warn(
            `Tidak ada tantangan Othello aktif. Ketik \`${prefix}othello\` untuk membuka papan!`
          );
        const game = app.db.othello[chatId];
        if (game.status !== "WAITING") return ctx.warn("Pertandingan di papan ini sudah dimulai.");
        if (game.player1.jid === senderJid)
          return ctx.fail("Kamu tidak bisa bertanding melawan dirimu sendiri!");
        if (game.targetJid && game.targetJid !== senderJid)
          return ctx.reply(
            `❌ Tantangan ini ditujukan khusus untuk @${game.targetJid.split("@")[0]}!`,
            {
              mentions: [game.targetJid]
            }
          );
        if (game.bet > 0) {
          const p2Money = Number(userData.money) || 0;
          if (p2Money < game.bet)
            return ctx.fail(
              `Saldo tidak cukup untuk taruhan *Rp ${game.bet.toLocaleString()}* (Saldo: Rp ${p2Money.toLocaleString()}).`
            );
        }
        game.player2 = {
          jid: senderJid,
          name: senderName
        };
        game.status = "PLAYING";
        game.turn = 1;
        game.expireTime = Date.now() + 60 * 1e3;
        saveDB();
        await ctx.react("⚫");
        return await sendOthelloBoard(
          sock,
          ctx,
          chatId,
          game,
          `Pertandingan dimulai! @${game.player1.jid.split("@")[0]} (⚫ Hitam) melangkah pertama.`,
          msg
        );
      }
      if (app.db.othello[chatId]) {
        return ctx.warn(
          `Masih ada pertandingan Othello yang sedang aktif di chat ini!\nKetik \`${prefix}othello cancel\` untuk membatalkannya.`
        );
      }
      if (subCommand === "bot" || subCommand === "ai") {
        await ctx.react("🤖");
        app.db.othello[chatId] = {
          chatId,
          isBot: true,
          status: "PLAYING",
          board: createInitialBoard(),
          turn: 1,
          bet: 0,
          expireTime: Date.now() + 60 * 1e3,
          player1: {
            jid: senderJid,
            name: senderName
          },
          player2: {
            jid: "BOT",
            name: `${botName} AI`
          }
        };
        saveDB();
        return await sendOthelloBoard(
          sock,
          ctx,
          chatId,
          app.db.othello[chatId],
          `Mode Solo vs AI Bot aktif! Kamu memegang koin ⚫ Hitam.`,
          msg
        );
      }
      const mentioned = ctx?.mentionedJid || [];
      const targetJid = mentioned[0] || null;
      if (targetJid && targetJid === senderJid)
        return ctx.fail(
          "Kamu tidak bisa menantang diri sendiri! Main lawan AI dengan `.othello bot`"
        );
      let betAmount = 0;
      for (const arg of args) {
        const cleanNum = parseInt(arg.replaceAll(/[^0-9]/g, ""));
        if (!isNaN(cleanNum) && cleanNum > 0 && !arg.startsWith("@")) {
          betAmount = cleanNum;
          break;
        }
      }
      if (betAmount > 0) {
        const p1Money = Number(userData.money) || 0;
        if (p1Money < betAmount)
          return ctx.fail(
            `Saldo uang tidak cukup untuk taruhan *Rp ${betAmount.toLocaleString()}* (Saldo: Rp ${p1Money.toLocaleString()}).`
          );
      }
      await ctx.react("⚪");
      app.db.othello[chatId] = {
        chatId,
        isBot: false,
        status: "WAITING",
        board: createInitialBoard(),
        turn: 1,
        bet: betAmount,
        targetJid,
        expireTime: Date.now() + 60 * 1e3,
        player1: {
          jid: senderJid,
          name: senderName
        },
        player2: null
      };
      saveDB();
      setTimeout(async () => {
        initDB();
        if (app.db.othello[chatId]?.status === "WAITING") {
          delete app.db.othello[chatId];
          saveDB();
          await ctx.send.to(
            chatId,
            {
              text: `⌛ Waktu tantangan Othello habis! Tidak ada yang menerima tantangan dari @${senderJid.split("@")[0]}.`,
              mentions: [senderJid]
            },
            { quoted: lastSent() }
          );
        }
      }, 60 * 1e3);
      const buttons = [
        {
          name: "quick_reply",
          display_text: "⚔️ Terima Tantangan",
          id: `${prefix}othello join`
        },
        {
          name: "quick_reply",
          display_text: "❌ Batal",
          id: `${prefix}othello cancel`
        }
      ];
      const inviteText = `Hi Survivors!
Tantangan papan taktik Othello (Reversi) telah dibuka!

–  *C H A L L E N G E*

┌  ◦  *Penantang* : @${senderJid.split("@")[0]} (⚫ Hitam)
│  ◦  *Target* : ${targetJid ? `@${targetJid.split("@")[0]}` : "Siapa saja yang berani!"}
│  ◦  *Taruhan Meja* : Rp ${betAmount.toLocaleString()}
└  ◦  *Timeout* : 60 Detik

_Klik tombol di bawah atau ketik \`${prefix}othello join\` untuk bertanding!_`;
      const canvasHtml = buildOthelloHtml(app.db.othello[chatId], "WAITING OPPONENT");
      const { buffer, url } = await renderHtmlToImage(canvasHtml);
      const mentions = targetJid ? [senderJid, targetJid] : [senderJid];
      await sendNeoxrOthello(
        sock,
        ctx,
        chatId,
        inviteText,
        footerText,
        buttons,
        msg,
        mentions,
        buffer,
        url
      );
    } catch (e) {
      console.error("[OTHELLO ERROR]:", e);
      await ctx.react("❌");
      ctx.fail(`Terjadi kesalahan: ${e.message}`);
    }
  }
};
