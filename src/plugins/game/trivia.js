import axios from "axios";
import { lastSent } from "@/core/scope.js";

import { normalizeText, saveDB } from "@/helper/utils/util.js";
import { renderHtml } from "@/render/index.js";
import { wrongFeedback } from "@/ui/game-feedback.js";
import { render as htmlFile } from "@data/html/index.js";

const API_URL = `${app.config?.api?.wudysoft}/api/game/trivia-maker`;
const QUESTION_TIMEOUT = 45;
const PRESET_TOPICS = [
  {
    id: "tech",
    name: "💻 Teknologi & Komputer",
    desc: "Software, hardware, internet, & AI"
  },
  {
    id: "anime",
    name: "🎌 Anime & Manga",
    desc: "Kuis anime, manga, & karakter populer"
  },
  {
    id: "science",
    name: "🔬 Sains & Pengetahuan Alam",
    desc: "Fisika, kimia, biologi, & antariksa"
  },
  {
    id: "gaming",
    name: "🎮 Video Games",
    desc: "Konsol, PC, mobile, esports, & sejarah"
  },
  {
    id: "history",
    name: "📜 Sejarah Dunia & Indonesia",
    desc: "Peristiwa bersejarah, tokoh, & perang"
  },
  {
    id: "geography",
    name: "🌍 Geografi & Negara",
    desc: "Ibukota, bendera, landmark, & peta dunia"
  },
  {
    id: "movies",
    name: "🎬 Film & Sinema",
    desc: "Hollywood, Marvel, DC, & box office"
  },
  {
    id: "music",
    name: "🎵 Musik & Musisi",
    desc: "Genre musik, band legendaris, & lagu hits"
  },
  {
    id: "sports",
    name: "⚽ Olahraga & Atlet",
    desc: "Sepak bola, basket, bulu tangkis, & F1"
  },
  {
    id: "general",
    name: "🌐 Pengetahuan Umum",
    desc: "Fakta unik & wawasan umum dunia"
  }
];
function renderHtmlToImage(html) {
  return renderHtml(html);
}

function buildTriviaHtml(topic, qIndex, totalQ, q, status = "QUESTION") {
  const botName = app.config?.name || "bot-zapo";
  const isCorrect = status === "CORRECT";
  const isTimeout = status === "TIMEOUT" || status === "REVEALED";
  const statusColor = isCorrect ? "#10b981" : isTimeout ? "#ef4444" : "#8b5cf6";
  const statusLabel = isCorrect ? "TEPAT SEKALI" : isTimeout ? "WAKTU HABIS" : "TRIVIA ARENA";
  const cleanAns = normalizeText(q.correctAnswer);
  const isAnsA = isCorrect || isTimeout ? normalizeText(q.optionA) === cleanAns : false;
  const isAnsB = isCorrect || isTimeout ? normalizeText(q.optionB) === cleanAns : false;
  const isAnsC = isCorrect || isTimeout ? normalizeText(q.optionC) === cleanAns : false;
  const isAnsD = isCorrect || isTimeout ? normalizeText(q.optionD) === cleanAns : false;
  return htmlFile("game/trivia", { statusColor, statusLabel, topic, qIndex, totalQ, q, isAnsA, isAnsB, isAnsC, isAnsD, QUESTION_TIMEOUT, botName });
}

function initDB(jid = null, name = "") {
  if (!app.db) app.db = {};
  if (!app.db.user) app.db.user = {};
  if (!app.db.trivia) app.db.trivia = {};
  if (jid && !app.db.user[jid]) {
    app.db.user[jid] = {
      name: name || "",
      money: 1e4,
      exp: 0
    };
  }
}

function getCorrectLetter(q) {
  const cleanAns = normalizeText(q.correctAnswer);
  if (normalizeText(q.optionA) === cleanAns) return "A";
  if (normalizeText(q.optionB) === cleanAns) return "B";
  if (normalizeText(q.optionC) === cleanAns) return "C";
  if (normalizeText(q.optionD) === cleanAns) return "D";
  return "A";
}

function formatTriviaBody(session) {
  const q = session.questions[session.currentIndex];
  const qNum = session.currentIndex + 1;
  const totalQ = session.questions.length;
  return `Hi Survivors!
Jawab kuis trivia pilihan ganda berikut bersama anggota grup.

–  *T R I V I A  Q U I Z*

┌  ◦  *Topik* : ${(session.topic || "General").toUpperCase()}
│  ◦  *Progress* : Soal ${qNum} / ${totalQ}
│  ◦  *Timeout* : ${QUESTION_TIMEOUT} Detik
└  ◦  *Reward* : +Rp 2.500 | +100 EXP

–  *Q U E S T I O N*

"${q.question}"

–  *O P T I O N S*

┌  ◦  *A.* ${q.optionA}
│  ◦  *B.* ${q.optionB}
│  ◦  *C.* ${q.optionC}
└  ◦  *D.* ${q.optionD}

_Pilih opsi dari menu di bawah atau balas langsung dengan huruf (A / B / C / D)!_`;
}
async function sendTopicSelectionMenu(sock, ctx, chatId, quotedMsg, prefix = ".") {
  const botName = app.config?.name || "bot-zapo";
  const botFooter = `${app.config?.footer || botName}`;
  const bannerImage =
    app.config?.media?.banner1 ||
    app.config?.media?.banner2 ||
    "https://files.catbox.moe/g2e6i5.jpg";
  const senderNum = (ctx.sender || "").split("@")[0];
  const topicRows = PRESET_TOPICS.map(t => ({
    title: t.name,
    id: `${prefix}trivia ${t.id}`,
    description: t.desc
  }));
  const bodyText = `Hi @${senderNum}!
Silakan tentukan topik kuis trivia yang ingin kamu mainkan bersama anggota grup.

–  *T R I V I A  T O P I C*

┌  ◦  *Format* : ${prefix}trivia <topik>
└  ◦  *Contoh* : ${prefix}trivia Marvel

_Pilih salah satu topik populer melalui menu di bawah atau ketik topik kustommu!_`;
  const buttons = [
    {
      name: "single_select",
      buttonParamsJson: JSON.stringify({
        title: "📚 DAFTAR TOPIK KUIS",
        sections: [
          {
            title: `${botName} • Kategori Trivia Populer`,
            rows: topicRows
          }
        ]
      })
    }
  ];
  const options = {
    image: bannerImage,
    title: `✦ ${botName} • Pilihan Topik Trivia ✦`,
    params: {
      bottom_sheet: {
        in_thread_buttons_limit: 1,
        divider_indices: [1],
        list_title: `${botName} • Pilihan Topik`,
        button_title: "📚 Pilih Topik"
      }
    },
    contextInfo: {
      mentionedJid: [ctx.sender],
      forwardingScore: 999,
      isForwarded: true
    },
    quoted: quotedMsg || undefined
  };
  if (typeof ctx?.send?.cta === "function" && chatId === ctx.id) {
    return await ctx.send.cta(bodyText, botFooter, buttons, options);
  }
  return await ctx.send.to(
    chatId,
    {
      text: bodyText,
      mentions: [ctx.sender]
    },
    {
      quoted: quotedMsg
    }
  );
}
async function sendTriviaCtaMsg(
  sock,
  ctx,
  chatId,
  session,
  quotedMsg,
  prefix = ".",
  imageBuffer = null,
  imageUrl = null
) {
  const botName = app.config?.name || "bot-zapo";
  const botFooter = `${app.config?.footer || botName}`;
  const q = session.questions[session.currentIndex];
  const qNum = session.currentIndex + 1;
  const bodyText = formatTriviaBody(session);
  const answerRows = [
    {
      title: `🅰️ Opsi A: ${q.optionA.slice(0, 30)}`,
      id: `A`,
      description: `Pilih [A] ${q.optionA.slice(0, 45)}`
    },
    {
      title: `🅱️ Opsi B: ${q.optionB.slice(0, 30)}`,
      id: `B`,
      description: `Pilih [B] ${q.optionB.slice(0, 45)}`
    },
    {
      title: `🅲️ Opsi C: ${q.optionC.slice(0, 30)}`,
      id: `C`,
      description: `Pilih [C] ${q.optionC.slice(0, 45)}`
    },
    {
      title: `🅳️ Opsi D: ${q.optionD.slice(0, 30)}`,
      id: `D`,
      description: `Pilih [D] ${q.optionD.slice(0, 45)}`
    },
    {
      title: `🏳️ Menyerah`,
      id: `${prefix}trivia --nyerah`,
      description: `Hentikan sesi kuis trivia saat ini`
    }
  ];
  const buttons = [
    {
      name: "single_select",
      buttonParamsJson: JSON.stringify({
        title: `🔘 PILIH JAWABAN (${qNum}/${session.questions.length})`,
        sections: [
          {
            title: `${botName} • Soal #${qNum}`,
            rows: answerRows
          }
        ]
      })
    },
    {
      name: "quick_reply",
      buttonParamsJson: JSON.stringify({
        display_text: "🏳️ Menyerah",
        id: `${prefix}trivia --nyerah`
      })
    }
  ];
  const mediaSource =
    imageBuffer ||
    (imageUrl
      ? {
          url: imageUrl
        }
      : app.config?.media?.banner1 || "https://files.catbox.moe/g2e6i5.jpg");
  const options = {
    image: mediaSource,
    title: `✦ ${botName} • Trivia Quiz #${qNum} ✦`,
    params: {
      bottom_sheet: {
        in_thread_buttons_limit: 1,
        divider_indices: [1],
        list_title: `${botName} • Trivia Quiz`,
        button_title: "🔘 Jawab Kuis"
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
      sentMsg = await ctx.send.cta(bodyText, botFooter, buttons, options);
    } catch (e) {
      console.error("[Trivia sendCta Error]:", e.message);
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
          caption: bodyText,
          footer: botFooter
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
          caption: `${bodyText}\n\n_${botFooter}_`
        },
        {
          quoted: quotedMsg
        }
      );
    } else {
      sentMsg = await ctx.send.to(
        chatId,
        {
          text: `${bodyText}\n\n_${botFooter}_`
        },
        {
          quoted: quotedMsg
        }
      );
    }
  }
  if (sentMsg?.key?.id) {
    if (!Array.isArray(session.msgIds)) session.msgIds = [];
    if (!session.msgIds.includes(sentMsg.key.id)) {
      session.msgIds.push(sentMsg.key.id);
    }
    session.questionMsgId = sentMsg.key.id;
    session.expireTime = Date.now() + QUESTION_TIMEOUT * 1e3;
    saveDB();
  }
  return sentMsg;
}
async function nextTriviaQuestion(sock, ctx, chatId, session, prefix = ".") {
  session.currentIndex++;
  if (session.currentIndex >= session.questions.length) {
    const scores = session.scores || {};
    delete app.db.trivia[chatId];
    saveDB();
    const sortedPlayers = Object.entries(scores).sort((a, b) => b[1].score - a[1].score);
    const mentions = [];
    let scoreRows = "";
    if (sortedPlayers.length) {
      sortedPlayers.forEach(([jid, data], idx) => {
        const isLast = idx === sortedPlayers.length - 1;
        const branch = isLast ? "└" : "│";
        mentions.push(jid);
        scoreRows += `${branch}  ◦  *${idx + 1}.* @${jid.split("@")[0]} (${data.correct} Benar • ${data.score} Poin)\n`;
      });
    } else {
      scoreRows = `└  ◦  _Tidak ada pemain yang berhasil menjawab._\n`;
    }
    const scoreboard = `Hi Survivors!
Kuis trivia telah selesai seluruhnya! 🏆

–  *F I N A L  S C O R E B O A R D*

${scoreRows}
_Terima kasih telah berpartisipasi! Ketik \`${prefix}trivia\` untuk memulai topik baru._`;
    return await ctx.send.to(chatId, {
      text: scoreboard.trim(),
      mentions
    });
  }
  session.expireTime = Date.now() + QUESTION_TIMEOUT * 1e3;
  saveDB();
  setTimeout(async () => {
    initDB();
    const activeSession = app.db.trivia[chatId];
    if (activeSession && Date.now() >= activeSession.expireTime) {
      const currentQ = activeSession.questions[activeSession.currentIndex];
      const correctLtr = getCorrectLetter(currentQ);
      const timeoutCanvasHtml = buildTriviaHtml(
        activeSession.topic,
        activeSession.currentIndex + 1,
        activeSession.questions.length,
        currentQ,
        "TIMEOUT"
      );
      const { buffer, url } = await renderHtmlToImage(timeoutCanvasHtml);
      const timeoutMsg = `Hi All!
Waktu menjawab soal #${activeSession.currentIndex + 1} telah habis! ⌛

–  *T I M E  O U T*

┌  ◦  *Soal* : #${activeSession.currentIndex + 1}
└  ◦  *Kunci Jawaban* : [${correctLtr}] ${currentQ.correctAnswer}

_Memuat pertanyaan berikutnya..._`;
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
      await nextTriviaQuestion(sock, ctx, chatId, activeSession, prefix);
    }
  }, QUESTION_TIMEOUT * 1e3);
  const currentQ = session.questions[session.currentIndex];
  const canvasHtml = buildTriviaHtml(
    session.topic,
    session.currentIndex + 1,
    session.questions.length,
    currentQ,
    "QUESTION"
  );
  const { buffer: cardBuffer, url: cardUrl } = await renderHtmlToImage(canvasHtml);
  await sendTriviaCtaMsg(sock, ctx, chatId, session, null, prefix, cardBuffer, cardUrl);
}
export default {
  name: "trivia",
  aliases: ["triviakuis", "kuistrivia", "triviamaker", "quiz"],
  description: "Game kuis trivia pilihan ganda interaktif dengan canvas realistis bertema Neoxr",
  category: "Game",
  group: true,
  limit: true,
  example: "trivia tech atau trivia anime",
  async before({ msg, sock, ctx }) {
    try {
      const chatId = ctx?.id || msg?.key?.remoteJid;
      if (!chatId) return;
      initDB();
      if (!app.db.trivia[chatId]) return;
      const isFromMe = Boolean(msg?.key?.fromMe || ctx?.isFromMe);
      if (isFromMe) return;
      const session = app.db.trivia[chatId];
      if (Date.now() > session.expireTime) return;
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
      const cleanInput = normalizeText(userText);
      if (!cleanInput) return;
      const currentQ = session.questions[session.currentIndex];
      const correctLetter = getCorrectLetter(currentQ);
      const correctText = normalizeText(currentQ.correctAnswer);
      const isCorrect =
        cleanInput === correctLetter.toLowerCase() ||
        cleanInput === correctText ||
        (cleanInput.length >= 4 && correctText.includes(cleanInput));
      const senderName = ctx?.pushName || ctx?.pushname || "Pemain Cerdas";
      const senderJid = ctx?.sender || msg?.key?.participant;
      if (isCorrect) {
        session.scores = session.scores || {};
        session.scores[senderJid] = session.scores[senderJid] || {
          name: senderName,
          score: 0,
          correct: 0
        };
        session.scores[senderJid].score += 100;
        session.scores[senderJid].correct += 1;
        if (senderJid) {
          initDB(senderJid, senderName);
          app.db.user[senderJid].exp = (Number(app.db.user[senderJid].exp) || 0) + 100;
          app.db.user[senderJid].money = (Number(app.db.user[senderJid].money) || 0) + 2500;
        }
        saveDB();
        if (typeof ctx?.react === "function") await ctx.react("✅");
        const winNotif = `Hi ${senderName}!
Tebakanmu tepat sekali! (+Rp 2.500 | +100 EXP)

–  *C O R R E C T  A N S W E R*

┌  ◦  *Penebak* : @${senderJid.split("@")[0]}
└  ◦  *Jawaban Tepat* : [ ${correctLetter} ] ${currentQ.correctAnswer}`;
        await ctx.send.to(
          chatId,
          {
            text: winNotif,
            mentions: [senderJid]
          },
          {
            quoted: msg
          }
        );
        await nextTriviaQuestion(sock, ctx, chatId, session, ctx?.prefix || ".");
        return true;
      } else {
        const fb = wrongFeedback({
          chatId,
          sender: senderJid,
          guess: userText,
          answer: currentQ.correctAnswer,
          kind: "choice",
          name: senderName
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
      console.error("[TRIVIA BEFORE ERROR]:", e.message);
    }
  },
  async execute({ sock, ctx, msg }) {
    try {
      const isGroup = Boolean(ctx?.isGroup || ctx?.id?.endsWith("@g.us"));
      if (!isGroup) {
        return ctx.msg("group");
      }
      const rawText = (ctx.query ?? ctx.text ?? "").trim();
      const prefix = ctx.prefix || ".";
      const userName = ctx.pushName || ctx.pushname || ctx.sender.split("@")[0];
      const chatId = ctx.id;
      initDB();
      if (
        rawText.includes("nyerah") ||
        rawText.includes("surrender") ||
        rawText.includes("end") ||
        rawText.includes("stop")
      ) {
        if (app.db.trivia[chatId]) {
          const session = app.db.trivia[chatId];
          const currentQ = session.questions[session.currentIndex];
          const correctLtr = getCorrectLetter(currentQ);
          delete app.db.trivia[chatId];
          saveDB();
          const surrenderCanvasHtml = buildTriviaHtml(
            session.topic,
            session.currentIndex + 1,
            session.questions.length,
            currentQ,
            "REVEALED"
          );
          const { buffer, url } = await renderHtmlToImage(surrenderCanvasHtml);
          const surrenderMsg = `Hi ${userName}!
Sesi kuis trivia telah dihentikan.

–  *S U R R E N D E R*

┌  ◦  *Soal Terakhir* : #${session.currentIndex + 1}
│  ◦  *Jawaban Asli* : [${correctLtr}] ${currentQ.correctAnswer}
└  ◦  *Status* : Permainan Diakhiri

_Ketik \`${prefix}trivia\` untuk memulai topik baru._`;
          if (buffer || url) {
            return await ctx.send.to(
              chatId,
              {
                image: buffer || {
                  url
                },
                caption: surrenderMsg
              },
              {
                quoted: msg
              }
            );
          }
          return await ctx.send.to(
            chatId,
            {
              text: surrenderMsg
            },
            {
              quoted: msg
            }
          );
        }
        return ctx.fail("Tidak ada sesi Kuis Trivia yang sedang aktif di grup ini.");
      }
      if (app.db.trivia[chatId]) {
        const session = app.db.trivia[chatId];
        const currentQ = session.questions[session.currentIndex];
        const canvasHtml = buildTriviaHtml(
          session.topic,
          session.currentIndex + 1,
          session.questions.length,
          currentQ,
          "QUESTION"
        );
        const { buffer, url } = await renderHtmlToImage(canvasHtml);
        return await sendTriviaCtaMsg(sock, ctx, chatId, session, msg, prefix, buffer, url);
      }
      if (!rawText) {
        return await sendTopicSelectionMenu(sock, ctx, chatId, msg, prefix);
      }
      await ctx.react("⏳");
      const topic = rawText;
      const { data } = await axios.get(API_URL, {
        params: {
          topic
        },
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
        },
        timeout: 3e4
      });
      const questions = data?.questions || [];
      if (!Array.isArray(questions) || questions.length === 0) {
        await ctx.react("❌");
        return ctx.fail(
          `Gagal memuat kuis trivia untuk topik "${topic}".\nKetik *${prefix}trivia* untuk melihat daftar topik populer.`
        );
      }
      app.db.trivia[chatId] = {
        topic,
        questions,
        currentIndex: 0,
        scores: {},
        msgIds: [],
        questionMsgId: null,
        startTime: Date.now(),
        expireTime: Date.now() + QUESTION_TIMEOUT * 1e3
      };
      saveDB();
      setTimeout(async () => {
        initDB();
        if (app.db.trivia[chatId] && Date.now() >= app.db.trivia[chatId].expireTime) {
          const activeSession = app.db.trivia[chatId];
          const currentQ = activeSession.questions[activeSession.currentIndex];
          const correctLtr = getCorrectLetter(currentQ);
          const timeoutCanvasHtml = buildTriviaHtml(
            activeSession.topic,
            activeSession.currentIndex + 1,
            activeSession.questions.length,
            currentQ,
            "TIMEOUT"
          );
          const { buffer, url } = await renderHtmlToImage(timeoutCanvasHtml);
          const timeoutMsg = `Hi All!
Waktu menjawab soal #${activeSession.currentIndex + 1} telah habis! ⌛

–  *T I M E  O U T*

┌  ◦  *Soal* : #${activeSession.currentIndex + 1}
└  ◦  *Kunci Jawaban* : [${correctLtr}] ${currentQ.correctAnswer}

_Memuat pertanyaan berikutnya..._`;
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
          await nextTriviaQuestion(sock, ctx, chatId, activeSession, prefix);
        }
      }, QUESTION_TIMEOUT * 1e3);
      const currentQ = app.db.trivia[chatId].questions[0];
      const canvasHtml = buildTriviaHtml(topic, 1, questions.length, currentQ, "QUESTION");
      const { buffer: cardBuffer, url: cardUrl } = await renderHtmlToImage(canvasHtml);
      await sendTriviaCtaMsg(
        sock,
        ctx,
        chatId,
        app.db.trivia[chatId],
        msg,
        prefix,
        cardBuffer,
        cardUrl
      );
      await ctx.react("🧠");
    } catch (error) {
      console.error("[Trivia Execute Error]:", error);
      await ctx.react("❌");
      const errMsg =
        error.response?.data?.message ||
        error.response?.data?.error ||
        (typeof error.response?.data === "string" ? error.response.data : null) ||
        error.message;
      ctx.fail(`Trivia Game Error: ${errMsg}`);
    }
  }
};
