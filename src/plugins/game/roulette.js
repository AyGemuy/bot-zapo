import { saveDB } from "@/helper/utils/util.js";
import { lastSent } from "@/core/scope.js";
import { renderHtml } from "@/render/index.js";
import { render as htmlFile } from "@data/html/index.js";

function renderHtmlToImage(html) {
  return renderHtml(html);
}

function buildRouletteHtml(game, statusText = "DUEL READY", deathChance = "16.7%") {
  const botName = app.config?.name || "bot-zapo";
  const currentChamber = game?.currentChamber || 0;
  const isShot = statusText === "BOOM! SHOT DEAD";
  const isClick = statusText === "CLICK! EMPTY";
  const angles = [0, 60, 120, 180, 240, 300];
  const chambersHtml = angles
    .map((deg, i) => {
      let chamberClass = "unfired";
      let icon = i + 1;
      if (i < currentChamber) {
        chamberClass = "empty";
        icon = "✕";
      } else if (i === currentChamber) {
        if (isShot) {
          chamberClass = "fired-bullet";
          icon = "💥";
        } else {
          chamberClass = "active-next";
          icon = "●";
        }
      }
      const rad = (deg * Math.PI) / 180;
      const x = Math.round(75 * Math.sin(rad));
      const y = Math.round(-75 * Math.cos(rad));
      return `
      <div class="chamber-hole ${chamberClass}" style="transform: translate(${x}px, ${y}px);">
        ${icon}
      </div>
    `;
    })
    .join("");
  const statusColor = isShot ? "#ef4444" : isClick ? "#10b981" : "#f59e0b";
  return htmlFile("game/roulette", { statusColor, statusText, game, chambersHtml, deathChance, botName });
}

function initDB(jid = null, name = "") {
  if (!app.db) app.db = {};
  if (!app.db.user) app.db.user = {};
  if (!app.db.roulette) app.db.roulette = {};
  if (jid && !app.db.user[jid]) {
    app.db.user[jid] = {
      name: name || "",
      money: 1e4,
      exp: 0
    };
  }
}

async function sendNeoxrRoulette(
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
    title: `✦ ${botName} • Russian Roulette Duel ✦`,
    params: {
      bottom_sheet: {
        in_thread_buttons_limit: 3,
        divider_indices: [2],
        list_title: `${botName} • Aksi Revolver`,
        button_title: "🔫 Tarik Pelatuk"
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
      console.error("[Roulette ctx.send.cta Error]:", e.message);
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

async function handlePullTrigger(sock, ctx, groupId, senderJid, quotedMsg) {
  initDB();
  const game = app.db.roulette[groupId];
  if (!game) return;
  const botName = app.config?.name || "bot-zapo";
  const footerText = `${app.config?.footer || botName}`;
  const prefix = ctx?.prefix || ".";
  if (game.turnJid !== senderJid) {
    return ctx.reply(
      `⚠️ Bukan giliranmu! Saat ini giliran @${game.turnJid.split("@")[0]} memegang pistol.`,
      {
        mentions: [game.turnJid]
      }
    );
  }
  const isBullet = game.chambers[game.currentChamber];
  const currentPlayer = game.player1.jid === senderJid ? game.player1 : game.player2;
  const opponent = game.player1.jid === senderJid ? game.player2 : game.player1;
  if (isBullet) {
    delete app.db.roulette[groupId];
    saveDB();
    await ctx.react("💥");
    const canvasHtml = buildRouletteHtml(game, "BOOM! SHOT DEAD", "100%");
    const { buffer, url } = await renderHtmlToImage(canvasHtml);
    const boomText = `Hi All!
DUAAARRRRRRRRRR! Peluru tajam meletus! 💥

–  *F A T A L  S H O T*

┌  ◦  *Korban* : @${currentPlayer.jid.split("@")[0]}
│  ◦  *Ruang Silinder* : #${game.currentChamber + 1}
└  ◦  *Pemenang Duel* : @${opponent.jid.split("@")[0]}

_Peluru menembus kepala! Duel selesai._`;
    return await handleGameOver(
      sock,
      ctx,
      groupId,
      game,
      opponent,
      currentPlayer,
      "shot",
      boomText,
      buffer,
      url
    );
  }
  game.currentChamber += 1;
  const remainingSlots = 6 - game.currentChamber;
  const nextChance = ((1 / remainingSlots) * 100).toFixed(1);
  game.turnJid = opponent.jid;
  game.expireTime = Date.now() + 45 * 1e3;
  saveDB();
  startTurnTimer(sock, ctx, groupId);
  await ctx.react("😅");
  const buttons = [
    {
      name: "quick_reply",
      display_text: "💥 Tarik Pelatuk",
      id: `${prefix}roulette shoot`
    }
  ];
  if (!opponent.hasSpun) {
    buttons.push({
      name: "quick_reply",
      display_text: "🔄 Putar Silinder (1x)",
      id: `${prefix}roulette spin`
    });
  }
  const safeText = `Hi ${currentPlayer.name}!
*KLIK...!* Ruang silinder #${game.currentChamber} KOSONG! 😮‍💨

–  *S U R V I V E D*

┌  ◦  *Selamat* : @${currentPlayer.jid.split("@")[0]}
│  ◦  *Sisa Slot* : ${remainingSlots} Ruang Silinder
└  ◦  *Peluang Maut Berikutnya* : 1/${remainingSlots} (${nextChance}%)

–  *N E X T  T U R N*

👉 Revolver diserahkan ke: @${opponent.jid.split("@")[0]}
_Ketuk tombol di bawah atau ketik "tembak" di chat!_`;
  const canvasHtml = buildRouletteHtml(game, "CLICK! EMPTY", `${nextChance}%`);
  const { buffer, url } = await renderHtmlToImage(canvasHtml);
  return await sendNeoxrRoulette(
    sock,
    ctx,
    groupId,
    safeText,
    footerText,
    buttons,
    quotedMsg,
    [currentPlayer.jid, opponent.jid],
    buffer,
    url
  );
}

async function handleSpinCylinder(sock, ctx, groupId, senderJid, quotedMsg) {
  initDB();
  const game = app.db.roulette[groupId];
  if (!game) return;
  const botName = app.config?.name || "bot-zapo";
  const footerText = `${app.config?.footer || botName}`;
  const prefix = ctx?.prefix || ".";
  if (game.turnJid !== senderJid) {
    return ctx.warn("Bukan giliranmu untuk memutar silinder!");
  }
  const currentPlayer = game.player1.jid === senderJid ? game.player1 : game.player2;
  if (currentPlayer.hasSpun) {
    return ctx.fail("Kamu sudah pernah menggunakan hak 1x memutar silinder!");
  }
  currentPlayer.hasSpun = true;
  const remaining = 6 - game.currentChamber;
  const newChambers = new Array(remaining).fill(false);
  const newBulletIdx = Math.floor(Math.random() * remaining);
  newChambers[newBulletIdx] = true;
  for (let i = 0; i < remaining; i++) {
    game.chambers[game.currentChamber + i] = newChambers[i];
  }
  saveDB();
  await ctx.react("🔄");
  const buttons = [
    {
      name: "quick_reply",
      display_text: "💥 Tarik Pelatuk Sekarang",
      id: `${prefix}roulette shoot`
    }
  ];
  const spinnerText = `Hi ${currentPlayer.name}!
SREEEKKK...! Silinder revolver berhasil diputar ulang! 🔄

–  *C Y L I N D E R  S P U N*

┌  ◦  *Pemutar* : @${currentPlayer.jid.split("@")[0]}
└  ◦  *Posisi Peluru* : Diacak kembali di sisa ${remaining} slot

_Silinder telah berhenti berputar. Pelatuk tetap harus ditarik!_`;
  const chance = ((1 / remaining) * 100).toFixed(1);
  const canvasHtml = buildRouletteHtml(game, "CYLINDER SPUN", `${chance}%`);
  const { buffer, url } = await renderHtmlToImage(canvasHtml);
  return await sendNeoxrRoulette(
    sock,
    ctx,
    groupId,
    spinnerText,
    footerText,
    buttons,
    quotedMsg,
    [currentPlayer.jid],
    buffer,
    url
  );
}

function startTurnTimer(sock, ctx, groupId) {
  setTimeout(async () => {
    initDB();
    const g = app.db.roulette[groupId];
    if (g && g.status === "PLAYING" && Date.now() >= g.expireTime) {
      delete app.db.roulette[groupId];
      saveDB();
      const loser = g.player1.jid === g.turnJid ? g.player1 : g.player2;
      const winner = g.player1.jid === g.turnJid ? g.player2 : g.player1;
      const timeoutText = `Hi All!
Waktu giliran telah habis! ⌛

–  *T I M E O U T*

┌  ◦  *Pengecut* : @${loser.jid.split("@")[0]}
└  ◦  *Pemenang Duel* : @${winner.jid.split("@")[0]}

_Peserta kabur karena ketakutan. Kemenangan otomatis diberikan!_`;
      await handleGameOver(sock, ctx, groupId, g, winner, loser, "timeout", timeoutText);
    }
  }, 45 * 1e3);
}

async function handleGameOver(
  sock,
  ctx,
  groupId,
  game,
  winner,
  loser,
  reason,
  customHeader = "",
  imageBuffer = null,
  imageUrl = null
) {
  const botName = app.config?.name || "bot-zapo";
  const footerText = `${app.config?.footer || botName}`;
  const prefix = ctx?.prefix || ".";
  initDB(winner.jid, winner.name);
  initDB(loser.jid, loser.name);
  const wUser = app.db.user[winner.jid];
  const lUser = app.db.user[loser.jid];
  let rewardMsg = "";
  if (game.bet > 0) {
    if (wUser && lUser) {
      wUser.money = (Number(wUser.money) || 0) + game.bet;
      lUser.money = Math.max(0, (Number(lUser.money) || 0) - game.bet);
      wUser.exp = (Number(wUser.exp) || 0) + 60;
    }
    rewardMsg = `+Rp ${(game.bet * 2).toLocaleString()} & +60 EXP`;
  } else {
    if (wUser) {
      wUser.money = (Number(wUser.money) || 0) + 5e3;
      wUser.exp = (Number(wUser.exp) || 0) + 40;
    }
    rewardMsg = `+Rp 5.000 & +40 EXP`;
  }
  saveDB();
  let finalContent = customHeader ? `${customHeader}\n\n` : "";
  finalContent += `–  *D U E L  R E S U L T*

┌  ◦  *Champion* : @${winner.jid.split("@")[0]}
│  ◦  *Fallen* : @${loser.jid.split("@")[0]}
└  ◦  *Reward* : ${rewardMsg}

_Ketik \`${prefix}roulette\` untuk menantang lawan baru!_`;
  const buttons = [
    {
      name: "quick_reply",
      display_text: "🔁 Tantang Lagi",
      id: `${prefix}roulette`
    }
  ];
  return await sendNeoxrRoulette(
    sock,
    ctx,
    groupId,
    finalContent,
    footerText,
    buttons,
    reason === "timeout" ? lastSent() : null,
    [winner.jid, loser.jid],
    imageBuffer,
    imageUrl
  );
}

export default {
  name: "roulette",
  aliases: ["russianroulette", "rr", "revolver", "duel"],
  description:
    "Duel maut Russian Roulette bergantian menarik pelatuk revolver dengan canvas realistis bertema Neoxr",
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
      if (!isGroup) return;
      const groupId = ctx.id;
      initDB();
      const game = app.db.roulette[groupId];
      if (!game || game.status !== "PLAYING") return;
      const senderJid = ctx?.sender || msg?.key?.participant;
      if (!senderJid) return;
      if (Date.now() > game.expireTime) {
        const loser = game.player1.jid === game.turnJid ? game.player1 : game.player2;
        const winner = game.player1.jid === game.turnJid ? game.player2 : game.player1;
        delete app.db.roulette[groupId];
        saveDB();
        const timeoutText = `Hi All!
Waktu giliran telah habis! 🐔

–  *T I M E O U T  C O W A R D*

┌  ◦  *Pengecut* : @${loser.jid.split("@")[0]}
└  ◦  *Pemenang Duel* : @${winner.jid.split("@")[0]}

_Pemain terlalu takut menarik pelatuk dan dinyatakan gugur!_`;
        return await handleGameOver(
          sock,
          ctx,
          groupId,
          game,
          winner,
          loser,
          "timeout",
          timeoutText
        );
      }
      const userText = (
        ctx?.text ||
        ctx?.query ||
        msg?.message?.conversation ||
        msg?.message?.extendedTextMessage?.text ||
        ""
      )
        .trim()
        .toLowerCase();
      const prefix = ctx?.prefix || ".";
      if (userText.startsWith(prefix)) return;
      if (["tembak", "tarik", "shoot", "fire", "dor"].includes(userText)) {
        return await handlePullTrigger(sock, ctx, groupId, senderJid, msg);
      }
      if (["putar", "spin", "kocok"].includes(userText)) {
        return await handleSpinCylinder(sock, ctx, groupId, senderJid, msg);
      }
    } catch (err) {
      console.error("[ROULETTE BEFORE ERROR]:", err);
    }
  },
  async execute({ sock, ctx, msg }) {
    try {
      const isGroup = Boolean(ctx?.isGroup || ctx?.id?.endsWith("@g.us"));
      if (!isGroup) {
        return ctx.msg("group");
      }
      const groupId = ctx.id;
      const botName = app.config?.name || "bot-zapo";
      const footerText = `${app.config?.footer || botName}`;
      const prefix = ctx?.prefix || ".";
      const senderJid = ctx?.sender || msg?.key?.participant;
      const senderName = ctx?.pushName || ctx?.pushname || "Koboi";
      initDB(senderJid, senderName);
      const userData = app.db.user[senderJid];
      const args = ctx?.args || [];
      const subCommand = (args[0] || "").trim().toLowerCase();
      if (["join", "terima", "accept", "gas"].includes(subCommand)) {
        if (!app.db.roulette[groupId]) {
          return ctx.warn(
            `Tidak ada tantangan duel aktif. Ketik \`${prefix}roulette\` untuk menantang seseorang!`
          );
        }
        const game = app.db.roulette[groupId];
        if (game.status !== "WAITING") {
          return ctx.warn("Duel di grup ini sudah berjalan!");
        }
        if (game.player1.jid === senderJid) {
          return ctx.fail("Kamu tidak bisa berduel melawan dirimu sendiri!");
        }
        if (game.targetJid && game.targetJid !== senderJid) {
          return ctx.reply(`❌ Tantangan ini khusus untuk @${game.targetJid.split("@")[0]}!`, {
            mentions: [game.targetJid]
          });
        }
        if (game.bet > 0) {
          const p2Money = Number(userData.money) || 0;
          if (p2Money < game.bet) {
            return ctx.fail(
              `Saldo tidak cukup untuk taruhan *Rp ${game.bet.toLocaleString()}* (Saldo: Rp ${p2Money.toLocaleString()}).`
            );
          }
        }
        game.player2 = {
          jid: senderJid,
          name: senderName,
          hasSpun: false
        };
        game.status = "PLAYING";
        game.turnJid = game.player1.jid;
        game.expireTime = Date.now() + 45 * 1e3;
        saveDB();
        startTurnTimer(sock, ctx, groupId);
        await ctx.react("🔫");
        const buttons = [
          {
            name: "quick_reply",
            display_text: "💥 Tarik Pelatuk",
            id: `${prefix}roulette shoot`
          },
          {
            name: "quick_reply",
            display_text: "🔄 Putar Silinder (1x)",
            id: `${prefix}roulette spin`
          }
        ];
        const startDuelText = `Hi Survivors!
Tantangan diterima! Duel Russian Roulette resmi dimulai.

–  *D U E L  A R E N A*

┌  ◦  *Challenger* : @${game.player1.jid.split("@")[0]}
│  ◦  *Opponent* : @${game.player2.jid.split("@")[0]}
│  ◦  *Total Taruhan* : Rp ${(game.bet * 2).toLocaleString()}
│  ◦  *Revolver* : 6 Ruang Silinder (1 Peluru Tajam)
└  ◦  *Peluang Awal* : 1/6 (16.7%)

–  *T U R N  I N F O*

👉 *Giliran Pertama:* @${game.turnJid.split("@")[0]}
Arahkan moncong revolver ke kepala dan tarik pelatuknya!

_Ketuk tombol di bawah atau balas dengan kata "tembak"!_`;
        const canvasHtml = buildRouletteHtml(game, "DUEL STARTED", "16.7%");
        const { buffer, url } = await renderHtmlToImage(canvasHtml);
        return await sendNeoxrRoulette(
          sock,
          ctx,
          groupId,
          startDuelText,
          footerText,
          buttons,
          msg,
          [game.player1.jid, game.player2.jid, game.turnJid],
          buffer,
          url
        );
      }
      if (["shoot", "tembak", "dor"].includes(subCommand)) {
        if (!app.db.roulette[groupId] || app.db.roulette[groupId].status !== "PLAYING") {
          return ctx.warn("Tidak ada duel aktif saat ini.");
        }
        return await handlePullTrigger(sock, ctx, groupId, senderJid, msg);
      }
      if (["spin", "putar"].includes(subCommand)) {
        if (!app.db.roulette[groupId] || app.db.roulette[groupId].status !== "PLAYING") {
          return ctx.warn("Tidak ada duel aktif saat ini.");
        }
        return await handleSpinCylinder(sock, ctx, groupId, senderJid, msg);
      }
      if (["batal", "cancel", "surrender", "nyerah"].includes(subCommand)) {
        if (!app.db.roulette[groupId]) {
          return ctx.warn("Tidak ada sesi duel roulette yang aktif.");
        }
        const game = app.db.roulette[groupId];
        if (game.status === "WAITING") {
          if (game.player1.jid !== senderJid)
            return ctx.fail("Hanya penantang yang berhak membatalkan tantangan.");
          delete app.db.roulette[groupId];
          saveDB();
          return ctx.reply("🛑 Tantangan duel roulette dibatalkan.");
        }
        if (game.status === "PLAYING") {
          if (game.player1.jid !== senderJid && game.player2?.jid !== senderJid) {
            return ctx.fail("Kamu bukan peserta dalam duel ini!");
          }
          const winner = game.player1.jid === senderJid ? game.player2 : game.player1;
          const loser = game.player1.jid === senderJid ? game.player1 : game.player2;
          delete app.db.roulette[groupId];
          saveDB();
          await handleGameOver(sock, ctx, groupId, game, winner, loser, "surrender");
          return;
        }
      }
      if (app.db.roulette[groupId]) {
        return ctx.warn("Masih ada duel roulette yang sedang berlangsung di grup ini!");
      }
      const mentioned = ctx?.mentionedJid || [];
      const targetJid = mentioned[0] || null;
      if (targetJid && targetJid === senderJid) {
        return ctx.fail("Kamu tidak bisa menantang diri sendiri!");
      }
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
        if (p1Money < betAmount) {
          return ctx.fail(
            `Saldo tidak cukup untuk taruhan *Rp ${betAmount.toLocaleString()}* (Saldo: Rp ${p1Money.toLocaleString()}).`
          );
        }
      }
      await ctx.react("🤠");
      const chambers = [false, false, false, false, false, false];
      const bulletIndex = Math.floor(Math.random() * 6);
      chambers[bulletIndex] = true;
      app.db.roulette[groupId] = {
        groupId,
        status: "WAITING",
        bet: betAmount,
        chambers,
        currentChamber: 0,
        targetJid,
        expireTime: Date.now() + 60 * 1e3,
        player1: {
          jid: senderJid,
          name: senderName,
          hasSpun: false
        },
        player2: null,
        turnJid: null
      };
      saveDB();
      setTimeout(async () => {
        if (app.db.roulette[groupId]?.status === "WAITING") {
          delete app.db.roulette[groupId];
          saveDB();
          await ctx.send.to(
            groupId,
            {
              text: `⌛ Waktu tantangan duel habis! Tidak ada yang berani menerima tantangan dari @${senderJid.split("@")[0]}.`,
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
          id: `${prefix}roulette join`
        },
        {
          name: "quick_reply",
          display_text: "❌ Batal",
          id: `${prefix}roulette batal`
        }
      ];
      const inviteText = `Hi Survivors!
Tantangan maut Russian Roulette telah dilemparkan!

–  *C H A L L E N G E*

┌  ◦  *Penantang* : @${senderJid.split("@")[0]}
│  ◦  *Target* : ${targetJid ? `@${targetJid.split("@")[0]}` : "Siapa saja yang berani!"}
│  ◦  *Taruhan Meja* : Rp ${betAmount.toLocaleString()}
│  ◦  *Hadiah Tambahan* : +40 EXP (Free Bot Reward)
└  ◦  *Batas Waktu* : 60 Detik

_Ketuk tombol di bawah atau ketik \`${prefix}roulette join\` untuk bertaruh nyawa!_`;
      const mentions = targetJid ? [senderJid, targetJid] : [senderJid];
      const canvasHtml = buildRouletteHtml(app.db.roulette[groupId], "WAITING OPPONENT", "16.7%");
      const { buffer, url } = await renderHtmlToImage(canvasHtml);
      await sendNeoxrRoulette(
        sock,
        ctx,
        groupId,
        inviteText,
        footerText,
        buttons,
        msg,
        mentions,
        buffer,
        url
      );
    } catch (e) {
      console.error("[ROULETTE ERROR]:", e);
      await ctx.react("❌");
      ctx.fail(`Terjadi kesalahan: ${e.message}`);
    }
  }
};
