import axios from "axios";
import { lastSent } from "@/core/scope.js";

import { normalizeText, saveDB } from "@/helper/utils/util.js";
import { renderHtml } from "@/render/index.js";
import { wrongFeedback } from "@/ui/game-feedback.js";
import { render as htmlFile } from "@data/html/index.js";

const API_URL = `${app.config?.api?.wudysoft}/api/game/lengkapi-kalimat`;
function renderHtmlToImage(html) {
  return renderHtml(html);
}

function buildLengkapiKalimatCanvasHtml(pertanyaan, displayClueOrWord, status = "QUESTION") {
  const botName = app.config?.name || "bot-zapo";
  const isCorrect = status === "CORRECT";
  const isTimeout = status === "TIMEOUT" || status === "REVEALED";
  const statusColor = isCorrect ? "#10b981" : isTimeout ? "#ef4444" : "#06b6d4";
  const statusLabel = isCorrect ? "TERLENGKAPI" : isTimeout ? "TERBONGKAR" : "KATA RUMPANG";
  let sentenceDisplay = pertanyaan;
  if (isCorrect || isTimeout) {
    sentenceDisplay = pertanyaan.replaceAll(
      /_{2,}/g,
      `<span class="highlight-slot solved">${displayClueOrWord.toUpperCase()}</span>`
    );
  } else {
    sentenceDisplay = pertanyaan.replaceAll(
      /_{2,}/g,
      `<span class="highlight-slot pending">? ? ?</span>`
    );
  }
  const chars = displayClueOrWord.split("");
  const tilesHtml = chars
    .map(char => {
      if (char === " ") return `<div class="space-box"></div>`;
      const isLetter = char !== "•";
      return `<div class="tile-box ${isLetter ? "active" : ""}">${char}</div>`;
    })
    .join("");
  return htmlFile("game/lengkapi-kalimat", { statusColor, statusLabel, sentenceDisplay, tilesHtml, botName });
}

function initDB(jid = null, name = "") {
  if (!app.db) app.db = {};
  if (!app.db.user) app.db.user = {};
  if (!app.db.lengkapiKalimat) app.db.lengkapiKalimat = {};
  if (jid && !app.db.user[jid]) {
    app.db.user[jid] = {
      name: name || "",
      money: 1e4,
      exp: 0
    };
  }
}

function generateClue(answer) {
  const chars = answer.trim().split("");
  return chars
    .map((c, i) => {
      if (c === " ") return "   ";
      if (i === 0 || i === chars.length - 1) return `*${c.toUpperCase()}*`;
      return "•";
    })
    .join(" ");
}

function getRawDisplayClue(answer) {
  const chars = answer.trim().split("");
  return chars
    .map((c, i) => {
      if (c === " ") return " ";
      if (i === 0 || i === chars.length - 1) return c.toUpperCase();
      return "•";
    })
    .join("");
}
async function sendNeoxrLengkapi(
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
        display_text: "💡 Bantuan Clue",
        id: `${prefix}lengkapi --clue`
      })
    },
    {
      name: "quick_reply",
      buttonParamsJson: JSON.stringify({
        display_text: "🏳️ Menyerah",
        id: `${prefix}lengkapi --nyerah`
      })
    }
  ];
  const options = {
    image: mediaSource,
    title: `✦ ${botName} • Lengkapi Kalimat ✦`,
    params: {
      bottom_sheet: {
        in_thread_buttons_limit: 2,
        divider_indices: [1],
        list_title: `${botName} • Bantuan Kuis`,
        button_title: "💡 Menu Bantuan"
      }
    },
    contextInfo: {
      mentionedJid: [ctx?.sender].filter(Boolean),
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
      console.error("[Lengkapi ctx.send.cta Error]:", e.message);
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
          caption: `${textContent}\n\n_${footerText}_`
        },
        {
          quoted: quotedMsg
        }
      );
    } else {
      sentMsg = await ctx.send.to(
        chatId,
        {
          text: `${textContent}\n\n_${footerText}_`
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
  name: "lengkapikalimat",
  aliases: ["lengkapi", "lengkap", "tebakkalimat", "peribahasa"],
  description:
    "Game melengkapi kalimat rumpang dan peribahasa dengan visual canvas realistis bertema Neoxr",
  category: "Game",
  group: true,
  limit: true,
  example: "lengkapikalimat",
  async before({ msg, sock, ctx }) {
    try {
      const chatId = ctx?.id || msg?.key?.remoteJid;
      if (!chatId) return;
      initDB();
      if (!app.db.lengkapiKalimat[chatId]) return;
      const isFromMe = Boolean(msg?.key?.fromMe || ctx?.isFromMe);
      if (isFromMe) return;
      const session = app.db.lengkapiKalimat[chatId];
      if (Date.now() > session.expireTime) {
        delete app.db.lengkapiKalimat[chatId];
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
      const cleanAnswer = normalizeText(session.jawaban);
      if (!cleanUser) return;
      if (cleanUser === cleanAnswer) {
        delete app.db.lengkapiKalimat[chatId];
        const senderJid = ctx?.sender || msg?.key?.participant;
        const senderName = ctx?.pushName || ctx?.pushname || "Pemain Cerdas";
        if (senderJid) {
          initDB(senderJid, senderName);
          app.db.user[senderJid].money = (Number(app.db.user[senderJid].money) || 0) + 3500;
          app.db.user[senderJid].exp = (Number(app.db.user[senderJid].exp) || 0) + 100;
        }
        saveDB();
        const completedSentence = session.pertanyaan.replaceAll(
          /_{2,}/g,
          `*${session.jawaban.toUpperCase()}*`
        );
        const winCanvasHtml = buildLengkapiKalimatCanvasHtml(
          session.pertanyaan,
          session.jawaban.toUpperCase(),
          "CORRECT"
        );
        const { buffer, url } = await renderHtmlToImage(winCanvasHtml);
        if (typeof ctx?.react === "function") await ctx.react("🎉");
        const winText = `Hi ${senderName}!
Tebakan kata kamu tepat sekali! Kalimat berhasil dilengkapi.

–  *C O N G R A T U L A T I O N S*

┌  ◦  *Player* : @${senderJid.split("@")[0]}
│  ◦  *Kata Tepat* : ${session.jawaban.toUpperCase()}
└  ◦  *Reward* : +Rp 3.500 | +100 EXP

–  *S E N T E N C E*

"${completedSentence}"

_Ketik \`${ctx?.prefix || "."}lengkapikalimat\` untuk bermain lagi._`;
        if (buffer || url) {
          await ctx.send.to(
            chatId,
            {
              image: buffer || {
                url
              },
              caption: winText,
              mentions: [senderJid]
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
              mentions: [senderJid]
            },
            {
              quoted: msg
            }
          );
        }
        return true;
      } else {
        const fb = wrongFeedback({
          chatId,
          sender: ctx?.sender || msg?.key?.participant,
          guess: userText,
          answer: session.jawaban,
          kind: "text",
          name: ctx?.pushName || ctx?.pushname || "Pemain"
        });
        if (typeof ctx?.react === "function") await ctx.react(fb.emoji);
        await ctx.send.to(
          chatId,
          {
            text: fb.text
          },
          {
            quoted: msg
          }
        );
        return true;
      }
    } catch (e) {
      console.error("[LENGKAPI KALIMAT BEFORE ERROR]:", e.message);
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
        if (app.db.lengkapiKalimat[chatId]) {
          const session = app.db.lengkapiKalimat[chatId];
          const completedSentence = session.pertanyaan.replaceAll(
            /_{2,}/g,
            `*${session.jawaban.toUpperCase()}*`
          );
          delete app.db.lengkapiKalimat[chatId];
          saveDB();
          const revealCanvasHtml = buildLengkapiKalimatCanvasHtml(
            session.pertanyaan,
            session.jawaban.toUpperCase(),
            "REVEALED"
          );
          const { buffer, url } = await renderHtmlToImage(revealCanvasHtml);
          const surrenderText = `Hi ${userName}!
Permainan telah dihentikan oleh pemain.

–  *S U R R E N D E R*

┌  ◦  *Jawaban Asli* : ${session.jawaban.toUpperCase()}
└  ◦  *Kalimat Lengkap* : "${completedSentence}"

_Gunakan perintah \`${prefix}lengkapikalimat\` untuk memulai game baru._`;
          if (buffer || url) {
            return await ctx.send.to(
              chatId,
              {
                image: buffer || {
                  url
                },
                caption: surrenderText
              },
              {
                quoted: msg
              }
            );
          }
          return await ctx.send.to(
            chatId,
            {
              text: surrenderText
            },
            {
              quoted: msg
            }
          );
        }
        return ctx.fail("Tidak ada sesi Lengkapi Kalimat yang sedang aktif.");
      }
      if (rawText.includes("clue") || rawText.includes("bantuan") || rawText.includes("hint")) {
        if (!app.db.lengkapiKalimat[chatId]) {
          return ctx.fail(
            `Tidak ada game aktif. Mulai game baru dengan mengetik *${prefix}lengkapikalimat*`
          );
        }
        const session = app.db.lengkapiKalimat[chatId];
        const clueText = generateClue(session.jawaban);
        const clueMsg = `Hi ${userName}!
Berikut petunjuk huruf untuk melengkapi kata rumpang.

–  *H I N T  C L U E*

┌  ◦  *Pertanyaan* : "${session.pertanyaan}"
└  ◦  *Clue* : [ ${clueText} ] (${session.jawaban.length} Karakter)

_Balas langsung pesan ini dengan kata yang tepat!_`;
        return await sendNeoxrLengkapi(sock, ctx, chatId, session, clueMsg, msg, prefix);
      }
      if (app.db.lengkapiKalimat[chatId]) {
        const session = app.db.lengkapiKalimat[chatId];
        const clueText = generateClue(session.jawaban);
        const activeMsg = `Hi ${userName}!
Masih ada kuis Lengkapi Kalimat yang sedang berjalan.

–  *A C T I V E  G A M E*

┌  ◦  *Pertanyaan* : "${session.pertanyaan}"
└  ◦  *Clue* : [ ${clueText} ] (${session.jawaban.length} Karakter)

_Balas pesan kuis sebelumnya langsung untuk menjawab._`;
        return await sendNeoxrLengkapi(sock, ctx, chatId, session, activeMsg, msg, prefix);
      }
      await ctx.react("⏳");
      const { data } = await axios.get(API_URL, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
        },
        timeout: 3e4
      });
      if (!data || !data.pertanyaan || !data.jawaban) {
        await ctx.react("❌");
        return ctx.fail("Gagal memuat kuis Lengkapi Kalimat dari server. Silakan coba lagi.");
      }
      const TIMEOUT_SECONDS = 120;
      app.db.lengkapiKalimat[chatId] = {
        pertanyaan: String(data.pertanyaan).trim(),
        jawaban: String(data.jawaban).trim(),
        msgIds: [],
        questionMsgId: null,
        startTime: Date.now(),
        expireTime: Date.now() + TIMEOUT_SECONDS * 1e3
      };
      saveDB();
      setTimeout(async () => {
        initDB();
        if (
          app.db.lengkapiKalimat[chatId] &&
          Date.now() >= app.db.lengkapiKalimat[chatId].expireTime
        ) {
          const activeSession = app.db.lengkapiKalimat[chatId];
          const completed = activeSession.pertanyaan.replaceAll(
            /_{2,}/g,
            `*${activeSession.jawaban.toUpperCase()}*`
          );
          delete app.db.lengkapiKalimat[chatId];
          saveDB();
          const timeoutCanvasHtml = buildLengkapiKalimatCanvasHtml(
            activeSession.pertanyaan,
            activeSession.jawaban.toUpperCase(),
            "TIMEOUT"
          );
          const { buffer, url } = await renderHtmlToImage(timeoutCanvasHtml);
          const timeoutText = `Hi All!
Waktu menjawab kuis Lengkapi Kalimat telah habis! ⌛

–  *T I M E  O U T*

┌  ◦  *Jawaban Asli* : ${activeSession.jawaban.toUpperCase()}
└  ◦  *Kalimat Lengkap* : "${completed}"

_Ketik \`${prefix}lengkapikalimat\` untuk bermain lagi!_`;
          if (buffer || url) {
            await ctx.send.to(
              chatId,
              {
                image: buffer || {
                  url
                },
                caption: timeoutText
              },
              { quoted: lastSent() }
            );
          } else {
            await ctx.send.to(
              chatId,
              {
                text: timeoutText
              },
              { quoted: lastSent() }
            );
          }
        }
      }, TIMEOUT_SECONDS * 1e3);
      const clueText = generateClue(app.db.lengkapiKalimat[chatId].jawaban);
      const displayClueLetters = getRawDisplayClue(app.db.lengkapiKalimat[chatId].jawaban);
      const canvasHtml = buildLengkapiKalimatCanvasHtml(
        app.db.lengkapiKalimat[chatId].pertanyaan,
        displayClueLetters,
        "QUESTION"
      );
      const { buffer: cardBuffer, url: cardUrl } = await renderHtmlToImage(canvasHtml);
      const questionMsg = `Hi Survivors!
Lengkapilah kata rumpang pada kalimat/peribahasa berikut.

–  *Q U E S T I O N*

"${app.db.lengkapiKalimat[chatId].pertanyaan}"

–  *G A M E  I N F O*

┌  ◦  *Clue* : [ ${clueText} ] (${app.db.lengkapiKalimat[chatId].jawaban.length} Karakter)
│  ◦  *Timeout* : ${TIMEOUT_SECONDS} Detik
└  ◦  *Reward* : +Rp 3.500 | +100 EXP

_Balas (reply) pesan ini langsung dengan kata yang tepat!_`;
      await sendNeoxrLengkapi(
        sock,
        ctx,
        chatId,
        app.db.lengkapiKalimat[chatId],
        questionMsg,
        msg,
        prefix,
        cardBuffer,
        cardUrl
      );
      await ctx.react("🤔");
    } catch (error) {
      console.error("[Lengkapi Kalimat Error]:", error);
      await ctx.react("❌");
      const errMsg =
        error.response?.data?.message ||
        error.response?.data?.error ||
        (typeof error.response?.data === "string" ? error.response.data : null) ||
        error.message;
      ctx.fail(`Lengkapi Kalimat Error: ${errMsg}`);
    }
  }
};
