import axios from "axios";
import { lastSent } from "@/core/scope.js";

import { normalizeText, saveDB } from "@/helper/utils/util.js";
import { renderHtml } from "@/render/index.js";
import { wrongFeedback } from "@/ui/game-feedback.js";
import { render as htmlFile } from "@data/html/index.js";

const API_URL = `${app.config?.api?.wudysoft}/api/game/tebak-lagu/v2`;
function renderHtmlToImage(html) {
  return renderHtml(html);
}

function buildTebakLaguHtml(options = {}, clue = "", status = "NOW PLAYING", answerTitle = "") {
  const botName = app.config?.name || "bot-zapo";
  const isCorrect = status === "CORRECT";
  const isTimeout = status === "TIMEOUT" || status === "REVEALED";
  const statusColor = isCorrect ? "#10b981" : isTimeout ? "#ef4444" : "#ec4899";
  const statusLabel = isCorrect ? "TEBAKAN TEPAT" : isTimeout ? "TERBONGKAR" : "TEBAK JUDUL LAGU";
  const optKeys = ["A", "B", "C", "D"];
  const optionsHtml = optKeys
    .map(k => {
      const text = options[k] || "-";
      const isAns = answerTitle && text.toLowerCase().includes(answerTitle.toLowerCase());
      return `
      <div class="opt-tile ${isAns ? "solved-tile" : ""}">
        <div class="opt-badge">${k}</div>
        <div class="opt-name">${text}</div>
      </div>
    `;
    })
    .join("");
  return htmlFile("game/tebak-lagu", { statusColor, statusLabel, clue, optionsHtml, botName });
}

function initDB(jid = null, name = "") {
  if (!app.db) app.db = {};
  if (!app.db.user) app.db.user = {};
  if (!app.db.tebakLagu) app.db.tebakLagu = {};
  if (jid && !app.db.user[jid]) {
    app.db.user[jid] = {
      name: name || "",
      money: 1e4,
      exp: 0
    };
  }
}

async function fetchAudio(url) {
  if (!url || typeof url !== "string" || !/^https?:\/\//i.test(url)) return null;
  try {
    const res = await axios.get(url, {
      responseType: "arraybuffer",
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
      },
      timeout: 2e4
    });
    if (res.data) return Buffer.from(res.data);
  } catch (err) {
    console.error("[Fetch Audio Error]:", err.message);
  }
  return null;
}
export default {
  name: "tebaklagu",
  aliases: ["kuislagu", "guessthesong"],
  description:
    "Game kuis tebak judul lagu dari potongan audio dengan visual canvas realistis bertema Neoxr",
  category: "Game",
  limit: true,
  example: "tebaklagu",
  async before({ msg, sock, ctx }) {
    try {
      const chatId = ctx?.id || msg?.key?.remoteJid;
      if (!chatId) return;
      initDB();
      if (!app.db.tebakLagu[chatId]) return;
      const isFromMe = Boolean(msg?.key?.fromMe || ctx?.isFromMe);
      if (isFromMe) return;
      const session = app.db.tebakLagu[chatId];
      if (Date.now() > session.expireTime) {
        delete app.db.tebakLagu[chatId];
        saveDB();
        return;
      }
      const quotedStanzaId =
        ctx?.quoted?.id || msg?.message?.extendedTextMessage?.contextInfo?.stanzaId;
      const isReplyingToQuiz =
        quotedStanzaId &&
        (quotedStanzaId === session.questionMsgId || quotedStanzaId === session.audioMsgId);
      if (!isReplyingToQuiz) return;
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
      const correctKey = normalizeText(session.key);
      const correctAnswer = normalizeText(session.answer);
      const isCorrect =
        cleanUser === correctKey ||
        cleanUser === `opsi ${correctKey}` ||
        cleanUser === `pilihan ${correctKey}` ||
        cleanUser === correctAnswer ||
        cleanUser.includes(correctAnswer) ||
        (correctAnswer.includes(cleanUser) && cleanUser.length >= correctAnswer.length * 0.6);
      if (isCorrect) {
        const duration = ((Date.now() - session.startTime) / 1e3).toFixed(1);
        const senderName = ctx?.pushname || ctx?.pushName || "Pemain Cerdas";
        const senderJid = ctx?.sender;
        delete app.db.tebakLagu[chatId];
        if (senderJid) {
          initDB(senderJid, senderName);
          app.db.user[senderJid].exp = (app.db.user[senderJid].exp || 0) + 300;
        }
        saveDB();
        if (typeof ctx?.react === "function") await ctx.react("🎉");
        const winCanvasHtml = buildTebakLaguHtml(
          session.options,
          session.answer,
          "CORRECT",
          session.answer
        );
        const { buffer, url } = await renderHtmlToImage(winCanvasHtml);
        const winMessage = `Hi ${senderName}!
Tebakan judul lagumu tepat sekali!

–  *C O N G R A T U L A T I O N S*

┌  ◦  *Player* : ${senderName}
│  ◦  *Judul Lagu* : ${session.answer} (Opsi ${session.key})
│  ◦  *Durasi Menjawab* : ${duration}s
└  ◦  *Reward* : +300 EXP

_Ketik \`${ctx?.prefix || "."}tebaklagu\` untuk memainkan musik lainnya!_`;
        if (buffer || url) {
          await ctx.send.to(
            chatId,
            {
              image: buffer || {
                url
              },
              caption: winMessage,
              mentions: senderJid ? [senderJid] : []
            },
            {
              quoted: msg
            }
          );
        } else {
          await ctx.send.to(
            chatId,
            {
              text: winMessage,
              mentions: senderJid ? [senderJid] : []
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
          answer: session.answer,
          kind: "choice",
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
      console.error("[TEBAK LAGU BEFORE HANDLER ERROR]:", e.message);
    }
  },
  async execute({ sock, ctx, msg }) {
    try {
      const rawText = (ctx.query ?? ctx.text ?? "").trim().toLowerCase();
      const prefix = ctx.prefix || ".";
      const chatId = ctx.id;
      const botName = app.config?.name || "bot-zapo";
      const botFooter = `${app.config?.footer || botName}`;
      const userName = ctx.pushname || ctx.pushName || ctx.sender.split("@")[0];
      initDB();
      if (app.db.tebakLagu[chatId]) {
        const session = app.db.tebakLagu[chatId];
        if (rawText.includes("--clue") || rawText.includes("--hint") || rawText.includes("hint")) {
          const hintButtons = [
            {
              name: "quick_reply",
              buttonParamsJson: JSON.stringify({
                display_text: "🏳️ Menyerah",
                id: `${prefix}tebaklagu --nyerah`
              })
            }
          ];
          const hintBody = `Hi ${userName}!
Berikut petunjuk untuk lagu yang sedang diputar.

–  *H I N T  C L U E*

┌  ◦  *Petunjuk Huruf* : ${session.clue}
└  ◦  *Tips* : Dengarkan potongan vokal atau melodi pada audio terlampir

_Balas pesan soal/audio ini langsung dengan pilihan opsi (A / B / C / D)!_`;
          return await ctx.send.cta(hintBody, botFooter, hintButtons, {
            title: `✦ ${botName} • Hint Tebak Lagu ✦`,
            quoted: msg
          });
        }
        if (
          rawText.includes("--nyerah") ||
          rawText.includes("--surrender") ||
          rawText.includes("nyerah")
        ) {
          const answer = session.answer;
          const key = session.key;
          delete app.db.tebakLagu[chatId];
          saveDB();
          const revealCanvasHtml = buildTebakLaguHtml(session.options, answer, "REVEALED", answer);
          const { buffer, url } = await renderHtmlToImage(revealCanvasHtml);
          const surrenderText = `Hi ${userName}!
Permainan Tebak Lagu telah dihentikan.

–  *S U R R E N D E R*

┌  ◦  *Judul Lagu Asli* : ${answer}
└  ◦  *Opsi Tepat* : Opsi [ ${key} ]

_Gunakan perintah \`${prefix}tebaklagu\` untuk mencoba lagu baru._`;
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
        const activeWarningBody = `Hi ${userName}!
Masih ada kuis Tebak Lagu yang sedang berjalan di chat ini.

–  *A C T I V E  G A M E*

┌  ◦  *Clue* : ${session.clue}
└  ◦  *Cara Jawab* : Balas pesan soal/audio dengan huruf A / B / C / D

_Gunakan tombol di bawah jika kamu memerlukan bantuan petunjuk atau ingin menyerah._`;
        const activeButtons = [
          {
            name: "quick_reply",
            buttonParamsJson: JSON.stringify({
              display_text: "💡 Minta Petunjuk",
              id: `${prefix}tebaklagu --hint`
            })
          },
          {
            name: "quick_reply",
            buttonParamsJson: JSON.stringify({
              display_text: "🏳️ Menyerah",
              id: `${prefix}tebaklagu --nyerah`
            })
          }
        ];
        return await ctx.send.cta(activeWarningBody, botFooter, activeButtons, {
          title: `✦ ${botName} • Tebak Lagu ✦`,
          quoted: msg
        });
      }
      await ctx.react("⏳");
      const { data } = await axios.get(API_URL, {
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
        },
        timeout: 3e4
      });
      if (!data || data.status !== 200 || !data.audio) {
        await ctx.react("❌");
        return ctx.fail("Gagal memuat kuis tebak lagu dari server. Silakan coba lagi.");
      }
      const answer = data.answer || "";
      const rawAudioUrl = data.audio || "";
      const underlineClue = data.hint?.underline || answer.replaceAll(/[a-zA-Z0-9]/g, "_ ");
      const correctKey = data.details?.key || "A";
      const options = data.details?.options || {};
      const TIMEOUT_SECONDS = 120;
      const optionRows = Object.keys(options).map(optKey => ({
        title: `[${optKey}] ${options[optKey]}`.slice(0, 24),
        id: `${optKey}`,
        description: `Pilih opsi [${optKey}] ${options[optKey]}`.slice(0, 60)
      }));
      const canvasHtml = buildTebakLaguHtml(options, underlineClue, "NOW PLAYING");
      const { buffer: cardBuffer, url: cardUrl } = await renderHtmlToImage(canvasHtml);
      const bodyText = `Hi Survivors!
Dengarkan cuplikan audio musik yang dikirim dan tebak judulnya!

–  *T E B A K  L A G U*

┌  ◦  *Timeout* : ${TIMEOUT_SECONDS} Detik
│  ◦  *Petunjuk Huruf* : ${underlineClue}
└  ◦  *Reward* : +300 EXP

–  *P I L I H A N  J A W A B A N*

┌  ◦  *A.* ${options.A || "-"}
│  ◦  *B.* ${options.B || "-"}
│  ◦  *C.* ${options.C || "-"}
└  ◦  *D.* ${options.D || "-"}

_Balas (reply) pesan soal atau audio VN ini dengan huruf A, B, C, atau D!_`;
      const buttons = [
        {
          name: "single_select",
          buttonParamsJson: JSON.stringify({
            title: "🎯 PILIH JAWABAN",
            sections: [
              {
                title: `${botName} • PILIHAN JUDUL LAGU`,
                rows: optionRows
              }
            ]
          })
        },
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "💡 Minta Petunjuk",
            id: `${prefix}tebaklagu --hint`
          })
        },
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "🏳️ Menyerah",
            id: `${prefix}tebaklagu --nyerah`
          })
        }
      ];
      const ctaOptions = {
        image:
          cardBuffer ||
          (cardUrl
            ? {
                url: cardUrl
              }
            : null),
        title: `✦ ${botName} • Tebak Lagu ✦`,
        params: {
          bottom_sheet: {
            in_thread_buttons_limit: 3,
            divider_indices: [1],
            list_title: `${botName} • Opsi Lagu`,
            button_title: "🎯 Pilih Judul Lagu"
          }
        },
        contextInfo: {
          mentionedJid: [ctx?.sender].filter(Boolean),
          forwardingScore: 999,
          isForwarded: true
        },
        quoted: msg
      };
      let sentMsg = null;
      if (typeof ctx.send.cta === "function") {
        sentMsg = await ctx.send.cta(bodyText, botFooter, buttons, ctaOptions);
      } else if (cardBuffer || cardUrl) {
        sentMsg = await ctx.send.to(
          chatId,
          {
            image: cardBuffer || {
              url: cardUrl
            },
            caption: `${bodyText}\n\n_${botFooter}_`
          },
          {
            quoted: msg
          }
        );
      } else {
        sentMsg = await ctx.reply(bodyText, {
          quoted: msg
        });
      }
      const questionMsgId = sentMsg?.key?.id;
      const audioBuffer = await fetchAudio(rawAudioUrl);
      let sentAudioMsg = null;
      if (audioBuffer) {
        sentAudioMsg = await ctx.send.to(
          chatId,
          {
            audio: audioBuffer,
            mimetype: "audio/mp4",
            ptt: true
          },
          {
            quoted: sentMsg || msg
          }
        );
      }
      app.db.tebakLagu[chatId] = {
        questionMsgId,
        audioMsgId: sentAudioMsg?.key?.id || null,
        answer: answer.trim(),
        key: correctKey.trim(),
        clue: underlineClue,
        options,
        startTime: Date.now(),
        expireTime: Date.now() + TIMEOUT_SECONDS * 1e3
      };
      saveDB();
      setTimeout(async () => {
        initDB();
        if (app.db.tebakLagu[chatId] && Date.now() >= app.db.tebakLagu[chatId].expireTime) {
          const current = app.db.tebakLagu[chatId];
          delete app.db.tebakLagu[chatId];
          saveDB();
          const timeoutCanvasHtml = buildTebakLaguHtml(
            current.options,
            current.answer,
            "TIMEOUT",
            current.answer
          );
          const { buffer, url } = await renderHtmlToImage(timeoutCanvasHtml);
          const timeoutMsg = `Hi All!
Waktu menjawab kuis Tebak Lagu telah habis! ⌛

–  *T I M E  O U T*

┌  ◦  *Judul Lagu Asli* : ${current.answer}
└  ◦  *Opsi Tepat* : Opsi [ ${current.key} ]

_Gunakan perintah \`${prefix}tebaklagu\` untuk memainkan musik lainnya!_`;
          if (buffer || url) {
            await ctx.send.to(
              chatId,
              {
                image: buffer || {
                  url
                },
                caption: timeoutMsg
              },
              { quoted: lastSent() }
            );
          } else {
            await ctx.send.to(
              chatId,
              {
                text: timeoutMsg
              },
              { quoted: lastSent() }
            );
          }
        }
      }, TIMEOUT_SECONDS * 1e3);
      await ctx.react("🎵");
    } catch (error) {
      console.error("[Tebak Lagu Error]:", error);
      await ctx.react("❌");
      const errMsg =
        error.response?.data?.message ||
        error.response?.data?.error ||
        (typeof error.response?.data === "string" ? error.response.data : null) ||
        error.message;
      ctx.fail(`Tebak Lagu Error: ${errMsg}`);
    }
  }
};
