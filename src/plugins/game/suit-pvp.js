import { saveDB } from "@/helper/utils/util.js";
import { lastSent } from "@/core/scope.js";
import { renderHtml } from "@/render/index.js";
import { render as htmlFile } from "@data/html/index.js";

const SUIT_CHOICES = {
  batu: {
    name: "✊ Batu",
    icon: "✊",
    beats: "gunting"
  },
  gunting: {
    name: "✌️ Gunting",
    icon: "✌️",
    beats: "kertas"
  },
  kertas: {
    name: "🖐️ Kertas",
    icon: "🖐️",
    beats: "batu"
  }
};

function getRandomChoice() {
  const choices = ["batu", "gunting", "kertas"];
  return choices[Math.floor(Math.random() * choices.length)];
}

function escapeHtml(str = "") {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function renderHtmlToImage(html) {
  return renderHtml(html);
}

function buildSuitCanvasHtml(game, statusText = "VS MATCH", p1Choice = null, p2Choice = null) {
  const botName = escapeHtml(app.config?.name || "bot-zapo");
  const p1Name = escapeHtml(game?.player1?.name || "Player 1");
  const p2Name = escapeHtml(
    game?.player2?.name || (game?.status === "WAITING" ? "Waiting..." : "Player 2")
  );
  const p1Icon = p1Choice
    ? SUIT_CHOICES[p1Choice]?.icon || "❓"
    : game?.player1?.choice
      ? "🔒"
      : "❓";
  const p2Icon = p2Choice
    ? SUIT_CHOICES[p2Choice]?.icon || "❓"
    : game?.player2?.choice
      ? "🔒"
      : "❓";
  const isP1Win = statusText.includes("PLAYER 1 WINS");
  const isP2Win = statusText.includes("PLAYER 2 WINS");
  const isDraw = statusText.includes("DRAW");
  const p1CardClass = isP1Win ? "winner" : isP2Win ? "loser" : "";
  const p2CardClass = isP2Win ? "winner" : isP1Win ? "loser" : "";
  const p1Tag = isP1Win
    ? '<span class="status-tag win">WINNER</span>'
    : isP2Win
      ? '<span class="status-tag lose">DEFEAT</span>'
      : game?.player1?.choice
        ? '<span class="status-tag ready">READY</span>'
        : '<span class="status-tag">CHOOSING...</span>';
  const p2Tag = isP2Win
    ? '<span class="status-tag win">WINNER</span>'
    : isP1Win
      ? '<span class="status-tag lose">DEFEAT</span>'
      : game?.player2?.choice
        ? '<span class="status-tag ready">READY</span>'
        : '<span class="status-tag">CHOOSING...</span>';
  const badgeClass = isP1Win || isP2Win ? "win" : isDraw ? "draw" : "";
  const betText = (game?.bet || 500).toLocaleString("id-ID");
  return htmlFile("game/suit-pvp", { badgeClass, statusText, p1CardClass, p1Name, p1Icon, p1Tag, p2CardClass, p2Name, p2Icon, p2Tag, betText, botName });
}

function initDB(jid = null, name = "") {
  if (!app.db) app.db = {};
  if (!app.db.user) app.db.user = {};
  if (!app.db.suit) app.db.suit = {};
  if (jid && !app.db.user[jid]) {
    app.db.user[jid] = {
      name: name || "",
      money: 1e4,
      exp: 0
    };
  }
}

async function handlePlayerChoice(sock, ctx, senderJid, choice) {
  initDB();
  const activeEntry = Object.entries(app.db.suit || {}).find(
    ([_, g]) =>
      g.status === "PLAYING" && (g.player1?.jid === senderJid || g.player2?.jid === senderJid)
  );
  if (!activeEntry) {
    return ctx.warn("Tidak ada sesi suit yang sedang menunggumu.");
  }
  const [groupId, activeGame] = activeEntry;
  if (Date.now() > activeGame.expireTime) {
    delete app.db.suit[groupId];
    saveDB();
    return ctx.reply("⏰ Waktu memilih suit telah habis.");
  }
  const isPlayer1 = activeGame.player1.jid === senderJid;
  const currentPlayer = isPlayer1 ? activeGame.player1 : activeGame.player2;
  if (currentPlayer.choice) {
    return ctx.warn("Kamu sudah menentukan pilihan! Harap tunggu lawanmu memilih.");
  }
  currentPlayer.choice = choice;
  saveDB();
  if (typeof ctx?.react === "function") await ctx.react("✅");
  const successText = `Hi ${currentPlayer.name}!
Pilihan jagoanmu berhasil disimpan secara rahasia.

–  *C H O I C E  L O C K E D*

┌  ◦  *Pilihanmu* : ${SUIT_CHOICES[choice].name}
└  ◦  *Status* : Dirahasiakan dari Lawan

_Hasil pertandingan akan diumumkan di grup!_`;
  await ctx.reply(successText);
  await updateGroupStatus(sock, ctx, groupId);
  return true;
}

async function sendNeoxrSuit(
  sock,
  ctx,
  targetJid,
  bodyText,
  footerText,
  buttons = [],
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
    title: `✦ ${botName} • Suit Arena ✦`,
    params: {
      bottom_sheet: {
        in_thread_buttons_limit: 3,
        divider_indices: [2],
        list_title: `${botName} • Pilihan Suit`,
        button_title: "🎮 Menu Interaksi"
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
      console.error("[Suit ctx.send.cta Error]:", e.message);
    }
  }
  const imagePayload = imageBuffer
    ? {
        image: imageBuffer
      }
    : imageUrl
      ? {
          image: {
            url: imageUrl
          }
        }
      : null;
  if (buttons && buttons.length > 0) {
    try {
      const nativeButtons = buttons.map(b => ({
        name: b.name || "quick_reply",
        buttonParamsJson: JSON.stringify({
          display_text: b.display_text,
          id: b.id || b.copy_code || ""
        })
      }));
      return await ctx.send.to(
        targetJid,
        {
          ...(imagePayload || {
            image:
              typeof defaultBanner === "string"
                ? {
                    url: defaultBanner
                  }
                : defaultBanner
          }),
          caption: bodyText,
          footer: footerText
        },
        {
          quoted: quoted || undefined
        }
      );
    } catch {}
  }
  if (imagePayload) {
    return await ctx.send.to(
      targetJid,
      {
        ...imagePayload,
        caption: `${bodyText}\n\n_${footerText}_`,
        mentions
      },
      {
        quoted: quoted || undefined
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
      quoted: quoted || undefined
    }
  );
}

async function finishBotMatch(sock, ctx, groupId, game) {
  const botName = app.config?.name || "bot-zapo";
  const footerText = `${app.config?.footer || botName}`;
  const prefix = ctx?.prefix || ".";
  const p1 = game.player1;
  const p2 = game.player2;
  const bet = game.bet || 500;
  initDB(p1.jid, p1.name);
  const u1 = app.db.user[p1.jid];
  let resultStatus = "";
  let rewardText = "";
  let winnerText = "";
  if (p1.choice === p2.choice) {
    resultStatus = "MATCH DRAW";
    winnerText = "Keduanya mengeluarkan jagoan yang sama!";
    if (u1) u1.exp = (Number(u1.exp) || 0) + 15;
    rewardText = "Mendapatkan +15 EXP (Taruhan kembali).";
  } else if (SUIT_CHOICES[p1.choice].beats === p2.choice) {
    resultStatus = "PLAYER 1 WINS";
    winnerText = `@${p1.jid.split("@")[0]} berhasil mengalahkan ${p2.name}!`;
    if (u1) {
      u1.money = (Number(u1.money) || 0) + bet;
      u1.exp = (Number(u1.exp) || 0) + 50;
    }
    rewardText = `+Rp ${bet.toLocaleString()} & +50 EXP`;
  } else {
    resultStatus = "PLAYER 2 WINS";
    winnerText = `${p2.name} berhasil mengalahkan @${p1.jid.split("@")[0]}!`;
    if (u1) {
      u1.money = Math.max(0, (Number(u1.money) || 0) - bet);
    }
    rewardText = `-Rp ${bet.toLocaleString()}`;
  }
  saveDB();
  const canvasHtml = buildSuitCanvasHtml(game, resultStatus, p1.choice, p2.choice);
  const { buffer, url } = await renderHtmlToImage(canvasHtml);
  const finalAnnouncement = `Hi Survivors!
Pertandingan Suit melawan Bot telah selesai!

–  *M A T C H  R E S U L T*

┌  ◦  *Player* : @${p1.jid.split("@")[0]} (${SUIT_CHOICES[p1.choice].name})
│  ◦  *Bot* : ${p2.name} (${SUIT_CHOICES[p2.choice].name})
└  ◦  *Status* : ${resultStatus}

–  *O U T C O M E*

${winnerText}
🎁 *Hasil:* ${rewardText}

_Ketik \`${prefix}suit bot\` untuk bermain lagi!_`;
  await sendNeoxrSuit(
    sock,
    ctx,
    groupId,
    finalAnnouncement,
    footerText,
    [
      {
        name: "quick_reply",
        display_text: "🎮 Main Lagi",
        id: `${prefix}suit bot`
      }
    ],
    null,
    [p1.jid],
    buffer,
    url
  );
}

async function updateGroupStatus(sock, ctx, groupId) {
  initDB();
  const game = app.db.suit[groupId];
  if (!game) return;
  const botName = app.config?.name || "bot-zapo";
  const footerText = `${app.config?.footer || botName}`;
  const prefix = ctx?.prefix || ".";
  const p1 = game.player1;
  const p2 = game.player2;
  if (game.isBot) {
    if (!p1.choice) return;
    delete app.db.suit[groupId];
    saveDB();
    return await finishBotMatch(sock, ctx, groupId, game);
  }
  const p1Status = p1.choice ? "Sudah Memilih ✅" : "Menunggu Memilih ⏳";
  const p2Status = p2.choice ? "Sudah Memilih ✅" : "Menunggu Memilih ⏳";
  if (!p1.choice || !p2.choice) {
    const progressText = `Hi Survivors!
Berikut pembaruan status pemilihan jagoan suit.

–  *S T A T U S  C H O I C E*

┌  ◦  @${p1.jid.split("@")[0]} : ${p1Status}
└  ◦  @${p2.jid.split("@")[0]} : ${p2Status}

_Pemain yang belum memilih silakan buka Private Chat dengan bot!_`;
    const canvasHtml = buildSuitCanvasHtml(game, "VS MATCH IN PROGRESS");
    const { buffer, url } = await renderHtmlToImage(canvasHtml);
    return await sendNeoxrSuit(
      sock,
      ctx,
      groupId,
      progressText,
      footerText,
      [
        {
          name: "quick_reply",
          display_text: "❌ Batalkan",
          id: `${prefix}suit tolak`
        }
      ],
      null,
      [p1.jid, p2.jid],
      buffer,
      url
    );
  }
  delete app.db.suit[groupId];
  saveDB();
  const c1 = p1.choice;
  const c2 = p2.choice;
  const bet = game.bet || 500;
  initDB(p1.jid, p1.name);
  initDB(p2.jid, p2.name);
  const u1 = app.db.user[p1.jid];
  const u2 = app.db.user[p2.jid];
  let resultStatus = "";
  let rewardText = "";
  let winnerText = "";
  if (c1 === c2) {
    resultStatus = "MATCH DRAW";
    winnerText = "Keduanya mengeluarkan jagoan yang sama!";
    if (u1 && u2) {
      u1.exp = (Number(u1.exp) || 0) + 15;
      u2.exp = (Number(u2.exp) || 0) + 15;
    }
    rewardText = "Masing-masing pemain mendapatkan +15 EXP (Taruhan kembali).";
  } else if (SUIT_CHOICES[c1].beats === c2) {
    resultStatus = "PLAYER 1 WINS";
    winnerText = `@${p1.jid.split("@")[0]} berhasil mengalahkan @${p2.jid.split("@")[0]}!`;
    if (u1 && u2) {
      u1.money = (Number(u1.money) || 0) + bet;
      u2.money = Math.max(0, (Number(u2.money) || 0) - bet);
      u1.exp = (Number(u1.exp) || 0) + 50;
    }
    rewardText = `+Rp ${bet.toLocaleString()} & +50 EXP`;
  } else {
    resultStatus = "PLAYER 2 WINS";
    winnerText = `@${p2.jid.split("@")[0]} berhasil mengalahkan @${p1.jid.split("@")[0]}!`;
    if (u1 && u2) {
      u2.money = (Number(u2.money) || 0) + bet;
      u1.money = Math.max(0, (Number(u1.money) || 0) - bet);
      u2.exp = (Number(u2.exp) || 0) + 50;
    }
    rewardText = `+Rp ${bet.toLocaleString()} & +50 EXP`;
  }
  saveDB();
  const canvasHtml = buildSuitCanvasHtml(game, resultStatus, c1, c2);
  const { buffer, url } = await renderHtmlToImage(canvasHtml);
  const finalAnnouncement = `Hi Survivors!
Pertandingan Suit PvP telah selesai!

–  *M A T C H  R E S U L T*

┌  ◦  *Player 1* : @${p1.jid.split("@")[0]} (${SUIT_CHOICES[c1].name})
│  ◦  *Player 2* : @${p2.jid.split("@")[0]} (${SUIT_CHOICES[c2].name})
└  ◦  *Status* : ${resultStatus}

–  *O U T C O M E*

${winnerText}
🎁 *Reward:* ${rewardText}

_Ketik \`${prefix}suit\` untuk bermain kembali!_`;
  await sendNeoxrSuit(
    sock,
    ctx,
    groupId,
    finalAnnouncement,
    footerText,
    [
      {
        name: "quick_reply",
        display_text: "🎮 Main Lagi",
        id: `${prefix}suit`
      }
    ],
    null,
    [p1.jid, p2.jid],
    buffer,
    url
  );
}

export default {
  name: "suit",
  aliases: ["suitpvp", "rps", "jankenpon"],
  description:
    "Bermain Suit (Batu Gunting Kertas) melawan Bot atau Member dengan default taruhan Rp 500",
  category: "Game",
  group: true,
  limit: false,
  async before({ msg, sock, ctx }) {
    try {
      const isFromMe = Boolean(msg?.key?.fromMe || ctx?.isFromMe);
      if (isFromMe) return;
      const isGroup = Boolean(
        ctx?.isGroup || ctx?.id?.endsWith("@g.us") || msg?.key?.remoteJid?.endsWith("@g.us")
      );
      if (isGroup) return;
      const rawText = (
        ctx?.text ||
        ctx?.query ||
        msg?.message?.conversation ||
        msg?.message?.extendedTextMessage?.text ||
        ""
      )
        .trim()
        .toLowerCase();
      if (!rawText) return;
      const prefix = ctx?.prefix || ".";
      if (rawText.startsWith(prefix) || /^(?:\.|\/|#|!)?suit\b/i.test(rawText)) {
        return;
      }
      let choice = null;
      if (rawText.includes("batu")) choice = "batu";
      else if (rawText.includes("gunting")) choice = "gunting";
      else if (rawText.includes("kertas")) choice = "kertas";
      if (!choice) return;
      const senderJid = ctx?.sender || msg?.key?.participant || msg?.key?.remoteJid;
      if (!senderJid) return;
      initDB();
      const hasActiveGame = Object.values(app.db.suit || {}).some(
        g =>
          g.status === "PLAYING" &&
          (g.player1?.jid === senderJid || g.player2?.jid === senderJid) &&
          !(g.player1?.jid === senderJid ? g.player1 : g.player2)?.choice
      );
      if (!hasActiveGame) return;
      await handlePlayerChoice(sock, ctx, senderJid, choice);
      return true;
    } catch (err) {
      console.error("[SUIT BEFORE ERROR]:", err);
    }
  },
  async execute({ sock, ctx, msg }) {
    try {
      const isGroup = Boolean(ctx?.isGroup || ctx?.id?.endsWith("@g.us"));
      const botName = app.config?.name || "bot-zapo";
      const footerText = `${app.config?.footer || botName}`;
      const prefix = ctx?.prefix || ".";
      const senderJid = ctx?.sender || msg?.key?.participant;
      const senderName = ctx?.pushName || ctx?.pushname || "Pemain";
      const args = ctx?.args || [];
      const subCommand = (args[0] || "").trim().toLowerCase();
      const rawBotJid = sock?.user?.id || sock?.user?.jid || "";
      const botJid = rawBotJid.includes(":")
        ? `${rawBotJid.split(":")[0]}@s.whatsapp.net`
        : rawBotJid;
      initDB(senderJid, senderName);
      if (!isGroup) {
        if (subCommand === "pilih") {
          let choiceArg = (args[1] || "").toLowerCase();
          if (!choiceArg) {
            const fullText = (ctx?.text || "").toLowerCase();
            if (fullText.includes("batu")) choiceArg = "batu";
            else if (fullText.includes("gunting")) choiceArg = "gunting";
            else if (fullText.includes("kertas")) choiceArg = "kertas";
          }
          if (!SUIT_CHOICES[choiceArg]) {
            return ctx.warn("Pilihan suit tidak valid. Pilih batu, gunting, atau kertas.");
          }
          return await handlePlayerChoice(sock, ctx, senderJid, choiceArg);
        }
        return ctx.msg("group");
      }
      const groupId = ctx.id;
      const userData = app.db.user[senderJid];
      if (["join", "terima", "accept", "gas"].includes(subCommand)) {
        if (!app.db.suit[groupId]) {
          return ctx.warn(
            `Tidak ada tantangan suit yang aktif di grup ini.\nKetik \`${prefix}suit\` untuk membuat tantangan baru.`
          );
        }
        const game = app.db.suit[groupId];
        if (game.status !== "WAITING") {
          return ctx.warn("Game suit di grup ini sudah berjalan.");
        }
        if (game.player1.jid === senderJid) {
          return ctx.fail("Kamu tidak bisa bertanding melawan dirimu sendiri!");
        }
        if (game.targetJid && game.targetJid !== senderJid) {
          return ctx.reply(
            `❌ Tantangan ini khusus ditujukan untuk @${game.targetJid.split("@")[0]}!`,
            {
              mentions: [game.targetJid]
            }
          );
        }
        if (game.bet > 0) {
          const p2Money = Number(userData.money) || 0;
          if (p2Money < game.bet) {
            return ctx.fail(
              `Saldo tidak mencukupi untuk taruhan sebesar *Rp ${game.bet.toLocaleString()}* (Saldo: Rp ${p2Money.toLocaleString()}).`
            );
          }
        }
        game.player2 = {
          jid: senderJid,
          name: senderName,
          choice: null
        };
        game.status = "PLAYING";
        game.expireTime = Date.now() + 90 * 1e3;
        saveDB();
        setTimeout(async () => {
          initDB();
          if (
            app.db.suit[groupId]?.status === "PLAYING" &&
            Date.now() >= app.db.suit[groupId].expireTime
          ) {
            const current = app.db.suit[groupId];
            delete app.db.suit[groupId];
            saveDB();
            await ctx.send.to(
              groupId,
              {
                text: `⌛ Waktu memilih habis! Duel suit antara @${current.player1.jid.split("@")[0]} dan @${current.player2.jid.split("@")[0]} dibatalkan.`,
                mentions: [current.player1.jid, current.player2.jid]
              },
              { quoted: lastSent() }
            );
          }
        }, 90 * 1e3);
        const pcButtons = [
          {
            name: "quick_reply",
            display_text: "✊ Batu",
            id: `${prefix}suit pilih batu`
          },
          {
            name: "quick_reply",
            display_text: "✌️ Gunting",
            id: `${prefix}suit pilih gunting`
          },
          {
            name: "quick_reply",
            display_text: "🖐️ Kertas",
            id: `${prefix}suit pilih kertas`
          }
        ];
        const pcText = `Hi Fighter!\nTantangan Suit di grup telah dimulai!\n\nTaruhan: *Rp ${game.bet.toLocaleString()}*\nSilakan tentukan pilihan jagoanmu:`;
        await sendNeoxrSuit(sock, ctx, game.player1.jid, pcText, footerText, pcButtons);
        await sendNeoxrSuit(sock, ctx, game.player2.jid, pcText, footerText, pcButtons);
        const groupStartText = `Hi Survivors!
Tantangan diterima! Pertandingan Suit PvP resmi dimulai.

–  *M A T C H  S T A R T E D*

┌  ◦  *Pemain 1* : @${game.player1.jid.split("@")[0]} [Menunggu Memilih ⏳]
│  ◦  *Pemain 2* : @${game.player2.jid.split("@")[0]} [Menunggu Memilih ⏳]
└  ◦  *Taruhan Meja* : Rp ${game.bet.toLocaleString()}

_Buka Private Chat (PC) bot sekarang untuk memilih jagoanmu!_`;
        const canvasHtml = buildSuitCanvasHtml(game, "VS MATCH IN PROGRESS");
        const { buffer, url } = await renderHtmlToImage(canvasHtml);
        return await sendNeoxrSuit(
          sock,
          ctx,
          groupId,
          groupStartText,
          footerText,
          [
            {
              name: "quick_reply",
              display_text: "❌ Batalkan",
              id: `${prefix}suit tolak`
            }
          ],
          msg,
          [game.player1.jid, game.player2.jid],
          buffer,
          url
        );
      }
      if (["tolak", "cancel", "batal"].includes(subCommand)) {
        if (!app.db.suit[groupId])
          return ctx.warn("Tidak ada sesi suit yang sedang aktif di grup ini.");
        const game = app.db.suit[groupId];
        if (game.player1.jid !== senderJid && game.targetJid !== senderJid) {
          return ctx.fail("Kamu tidak berhak membatalkan tantangan ini.");
        }
        delete app.db.suit[groupId];
        saveDB();
        return ctx.reply("🛑 Tantangan suit berhasil dibatalkan.");
      }
      if (app.db.suit[groupId]) {
        return ctx.warn(
          `Masih ada sesi suit yang sedang berlangsung di grup ini!\nGunakan \`${prefix}suit tolak\` jika ingin membatalkannya.`
        );
      }
      let betAmount = 500;
      for (const arg of args) {
        const cleanNum = parseInt(arg.replaceAll(/[^0-9]/g, ""));
        if (!isNaN(cleanNum) && cleanNum > 0 && !arg.startsWith("@")) {
          betAmount = cleanNum;
          break;
        }
      }
      const p1Money = Number(userData.money) || 0;
      if (p1Money < betAmount) {
        return ctx.fail(
          `Saldo kamu tidak cukup untuk taruhan *Rp ${betAmount.toLocaleString()}* (Saldo: Rp ${p1Money.toLocaleString()}).`
        );
      }
      const mentioned = ctx?.mentionedJid || [];
      const targetJid = mentioned[0] || null;
      const isTargetBot = subCommand === "bot" || (targetJid && targetJid === botJid);
      let directChoice = null;
      for (const arg of args) {
        const lower = arg.toLowerCase();
        if (SUIT_CHOICES[lower]) {
          directChoice = lower;
          break;
        }
      }
      if (isTargetBot || directChoice) {
        const botChoice = getRandomChoice();
        if (directChoice) {
          if (typeof ctx?.react === "function") await ctx.react("🎮");
          const gameObj = {
            groupId,
            bet: betAmount,
            player1: {
              jid: senderJid,
              name: senderName,
              choice: directChoice
            },
            player2: {
              jid: botJid,
              name: botName,
              choice: botChoice
            }
          };
          return await finishBotMatch(sock, ctx, groupId, gameObj);
        }
        if (typeof ctx?.react === "function") await ctx.react("🎮");
        app.db.suit[groupId] = {
          groupId,
          status: "PLAYING",
          isBot: true,
          targetJid: botJid,
          bet: betAmount,
          expireTime: Date.now() + 60 * 1e3,
          player1: {
            jid: senderJid,
            name: senderName,
            choice: null
          },
          player2: {
            jid: botJid,
            name: botName,
            choice: botChoice
          }
        };
        saveDB();
        setTimeout(async () => {
          initDB();
          if (
            app.db.suit[groupId]?.status === "PLAYING" &&
            Date.now() >= app.db.suit[groupId].expireTime
          ) {
            delete app.db.suit[groupId];
            saveDB();
            await ctx.send.to(
              groupId,
              {
                text: `⌛ Waktu memilih habis! Pertandingan suit melawan bot dibatalkan.`
              },
              { quoted: lastSent() }
            );
          }
        }, 60 * 1e3);
        const pcButtons = [
          {
            name: "quick_reply",
            display_text: "✊ Batu",
            id: `${prefix}suit pilih batu`
          },
          {
            name: "quick_reply",
            display_text: "✌️ Gunting",
            id: `${prefix}suit pilih gunting`
          },
          {
            name: "quick_reply",
            display_text: "🖐️ Kertas",
            id: `${prefix}suit pilih kertas`
          }
        ];
        await sendNeoxrSuit(
          sock,
          ctx,
          senderJid,
          `Hi ${senderName}!\nKamu menantang ${botName}.\nTaruhan: *Rp ${betAmount.toLocaleString()}*\nSilakan tentukan pilihanmu:`,
          footerText,
          pcButtons
        );
        const canvasHtml = buildSuitCanvasHtml(app.db.suit[groupId], "VS BOT MATCH");
        const { buffer, url } = await renderHtmlToImage(canvasHtml);
        return await sendNeoxrSuit(
          sock,
          ctx,
          groupId,
          `Hi @${senderJid.split("@")[0]}!\nKamu memulai duel suit melawan *${botName}*!\n\nTaruhan: *Rp ${betAmount.toLocaleString()}*\nSilakan buka Private Chat (PC) bot untuk menentukan pilihanmu!`,
          footerText,
          [
            {
              name: "quick_reply",
              display_text: "❌ Batalkan",
              id: `${prefix}suit tolak`
            }
          ],
          msg,
          [senderJid],
          buffer,
          url
        );
      }
      if (targetJid && targetJid === senderJid) {
        return ctx.fail("Kamu tidak bisa menantang diri sendiri!");
      }
      if (typeof ctx?.react === "function") await ctx.react("🎮");
      app.db.suit[groupId] = {
        groupId,
        status: "WAITING",
        targetJid,
        bet: betAmount,
        expireTime: Date.now() + 60 * 1e3,
        player1: {
          jid: senderJid,
          name: senderName,
          choice: null
        },
        player2: null
      };
      saveDB();
      setTimeout(async () => {
        initDB();
        if (
          app.db.suit[groupId]?.status === "WAITING" &&
          Date.now() >= app.db.suit[groupId].expireTime
        ) {
          delete app.db.suit[groupId];
          saveDB();
          await ctx.send.to(
            groupId,
            {
              text: `⌛ Waktu menunggu habis! Tantangan suit dari @${senderJid.split("@")[0]} telah kedaluwarsa.`,
              mentions: [senderJid]
            },
            { quoted: lastSent() }
          );
        }
      }, 60 * 1e3);
      const buttons = [
        {
          name: "quick_reply",
          display_text: "⚔️ Join / Terima",
          id: `${prefix}suit join`
        },
        {
          name: "quick_reply",
          display_text: "❌ Tolak",
          id: `${prefix}suit tolak`
        }
      ];
      const challengeText = `Hi Survivors!
Tantangan Suit PvP (Batu Gunting Kertas) telah dibuka!

–  *C H A L L E N G E*

┌  ◦  *Penantang* : @${senderJid.split("@")[0]}
│  ◦  *Target* : ${targetJid ? `@${targetJid.split("@")[0]}` : `Siapa saja di grup ini / Ketik \`${prefix}suit bot\``}
│  ◦  *Taruhan Meja* : Rp ${betAmount.toLocaleString()}
└  ◦  *Timeout* : 60 Detik

_Klik tombol di bawah atau ketik \`${prefix}suit join\` untuk bertanding!_`;
      const mentions = targetJid ? [senderJid, targetJid] : [senderJid];
      const canvasHtml = buildSuitCanvasHtml(app.db.suit[groupId], "WAITING OPPONENT");
      const { buffer, url } = await renderHtmlToImage(canvasHtml);
      await sendNeoxrSuit(
        sock,
        ctx,
        groupId,
        challengeText,
        footerText,
        buttons,
        msg,
        mentions,
        buffer,
        url
      );
    } catch (e) {
      console.error("[SUIT COMMAND ERROR]:", e);
      if (typeof ctx?.react === "function") await ctx.react("❌");
      ctx.fail(`Error: ${e.message}`);
    }
  }
};
