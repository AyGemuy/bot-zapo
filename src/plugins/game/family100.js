import axios from "axios";
import { lastSent } from "@/core/scope.js";

import { normalizeText, saveDB } from "@/helper/utils/util.js";
import { renderHtml } from "@/render/index.js";
import * as gameFeedback from "@/ui/game-feedback.js";
import { render as htmlFile } from "@data/html/index.js";

const API_URL = `${app.config?.api?.wudysoft}/api/game/family-100`;
function renderHtmlToImage(html) {
  return renderHtml(html);
}

function buildFamily100Html(session, statusText = "PLAYING") {
  const botName = app.config?.name || "bot-zapo";
  const totalAnswers = session.jawaban.length;
  const totalFound = session.terjawab.filter(Boolean).length;
  const isAllSolved = totalFound === totalAnswers;
  const isTimeout = statusText === "TIMEOUT" || statusText === "REVEALED";
  const boardSlots = session.jawaban
    .map((ans, idx) => {
      const found = session.terjawab[idx];
      if (found) {
        return `
        <div class="slot-card solved">
          <div class="slot-idx">${idx + 1}</div>
          <div class="slot-text">${ans.toUpperCase()}</div>
          <div class="slot-user">${found.name ? found.name.slice(0, 10) : "USER"}</div>
        </div>
      `;
      }
      if (isTimeout) {
        return `
        <div class="slot-card missed">
          <div class="slot-idx">${idx + 1}</div>
          <div class="slot-text">${ans.toUpperCase()}</div>
          <div class="slot-user">MISSED</div>
        </div>
      `;
      }
      return `
      <div class="slot-card locked">
        <div class="slot-idx">${idx + 1}</div>
        <div class="slot-text">● ● ● ● ●</div>
        <div class="slot-user">LOCKED</div>
      </div>
    `;
    })
    .join("");
  const statusColor = isAllSolved ? "#22c55e" : isTimeout ? "#ef4444" : "#f59e0b";
  const statusBadge = isAllSolved ? "SELESAI (100%)" : isTimeout ? "TERBONGKAR" : "SURVEY BERJALAN";
  return htmlFile("game/family100", { statusColor, statusBadge, session, boardSlots, totalFound, totalAnswers, botName });
}

function initDB(jid = null, name = "") {
  if (!app.db) app.db = {};
  if (!app.db.user) app.db.user = {};
  if (!app.db.family100) app.db.family100 = {};
  if (jid && !app.db.user[jid]) {
    app.db.user[jid] = {
      name: name || "",
      money: 1e4,
      exp: 0
    };
  }
}

function formatFamily100Board(session) {
  const totalFound = session.terjawab.filter(Boolean).length;
  const totalAnswers = session.jawaban.length;
  let text = `Hi Survivors!
Berikut adalah papan skor survei Family 100 terbaru.

–  *F A M I L Y  1 0 0*

┌  ◦  *Pertanyaan* : ${session.soal}
│  ◦  *Progress* : ${totalFound} / ${totalAnswers} Terjawab
└  ◦  *Reward* : +Rp 3.000 | +150 EXP / Jawaban

–  *B O A R D*\n\n`;
  session.jawaban.forEach((ans, idx) => {
    const isLast = idx === totalAnswers - 1;
    const branch = isLast ? "└" : "│";
    const found = session.terjawab[idx];
    if (found) {
      const username = found.jid ? `@${found.jid.split("@")[0]}` : found.name;
      text += `${branch}  ◦  (${idx + 1}) *${ans.toUpperCase()}* ➔ ${username} ✅\n`;
    } else {
      const hidden = ans.replaceAll(/[a-zA-Z0-9]/g, "- ");
      text += `${branch}  ◦  (${idx + 1}) [ ${hidden.trim()} ]\n`;
    }
  });
  text += `\n_Balas (reply) pesan ini langsung dengan tebakanmu untuk menjawab!_`;
  return text;
}
async function sendNeoxrFamily100(
  sock,
  ctx,
  chatId,
  session,
  textContent,
  quotedMsg,
  prefix = ".",
  imageBuffer = null,
  imageUrl = null
) {
  const botName = app.config?.name || "bot-zapo";
  const footerText = `${app.config?.footer || botName}`;
  const mentions = [
    ...new Set(
      (session.terjawab || [])
        .filter(Boolean)
        .map(t => t.jid)
        .filter(Boolean)
    )
  ];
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
  const buttons = [
    {
      name: "quick_reply",
      buttonParamsJson: JSON.stringify({
        display_text: "📋 Cek Papan Survei",
        id: `${prefix}family100 --papan`
      })
    },
    {
      name: "quick_reply",
      buttonParamsJson: JSON.stringify({
        display_text: "🏳️ Menyerah",
        id: `${prefix}family100 --nyerah`
      })
    }
  ];
  const options = {
    image: mediaSource,
    title: `✦ ${botName} • Family 100 Arena ✦`,
    params: {
      bottom_sheet: {
        in_thread_buttons_limit: 2,
        divider_indices: [1],
        list_title: `${botName} • Menu Family 100`,
        button_title: "📋 Opsi Kuis"
      }
    },
    contextInfo: {
      mentionedJid: mentions.length ? mentions : [ctx?.sender].filter(Boolean),
      forwardingScore: 999,
      isForwarded: true
    },
    quoted: quotedMsg || undefined
  };
  let sentMsg = null;
  if (typeof ctx?.send?.cta === "function" && chatId === ctx.id) {
    try {
      sentMsg = await ctx.send.cta(textContent, footerText, buttons, options);
    } catch (e) {
      console.error("[Family 100 ctx.send.cta Error]:", e.message);
    }
  }
  if (!sentMsg) {
    try {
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
      sentMsg = await ctx.send.to(
        chatId,
        {
          ...mediaPayload,
          caption: textContent,
          footer: footerText
        },
        {
          quoted: quotedMsg
        }
      );
    } catch {}
  }
  if (!sentMsg) {
    if (imageBuffer || imageUrl) {
      sentMsg = await ctx.send.to(
        chatId,
        {
          image: imageBuffer || {
            url: imageUrl
          },
          caption: `${textContent}\n\n_${footerText}_`,
          mentions
        },
        {
          quoted: quotedMsg
        }
      );
    } else {
      sentMsg = await ctx.send.to(
        chatId,
        {
          text: `${textContent}\n\n_${footerText}_`,
          mentions
        },
        {
          quoted: quotedMsg
        }
      );
    }
  }
  if (sentMsg?.key?.id && session) {
    if (!Array.isArray(session.msgIds)) session.msgIds = [];
    if (!session.msgIds.includes(sentMsg.key.id)) {
      session.msgIds.push(sentMsg.key.id);
    }
    session.questionMsgId = sentMsg.key.id;
    saveDB();
  }
  return sentMsg;
}
export default {
  name: "family100",
  aliases: ["f100", "fam100", "survey100"],
  description: "Game survei Family 100 dengan visual papan skor realistis bertema Neoxr",
  category: "Game",
  group: true,
  limit: true,
  example: "family100",
  async before({ msg, sock, ctx }) {
    try {
      const chatId = ctx?.id || msg?.key?.remoteJid;
      if (!chatId) return;
      initDB();
      if (!app.db.family100[chatId]) return;
      const isFromMe = Boolean(msg?.key?.fromMe || ctx?.isFromMe);
      if (isFromMe) return;
      const session = app.db.family100[chatId];
      if (Date.now() > session.expireTime) {
        delete app.db.family100[chatId];
        saveDB();
        return;
      }
      const quotedStanzaId =
        ctx?.quoted?.id || msg?.message?.extendedTextMessage?.contextInfo?.stanzaId;
      const isQuotingGame =
        quotedStanzaId &&
        (quotedStanzaId === session.questionMsgId ||
          (Array.isArray(session.msgIds) && session.msgIds.includes(quotedStanzaId)));
      if (!isQuotingGame) return;
      const userText = (
        ctx?.text ||
        ctx?.query ||
        msg?.message?.conversation ||
        msg?.message?.extendedTextMessage?.text ||
        ""
      ).trim();
      const prefixList = [".", "#", "!", "/", ctx?.prefix].filter(Boolean);
      if (prefixList.some(p => userText.startsWith(p))) return;
      const cleanUser = normalizeText(userText);
      if (!cleanUser) return;
      const alreadyAnswered = session.jawaban.findIndex((ans, idx) => {
        return session.terjawab[idx] && normalizeText(ans) === cleanUser;
      });
      if (alreadyAnswered !== -1) {
        const answerer = session.terjawab[alreadyAnswered];
        if (typeof ctx?.react === "function") await ctx.react("⚠️");
        const alreadyText = `Hi ${ctx?.pushName || "Pemain"}!
Jawaban *"${session.jawaban[alreadyAnswered].toUpperCase()}"* sudah pernah dijawab oleh @${answerer.jid.split("@")[0]}.

–  *A L R E A D Y  A N S W E R E D*

Silakan cari dan tebak jawaban survei lainnya!`;
        await ctx.send.to(
          chatId,
          {
            text: alreadyText,
            mentions: [answerer.jid]
          },
          {
            quoted: msg
          }
        );
        return true;
      }
      const answerIndex = session.jawaban.findIndex((ans, idx) => {
        if (session.terjawab[idx]) return false;
        const cleanAns = normalizeText(ans);
        return cleanAns === cleanUser || (cleanAns.includes(cleanUser) && cleanUser.length >= cleanAns.length * 0.6);
      });
      if (answerIndex !== -1) {
        const matchedAnswer = session.jawaban[answerIndex];
        const senderName = ctx?.pushName || ctx?.pushname || "Pemain";
        const senderJid = ctx?.sender || msg?.key?.participant;
        session.terjawab[answerIndex] = {
          jawaban: matchedAnswer,
          jid: senderJid,
          name: senderName
        };
        if (senderJid) {
          initDB(senderJid, senderName);
          app.db.user[senderJid].exp = (Number(app.db.user[senderJid].exp) || 0) + 150;
          app.db.user[senderJid].money = (Number(app.db.user[senderJid].money) || 0) + 3e3;
        }
        saveDB();
        const totalFound = session.terjawab.filter(Boolean).length;
        const isAllFound = totalFound === session.jawaban.length;
        if (isAllFound) {
          const finalBoard = formatFamily100Board(session);
          const allWinners = session.terjawab.filter(Boolean).map(t => t.jid);
          delete app.db.family100[chatId];
          saveDB();
          const winCanvasHtml = buildFamily100Html(session, "SOLVED");
          const { buffer, url } = await renderHtmlToImage(winCanvasHtml);
          const winText = `Hi Survivors!
Luar biasa! Seluruh jawaban survei berhasil dibuka 100%!

–  *C O N G R A T U L A T I O N S*

${finalBoard}

_Permainan selesai. Selamat kepada seluruh pemenang!_`;
          if (typeof ctx?.react === "function") await ctx.react("🎉");
          if (buffer || url) {
            await ctx.send.to(
              chatId,
              {
                image: buffer || {
                  url
                },
                caption: winText,
                mentions: allWinners
              },
              {
                quoted: msg
              }
            );
          } else {
            await ctx.send.to(
              chatId,
              {
                text: winText,
                mentions: allWinners
              },
              {
                quoted: msg
              }
            );
          }
          return true;
        }
        const updatedBoard = formatFamily100Board(session);
        const correctInfo = `Hi ${senderName}!
Tebakanmu ada dalam survei! (+Rp 3.000 | +150 EXP)

–  *C O R R E C T  A N S W E R*

┌  ◦  *Penebak* : @${senderJid.split("@")[0]}
└  ◦  *Jawaban* : [ ${matchedAnswer.toUpperCase()} ]

${updatedBoard}`;
        const boardCanvasHtml = buildFamily100Html(session, "PLAYING");
        const { buffer, url } = await renderHtmlToImage(boardCanvasHtml);
        if (typeof ctx?.react === "function") await ctx.react("✅");
        await sendNeoxrFamily100(
          sock,
          ctx,
          chatId,
          session,
          correctInfo,
          msg,
          ctx?.prefix || ".",
          buffer,
          url
        );
        return true;
      } else {
        // jawaban survei yang belum terjawab: cari yang paling mirip untuk umpan balik "dikit lagi"
        const open = session.jawaban.filter((_, i) => !session.terjawab[i]);
        const best = open.reduce(
          (b, a) => {
            const sc = gameFeedback.similarity(userText, a);
            return sc > b.sc ? { a, sc } : b;
          },
          { a: open[0] || "", sc: -1 }
        );
        const fb = gameFeedback.wrongFeedback({
          chatId,
          sender: ctx?.sender,
          guess: userText,
          answer: best.a,
          name: ctx?.pushName || "Pemain",
          hintAfter: 99
        });
        if (typeof ctx?.react === "function") await ctx.react(fb.emoji);
        await ctx.send.to(
          chatId,
          {
            text:
              fb.verdict === "wrong"
                ? `${fb.text}\n_Tidak ada di survei — masih ${open.length} jawaban tersisa._`
                : fb.text
          },
          {
            quoted: msg
          }
        );
        return true;
      }
    } catch (e) {
      console.error("[FAMILY 100 BEFORE ERROR]:", e.message);
    }
  },
  async execute({ sock, ctx, msg }) {
    try {
      const isGroup = Boolean(ctx?.isGroup || ctx?.id?.endsWith("@g.us"));
      if (!isGroup) {
        return ctx.msg("group");
      }
      const rawText = (ctx.query ?? ctx.text ?? "").trim().toLowerCase();
      const prefix = ctx.prefix || ".";
      const userName = ctx.pushName || ctx.pushname || ctx.sender.split("@")[0];
      const chatId = ctx.id;
      initDB();
      if (
        rawText.includes("nyerah") ||
        rawText.includes("surrender") ||
        rawText.includes("end") ||
        rawText.includes("batal")
      ) {
        if (app.db.family100[chatId]) {
          const session = app.db.family100[chatId];
          delete app.db.family100[chatId];
          saveDB();
          const revealCanvasHtml = buildFamily100Html(session, "REVEALED");
          const { buffer, url } = await renderHtmlToImage(revealCanvasHtml);
          const totalAnswers = session.jawaban.length;
          let revealText = `Hi ${userName}!
Sesi Family 100 telah dihentikan.

–  *S U R R E N D E R*

┌  ◦  *Pertanyaan* : ${session.soal}
└  ◦  *Total Jawaban* : ${totalAnswers}

–  *A N S W E R S*\n\n`;
          const mentions = [];
          session.jawaban.forEach((ans, idx) => {
            const isLast = idx === totalAnswers - 1;
            const branch = isLast ? "└" : "│";
            const found = session.terjawab[idx];
            if (found) {
              mentions.push(found.jid);
              revealText += `${branch}  ◦  (${idx + 1}) *${ans.toUpperCase()}* ➔ @${found.jid.split("@")[0]}\n`;
            } else {
              revealText += `${branch}  ◦  (${idx + 1}) *${ans.toUpperCase()}* ❌\n`;
            }
          });
          revealText += `\n_Ketik \`${prefix}family100\` untuk memulai ronde baru._`;
          if (buffer || url) {
            return await ctx.send.to(
              chatId,
              {
                image: buffer || {
                  url
                },
                caption: revealText.trim(),
                mentions
              },
              {
                quoted: msg
              }
            );
          }
          return await ctx.send.to(
            chatId,
            {
              text: revealText.trim(),
              mentions
            },
            {
              quoted: msg
            }
          );
        }
        return ctx.fail("Tidak ada sesi Family 100 yang sedang aktif di grup ini.");
      }
      if (rawText.includes("papan") || rawText.includes("board")) {
        if (!app.db.family100[chatId]) {
          return ctx.fail(
            `Tidak ada game aktif. Mulai game baru dengan mengetik *${prefix}family100*`
          );
        }
        const session = app.db.family100[chatId];
        const boardCanvasHtml = buildFamily100Html(session, "PLAYING");
        const { buffer, url } = await renderHtmlToImage(boardCanvasHtml);
        const boardText = formatFamily100Board(session);
        return await sendNeoxrFamily100(
          sock,
          ctx,
          chatId,
          session,
          boardText,
          msg,
          prefix,
          buffer,
          url
        );
      }
      if (app.db.family100[chatId]) {
        const session = app.db.family100[chatId];
        const boardCanvasHtml = buildFamily100Html(session, "PLAYING");
        const { buffer, url } = await renderHtmlToImage(boardCanvasHtml);
        const boardText = formatFamily100Board(session);
        return await sendNeoxrFamily100(
          sock,
          ctx,
          chatId,
          session,
          boardText,
          msg,
          prefix,
          buffer,
          url
        );
      }
      await ctx.react("⏳");
      const { data } = await axios.get(API_URL, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
        },
        timeout: 3e4
      });
      if (!data || !data.soal || !Array.isArray(data.jawaban) || data.jawaban.length === 0) {
        await ctx.react("❌");
        return ctx.fail("Gagal memuat kuis Family 100 dari server. Silakan coba sesaat lagi.");
      }
      const TIMEOUT_SECONDS = 180;
      app.db.family100[chatId] = {
        soal: data.soal,
        jawaban: data.jawaban.map(j => String(j).trim()),
        terjawab: new Array(data.jawaban.length).fill(null),
        msgIds: [],
        questionMsgId: null,
        startTime: Date.now(),
        expireTime: Date.now() + TIMEOUT_SECONDS * 1e3
      };
      saveDB();
      setTimeout(async () => {
        initDB();
        if (app.db.family100[chatId] && Date.now() >= app.db.family100[chatId].expireTime) {
          const activeSession = app.db.family100[chatId];
          delete app.db.family100[chatId];
          saveDB();
          const timeoutCanvasHtml = buildFamily100Html(activeSession, "TIMEOUT");
          const { buffer, url } = await renderHtmlToImage(timeoutCanvasHtml);
          const totalAnswers = activeSession.jawaban.length;
          let timeoutText = `Hi All!
Waktu survei Family 100 telah habis! ⌛

–  *T I M E  O U T*

┌  ◦  *Pertanyaan* : ${activeSession.soal}
└  ◦  *Total Jawaban* : ${totalAnswers}

–  *A N S W E R S*\n\n`;
          const mentions = [];
          activeSession.jawaban.forEach((ans, idx) => {
            const isLast = idx === totalAnswers - 1;
            const branch = isLast ? "└" : "│";
            const found = activeSession.terjawab[idx];
            if (found) {
              mentions.push(found.jid);
              timeoutText += `${branch}  ◦  (${idx + 1}) *${ans.toUpperCase()}* ➔ @${found.jid.split("@")[0]}\n`;
            } else {
              timeoutText += `${branch}  ◦  (${idx + 1}) *${ans.toUpperCase()}* ❌\n`;
            }
          });
          timeoutText += `\n_Ketik \`${prefix}family100\` untuk bermain lagi!_`;
          if (buffer || url) {
            await ctx.send.to(
              chatId,
              {
                image: buffer || {
                  url
                },
                caption: timeoutText.trim(),
                mentions
              },
              { quoted: lastSent() }
            );
          } else {
            await ctx.send.to(
              chatId,
              {
                text: timeoutText.trim(),
                mentions
              },
              { quoted: lastSent() }
            );
          }
        }
      }, TIMEOUT_SECONDS * 1e3);
      const initialBoard = formatFamily100Board(app.db.family100[chatId]);
      const initialCanvasHtml = buildFamily100Html(app.db.family100[chatId], "PLAYING");
      const { buffer: cardBuffer, url: cardUrl } = await renderHtmlToImage(initialCanvasHtml);
      await sendNeoxrFamily100(
        sock,
        ctx,
        chatId,
        app.db.family100[chatId],
        initialBoard,
        msg,
        prefix,
        cardBuffer,
        cardUrl
      );
      await ctx.react("👨‍👩‍👧‍👦");
    } catch (error) {
      console.error("[Family 100 Execute Error]:", error);
      await ctx.react("❌");
      const errMsg =
        error.response?.data?.message ||
        error.response?.data?.error ||
        (typeof error.response?.data === "string" ? error.response.data : null) ||
        error.message;
      ctx.fail(`Family 100 Error: ${errMsg}`);
    }
  }
};
