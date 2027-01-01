import axios from "axios";
import { lastSent } from "@/core/scope.js";

import { normalizeText, saveDB } from "@/helper/utils/util.js";
import { renderHtml } from "@/render/index.js";
import { render as htmlFile } from "@data/html/index.js";

const API_URL = `${app.config?.api?.wudysoft}/api/game/anime-quiz`;
const DEFAULT_TIMEOUT = 30;
function renderHtmlToImage(html) {
  return renderHtml(html);
}

function buildAnimeQuizHtml(session, statusText = "GUESS THE CHARACTER") {
  const botName = app.config?.name || "bot-zapo";
  const stats = session?.data?.stats || {};
  const quiz = session?.data?.quiz || {};
  const choices = quiz?.choices || [];
  const qNum = session?.data?.question_number || 1;
  const livesCount = Math.max(0, stats.lives ?? 3);
  const imageUrl = quiz?.image || "https://files.catbox.moe/g2e6i5.jpg";
  const letters = ["A", "B", "C", "D"];
  const choicesHtml = choices
    .map(
      (c, i) => `
    <div class="opt-card">
      <div class="opt-key">${letters[i]}</div>
      <div class="opt-meta">
        <div class="char-title">${c.name}</div>
        <div class="anime-title">${c.anime}</div>
      </div>
    </div>
  `
    )
    .join("");
  const heartsHtml = Array.from(
    {
      length: 3
    },
    (_, i) => `<span class="heart-icon ${i < livesCount ? "active" : "lost"}">❤</span>`
  ).join("");
  return htmlFile("game/anime-quiz", { qNum, imageUrl, heartsHtml, stats, choicesHtml, botName });
}

function initDB(jid = null, name = "") {
  if (!app.db) app.db = {};
  if (!app.db.user) app.db.user = {};
  if (!app.db.animeQuiz) app.db.animeQuiz = {};
  if (jid && !app.db.user[jid]) {
    app.db.user[jid] = {
      name: name || "",
      money: 1e4,
      exp: 0
    };
  }
}

async function callAnimeQuizApi(params = {}) {
  const res = await axios.get(API_URL, {
    params,
    headers: {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
    },
    timeout: 3e4
  });
  return res?.data;
}

function formatAnimeQuizBody(session) {
  const stats = session.data.stats || {};
  const choices = session.data.quiz?.choices || [];
  const qNum = session.data.question_number || 1;
  const livesCount = Math.max(0, stats.lives ?? 3);
  const hearts = "❤️".repeat(livesCount) + "🖤".repeat(Math.max(0, 3 - livesCount));
  const letters = ["A", "B", "C", "D"];
  const choiceText = choices
    .map((c, idx) => {
      const isLast = idx === choices.length - 1;
      const branch = isLast ? "└" : "│";
      return `${branch}  ◦  *${letters[idx] || idx + 1}.* ${c.name} (${c.anime})`;
    })
    .join("\n");
  return `Hi Survivors!
Tebak nama karakter anime pada gambar kuis di atas.

–  *A N I M E  Q U I Z*

┌  ◦  *Question* : #${qNum} (Level ${stats.level || 1})
│  ◦  *Nyawa Tersisa* : ${hearts} (${livesCount}/3)
│  ◦  *Skor Saat Ini* : ${stats.score || "0"} Poin
│  ◦  *Timeout* : ${session.data.time_limit || DEFAULT_TIMEOUT} Detik
└  ◦  *Reward* : +Rp 3.000 | +150 EXP

–  *C H A R A C T E R  O P T I O N S*

${choiceText}

_Pilih opsi dari tombol menu di bawah atau balas chat dengan huruf (A / B / C / D)!_`;
}
async function sendAnimeQuizMsg(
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
  const choices = session.data.quiz?.choices || [];
  const qNum = session.data.question_number || 1;
  const rawImageUrl = session.data.quiz?.image || "https://files.catbox.moe/g2e6i5.jpg";
  const bodyText = formatAnimeQuizBody(session);
  const letters = ["A", "B", "C", "D"];
  const choiceRows = choices.map((c, i) => ({
    title: `[ ${letters[i]} ] ${c.name.slice(0, 24)}`,
    id: letters[i],
    description: `📺 ${c.anime.slice(0, 60)}`
  }));
  choiceRows.push({
    title: "🏳️ Menyerah",
    id: `${prefix}animequiz --nyerah`,
    description: "Hentikan sesi kuis anime"
  });
  const buttons = [
    {
      name: "single_select",
      buttonParamsJson: JSON.stringify({
        title: `🔘 PILIH KARAKTER (Soal #${qNum})`,
        sections: [
          {
            title: `${botName} • Opsi Karakter`,
            rows: choiceRows
          }
        ]
      })
    },
    {
      name: "quick_reply",
      buttonParamsJson: JSON.stringify({
        display_text: "🏳️ Menyerah",
        id: `${prefix}animequiz --nyerah`
      })
    }
  ];
  const mediaSource =
    imageBuffer ||
    (imageUrl
      ? {
          url: imageUrl
        }
      : {
          url: rawImageUrl
        });
  const options = {
    image: mediaSource,
    title: `✦ ${botName} • Anime Quiz #${qNum} ✦`,
    params: {
      bottom_sheet: {
        in_thread_buttons_limit: 1,
        divider_indices: [1],
        list_title: `${botName} • Anime Quiz`,
        button_title: "🔘 Pilih Karakter"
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
      console.error("[AnimeQuiz sendCta Error]:", e.message);
    }
  }
  if (!sentMsg) {
    try {
      const mediaPayload = imageBuffer
        ? {
            image: imageBuffer
          }
        : {
            image: {
              url: imageUrl || rawImageUrl
            }
          };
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
    sentMsg = await ctx.send.to(
      chatId,
      {
        image: imageBuffer || {
          url: imageUrl || rawImageUrl
        },
        caption: `${bodyText}\n\n_${botFooter}_`
      },
      {
        quoted: quotedMsg
      }
    );
  }
  if (sentMsg?.key?.id) {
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
  name: "animequiz",
  aliases: ["tebakanime", "animeguess", "aquiz"],
  description:
    "Game tebak gambar karakter & anime interaktif dengan canvas realistis bertema Neoxr",
  category: "Game",
  group: true,
  limit: true,
  example: "animequiz atau animequiz --nyerah",
  async before({ msg, sock, ctx }) {
    try {
      const chatId = ctx?.id || msg?.key?.remoteJid;
      if (!chatId) return;
      initDB();
      if (!app.db.animeQuiz[chatId]) return;
      const isFromMe = Boolean(msg?.key?.fromMe || ctx?.isFromMe);
      if (isFromMe) return;
      const session = app.db.animeQuiz[chatId];
      if (Date.now() > session.expireTime) {
        delete app.db.animeQuiz[chatId];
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
      const cleanInput = normalizeText(userText);
      if (!cleanInput) return;
      const choices = session.data.quiz?.choices || [];
      const letters = ["a", "b", "c", "d"];
      let chosenItem = null;
      if (letters.includes(cleanInput)) {
        const idx = letters.indexOf(cleanInput);
        chosenItem = choices[idx];
      } else if (/^[1-4]$/.test(cleanInput)) {
        const idx = Number(cleanInput) - 1;
        chosenItem = choices[idx];
      } else {
        chosenItem = choices.find(
          c =>
            normalizeText(c.name) === cleanInput ||
            normalizeText(c.anime) === cleanInput ||
            (cleanInput.length >= 4 && normalizeText(c.name).includes(cleanInput))
        );
      }
      if (!chosenItem) return;
      const senderName = ctx?.pushName || ctx?.pushname || "Pemain Cerdas";
      const senderJid = ctx?.sender || msg?.key?.participant;
      const resultData = await callAnimeQuizApi({
        session: session.apiSession,
        answer: chosenItem.id
      });
      if (resultData?.is_correct === true) {
        if (typeof ctx?.react === "function") await ctx.react("✅");
        if (senderJid) {
          initDB(senderJid, senderName);
          app.db.user[senderJid].exp = (Number(app.db.user[senderJid].exp) || 0) + 150;
          app.db.user[senderJid].money = (Number(app.db.user[senderJid].money) || 0) + 3e3;
          saveDB();
        }
        const winNotif = `Hi ${senderName}!
Tebakan karakter animemu tepat sekali! (+Rp 3.000 | +150 EXP)

–  *C O R R E C T  A N S W E R*

┌  ◦  *Karakter* : ${chosenItem.name}
│  ◦  *Anime* : ${chosenItem.anime}
│  ◦  *Penebak* : @${senderJid.split("@")[0]}
└  ◦  *Tambahan Skor* : +${resultData.stats?.added_score || 100} Poin

_Memuat pertanyaan level berikutnya..._`;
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
        const timeLimit = resultData.time_limit || DEFAULT_TIMEOUT;
        session.data = resultData;
        session.apiSession = resultData.session || session.apiSession;
        session.expireTime = Date.now() + timeLimit * 1e3;
        saveDB();
        setTimeout(async () => {
          initDB();
          if (app.db.animeQuiz[chatId] && Date.now() >= app.db.animeQuiz[chatId].expireTime) {
            delete app.db.animeQuiz[chatId];
            saveDB();
            const timeoutText = `Hi All! Waktu menjawab kuis anime telah habis! ⌛`;
            await ctx.send.to(
              chatId,
              {
                text: timeoutText
              },
              { quoted: lastSent() }
            );
          }
        }, timeLimit * 1e3);
        const nextCanvasHtml = buildAnimeQuizHtml(session, "NEXT QUESTION");
        const { buffer, url } = await renderHtmlToImage(nextCanvasHtml);
        await sendAnimeQuizMsg(sock, ctx, chatId, session, msg, ctx?.prefix || ".", buffer, url);
        return true;
      }
      if (resultData?.is_correct === false || resultData?.stats?.lives === 0) {
        if (typeof ctx?.react === "function") await ctx.react("❌");
        const remainingLives = resultData?.stats?.lives ?? 0;
        if (remainingLives <= 0) {
          delete app.db.animeQuiz[chatId];
          saveDB();
          const gameOverText = `Hi Survivors!
Seluruh nyawa kuis telah habis! 💀

–  *G A M E  O V E R*

┌  ◦  *Skor Akhir* : ${resultData?.stats?.score || session.data.stats?.score || "0"} Poin
└  ◦  *Level Terakhir* : Level ${resultData?.stats?.level || session.data.stats?.level || 1}

_Ketik \`${ctx?.prefix || "."}animequiz\` untuk mencoba tantangan baru._`;
          await ctx.send.to(
            chatId,
            {
              text: gameOverText
            },
            {
              quoted: msg
            }
          );
          return true;
        }
        const timeLimit = resultData.time_limit || DEFAULT_TIMEOUT;
        session.data = resultData;
        session.apiSession = resultData.session || session.apiSession;
        session.expireTime = Date.now() + timeLimit * 1e3;
        saveDB();
        const wrongText = `Hi ${senderName}!
Tebakan "${chosenItem.name}" tidak tepat.

–  *W R O N G  A N S W E R*

┌  ◦  *Sisa Nyawa* : ❤️ ${remainingLives}/3
└  ◦  *Aksi* : Silakan tebak pilihan karakter lainnya!`;
        await ctx.send.to(
          chatId,
          {
            text: wrongText
          },
          {
            quoted: msg
          }
        );
        setTimeout(async () => {
          initDB();
          if (app.db.animeQuiz[chatId] && Date.now() >= app.db.animeQuiz[chatId].expireTime) {
            delete app.db.animeQuiz[chatId];
            saveDB();
            const timeoutText = `Hi All! Waktu menjawab kuis anime telah habis! ⌛`;
            await ctx.send.to(
              chatId,
              {
                text: timeoutText
              },
              { quoted: lastSent() }
            );
          }
        }, timeLimit * 1e3);
        return true;
      }
    } catch (e) {
      console.error("[ANIME QUIZ BEFORE ERROR]:", e.message);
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
        rawText.includes("stop")
      ) {
        if (app.db.animeQuiz[chatId]) {
          delete app.db.animeQuiz[chatId];
          saveDB();
          const surrenderMsg = `Hi ${userName}!
Sesi Anime Quiz telah dihentikan oleh pemain.

–  *S U R R E N D E R*

_Ketik \`${prefix}animequiz\` untuk memulai kuis baru._`;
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
        return ctx.fail("Tidak ada sesi Anime Quiz yang sedang aktif di grup ini.");
      }
      if (app.db.animeQuiz[chatId]) {
        const session = app.db.animeQuiz[chatId];
        const canvasHtml = buildAnimeQuizHtml(session, "CURRENT QUIZ");
        const { buffer, url } = await renderHtmlToImage(canvasHtml);
        return await sendAnimeQuizMsg(sock, ctx, chatId, session, msg, prefix, buffer, url);
      }
      await ctx.react("⏳");
      const initialData = await callAnimeQuizApi();
      if (!initialData?.quiz?.choices || !initialData.quiz?.image) {
        await ctx.react("❌");
        return ctx.fail("Gagal memuat data Anime Quiz dari server. Silakan coba sesaat lagi.");
      }
      const timeLimit = initialData.time_limit || DEFAULT_TIMEOUT;
      app.db.animeQuiz[chatId] = {
        apiSession: initialData.session,
        data: initialData,
        msgIds: [],
        questionMsgId: null,
        expireTime: Date.now() + timeLimit * 1e3,
        startTime: Date.now()
      };
      saveDB();
      setTimeout(async () => {
        initDB();
        if (app.db.animeQuiz[chatId] && Date.now() >= app.db.animeQuiz[chatId].expireTime) {
          delete app.db.animeQuiz[chatId];
          saveDB();
          const timeoutText = `Hi All! Waktu menjawab kuis anime telah habis! ⌛`;
          await ctx.send.to(
            chatId,
            {
              text: timeoutText
            },
            { quoted: lastSent() }
          );
        }
      }, timeLimit * 1e3);
      const canvasHtml = buildAnimeQuizHtml(app.db.animeQuiz[chatId], "GUESS THE CHARACTER");
      const { buffer: cardBuffer, url: cardUrl } = await renderHtmlToImage(canvasHtml);
      await sendAnimeQuizMsg(
        sock,
        ctx,
        chatId,
        app.db.animeQuiz[chatId],
        msg,
        prefix,
        cardBuffer,
        cardUrl
      );
      await ctx.react("🎌");
    } catch (error) {
      console.error("[Anime Quiz Execute Error]:", error);
      await ctx.react("❌");
      const errMsg =
        error.response?.data?.message ||
        error.response?.data?.error ||
        (typeof error.response?.data === "string" ? error.response.data : null) ||
        error.message;
      ctx.fail(`Anime Quiz Error: ${errMsg}`);
    }
  }
};
