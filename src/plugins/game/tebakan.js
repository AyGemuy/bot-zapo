import axios from "axios";
import { lastSent } from "@/core/scope.js";

import { normalizeText, saveDB } from "@/helper/utils/util.js";
import { renderHtml } from "@/render/index.js";
import { wrongFeedback } from "@/ui/game-feedback.js";
import { render as htmlFile } from "@data/html/index.js";

const GAME_TYPES = {
  gambar: {
    name: "Tebak Gambar",
    url: `${app.config?.api?.wudysoft}/api/game/tebak-gambar`,
    emoji: "🖼️"
  },
  hewan: {
    name: "Tebak Hewan",
    url: `${app.config?.api?.wudysoft}/api/game/tebak-hewan`,
    emoji: "🦁"
  },
  kabupaten: {
    name: "Tebak Kabupaten",
    url: `${app.config?.api?.wudysoft}/api/game/tebak-kabupaten`,
    emoji: "🏛️"
  },
  logo: {
    name: "Tebak Logo",
    url: `${app.config?.api?.wudysoft}/api/game/tebak-logo`,
    emoji: "📱"
  },
  heroml: {
    name: "Tebak Hero MLBB",
    url: `${app.config?.api?.wudysoft}/api/game/tebak-hero-ml`,
    emoji: "⚔️"
  },
  genshin: {
    name: "Tebak Genshin",
    url: `${app.config?.api?.wudysoft}/api/game/tebak-hero-genshin`,
    emoji: "✨"
  }
};
// "Chimaera (ikan)" cukup dijawab "Chimaera"
const stripNote = s => String(s ?? "").replace(/\s*\([^)]*\)/g, "").trim();
// sensor jawaban yang ikut tertulis di soal / keterangan
function censor(text, answer) {
  let out = String(text ?? "");
  for (const word of stripNote(answer).split(/\s+/).filter(w => w.length > 2))
    out = out.replace(new RegExp(word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "giu"), "•••");
  return out;
}
function sourceDown(prefix, name, detail) {
  const others = Object.keys(GAME_TYPES).filter(k => GAME_TYPES[k].name !== name);
  return `Sumber soal ${name} sedang tidak bisa diakses${detail ? ` (${detail})` : ""}. Coba lagi nanti, atau mainkan: ${others.map(k => `${prefix}tebak --${k}`).join(", ")}`;
}
/** Garis petunjuk dengan batas kata yang jelas: "C _ s _ m _ n / C _ s _ n _". */
function buildClue(apiClue, answer) {
  const words = String(answer).trim().split(/\s+/).map(w => [...w]);
  const given = [...String(apiClue ?? "").replace(/\s+/g, "")];
  const usable = given.length === words.reduce((n, w) => n + w.length, 0);
  let i = 0;
  return words
    .map(w => w.map(ch => (usable ? given[i++] : /[\p{L}\p{N}]/u.test(ch) ? "_" : ch)).join(" "))
    .join("  /  ");
}
const loading = new Set(); // chat yang soalnya sedang dimuat
function remember(session, sent) {
  const id = sent?.key?.id ?? sent?.id;
  if (session && id) {
    (session.msgIds ??= []).push(id);
    saveDB();
  }
  return sent;
}
function renderHtmlToImage(html) {
  return renderHtml(html);
}

function buildTebakShowcase(gameName, rawImage, clue, question, status = "QUESTION", answer = "") {
  const botName = app.config?.name || "bot-zapo";
  const isCorrect = status === "CORRECT";
  const isTimeout = status === "TIMEOUT" || status === "REVEALED";
  const statusColor = isCorrect ? "#10b981" : isTimeout ? "#ef4444" : "#38bdf8";
  const statusLabel = isCorrect ? "TEPAT SEKALI" : isTimeout ? "TERBONGKAR" : "TEBAK VISUAL";
  return htmlFile("game/tebakan", { statusColor, isCorrect, isTimeout, rawImage, gameName, statusLabel, question, answer, clue, botName });
}

function initDB(jid = null, name = "") {
  if (!app.db) app.db = {};
  if (!app.db.user) app.db.user = {};
  if (!app.db.tebak) app.db.tebak = {};
  if (jid && !app.db.user[jid]) {
    app.db.user[jid] = {
      name: name || "",
      money: 1e4,
      exp: 0
    };
  }
}

async function fetchMediaBuffer(url) {
  if (!url || typeof url !== "string" || !/^https?:\/\//i.test(url)) return null;
  try {
    const res = await axios.get(url, {
      responseType: "arraybuffer",
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
      },
      timeout: 15e3
    });
    if (res.data) return Buffer.from(res.data);
  } catch (err) {
    console.error("[Fetch Media Buffer Error]:", err.message);
  }
  return null;
}
async function sendNeoxrTebak(
  sock,
  ctx,
  chatId,
  textContent,
  buttons,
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
  const options = {
    image: mediaSource,
    title: `✦ ${botName} • Mini Games ✦`,
    params: {
      bottom_sheet: {
        in_thread_buttons_limit: 2,
        divider_indices: [1],
        list_title: `${botName} • Menu Kuis`,
        button_title: "🎯 Menu Kuis"
      }
    },
    contextInfo: {
      mentionedJid: [ctx?.sender].filter(Boolean),
      forwardingScore: 999,
      isForwarded: true
    },
    quoted: quotedMsg || undefined
  };
  if (typeof ctx?.send?.cta === "function" && chatId === ctx.id) {
    try {
      return await ctx.send.cta(textContent, footerText, buttons, options);
    } catch (e) {
      console.error("[Tebak ctx.send.cta Error]:", e.message);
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
  if (imageBuffer || imageUrl) {
    return await ctx.send.to(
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
  }
  return await ctx.send.to(
    chatId,
    {
      text: `${textContent}\n\n_${footerText}_`
    },
    {
      quoted: quotedMsg
    }
  );
}
export default {
  name: "tebak",
  aliases: ["tebak-game", "kuis", "game-tebak"],
  description:
    "Game kuis tebak visual serbaguna (Gambar, Hewan, Kabupaten, Logo, Hero MLBB, Genshin) dengan canvas realistis bertema Neoxr",
  category: "Game",
  limit: true,
  example: "tebak --gambar atau tebak --hewan atau tebak --heroml",
  async before({ msg, sock, ctx }) {
    try {
      const chatId = ctx?.id || msg?.key?.remoteJid;
      if (!chatId) return;
      initDB();
      if (!app.db.tebak[chatId]) return;
      const isFromMe = Boolean(msg?.key?.fromMe || ctx?.isFromMe);
      if (isFromMe) return;
      const session = app.db.tebak[chatId];
      if (Date.now() > session.expireTime) {
        delete app.db.tebak[chatId];
        saveDB();
        return;
      }
      const quotedStanzaId =
        ctx?.quoted?.id || msg?.message?.extendedTextMessage?.contextInfo?.stanzaId;
      // balasan ke soal, petunjuk, atau umpan balik ronde ini sama-sama dihitung
      if (!quotedStanzaId || (quotedStanzaId !== session.questionMsgId && !session.msgIds?.includes(quotedStanzaId))) {
        return;
      }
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
      const cleanAns = normalizeText(session.answer);
      const isCorrect =
        cleanUser === cleanAns ||
        cleanUser.includes(cleanAns) ||
        (cleanAns.includes(cleanUser) && cleanUser.length >= cleanAns.length * 0.85);
      if (isCorrect) {
        const duration = ((Date.now() - session.startTime) / 1e3).toFixed(1);
        const senderName = ctx?.pushname || ctx?.pushName || "Pemain Cerdas";
        const senderJid = ctx?.sender;
        delete app.db.tebak[chatId];
        if (senderJid) {
          initDB(senderJid, senderName);
          app.db.user[senderJid].exp = (app.db.user[senderJid].exp || 0) + 250;
        }
        saveDB();
        if (typeof ctx?.react === "function") await ctx.react("🎉");
        const winCanvasHtml = buildTebakShowcase(
          session.gameName,
          session.rawImageUrl,
          session.clue,
          session.question,
          "CORRECT",
          session.answer
        );
        const { buffer, url } = await renderHtmlToImage(winCanvasHtml);
        const winMessage = `Hi ${senderName}!
Tebakan visual kamu benar sekali!

–  *C O N G R A T U L A T I O N S*

┌  ◦  *Player* : ${senderName}
│  ◦  *Game* : ${session.gameName}
│  ◦  *Jawaban Tepat* : ${session.answer}
│  ◦  *Waktu Jawab* : ${duration}s
└  ◦  *Reward* : +250 EXP

${session.hintMessage ? `_${session.hintMessage}_\n\n` : ""}_Ketik \`${ctx?.prefix || "."}tebak\` untuk mencoba kategori lainnya._`;
        if (buffer || url) {
          await ctx.send.to(
            chatId,
            {
              image: buffer || {
                url
              },
              caption: winMessage.trim(),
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
              text: winMessage.trim(),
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
          kind: "text",
          name: ctx?.pushName || ctx?.pushname || "Pemain"
        });
        if (typeof ctx?.react === "function") await ctx.react(fb.emoji);
        remember(session, await ctx.send.to(chatId, { text: fb.text }, { quoted: msg }));
        return true;
      }
    } catch (e) {
      console.error("[TEBAK BEFORE HANDLER ERROR]:", e.message);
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
      // sesi lama yang timer-nya hilang (mis. bot restart) tidak boleh mengunci chat
      if (app.db.tebak[chatId] && Date.now() > app.db.tebak[chatId].expireTime) {
        delete app.db.tebak[chatId];
        saveDB();
      }
      if (app.db.tebak[chatId]) {
        const session = app.db.tebak[chatId];
        if (rawText.includes("--clue") || rawText.includes("--hint") || rawText.includes("hint")) {
          const hintButtons = [
            {
              name: "quick_reply",
              buttonParamsJson: JSON.stringify({
                display_text: "🏳️ Menyerah",
                id: `${prefix}tebak --nyerah`
              })
            }
          ];
          const hintBody = `Hi ${userName}!
Berikut petunjuk untuk ${session.gameName}.

–  *H I N T  C L U E*

┌  ◦  *Kategori* : ${session.gameName}
│  ◦  *Petunjuk Huruf* : ${session.clue}
└  ◦  *Info Tambahan* : ${session.hintMessage || "Perhatikan detail visual yang diberikan."}

_Balas (reply) pesan visual kuis langsung dengan tebakanmu!_`;
          return remember(session, await ctx.send.cta(hintBody, botFooter, hintButtons, {
            title: `✦ ${session.gameName} • Hint ✦`,
            quoted: msg
          }));
        }
        if (
          rawText.includes("--nyerah") ||
          rawText.includes("--surrender") ||
          rawText.includes("nyerah")
        ) {
          const gameName = session.gameName;
          const answer = session.answer;
          const hintMessage = session.hintMessage;
          const rawImageUrl = session.rawImageUrl;
          delete app.db.tebak[chatId];
          saveDB();
          const revealCanvasHtml = buildTebakShowcase(
            gameName,
            rawImageUrl,
            session.clue,
            session.question,
            "REVEALED",
            answer
          );
          const { buffer, url } = await renderHtmlToImage(revealCanvasHtml);
          const surrenderText = `Hi ${userName}!
Permainan ${gameName} telah dihentikan.

–  *S U R R E N D E R*

┌  ◦  *Kategori* : ${gameName}
│  ◦  *Jawaban Asli* : ${answer}
└  ◦  *Deskripsi* : ${hintMessage || "-"}

_Gunakan perintah \`${prefix}tebak\` untuk memilih kuis baru._`;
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
Masih ada kuis ${session.gameName} yang sedang berlangsung.

–  *A C T I V E  G A M E*

┌  ◦  *Clue* : ${session.clue}
└  ◦  *Cara Jawab* : Balas (reply) pesan soal dengan jawabanmu

_Gunakan tombol di bawah jika kamu memerlukan petunjuk atau ingin menyerah._`;
        const activeButtons = [
          {
            name: "quick_reply",
            buttonParamsJson: JSON.stringify({
              display_text: "💡 Minta Petunjuk",
              id: `${prefix}tebak --hint`
            })
          },
          {
            name: "quick_reply",
            buttonParamsJson: JSON.stringify({
              display_text: "🏳️ Menyerah",
              id: `${prefix}tebak --nyerah`
            })
          }
        ];
        return remember(session, await ctx.send.cta(activeWarningBody, botFooter, activeButtons, {
          title: `✦ ${session.gameName} ✦`,
          quoted: msg
        }));
      }
      let selectedKey = null;
      if (
        rawText.includes("--gambar") ||
        rawText.includes("gambar") ||
        rawText.includes("--tebakgambar")
      )
        selectedKey = "gambar";
      else if (rawText.includes("--hewan") || rawText.includes("hewan")) selectedKey = "hewan";
      else if (
        rawText.includes("--kabupaten") ||
        rawText.includes("kabupaten") ||
        rawText.includes("--daerah")
      )
        selectedKey = "kabupaten";
      else if (rawText.includes("--logo") || rawText.includes("logo") || rawText.includes("--app"))
        selectedKey = "logo";
      else if (rawText.includes("--heroml") || rawText.includes("--ml") || rawText.includes("mlbb"))
        selectedKey = "heroml";
      else if (
        rawText.includes("--genshin") ||
        rawText.includes("--gi") ||
        rawText.includes("genshin")
      )
        selectedKey = "genshin";
      if (!selectedKey) {
        const categoryRows = Object.keys(GAME_TYPES).map(key => {
          const item = GAME_TYPES[key];
          return {
            title: `${item.emoji} ${item.name}`,
            id: `${prefix}tebak --${key}`,
            description: `Mulai tantangan ${item.name}`
          };
        });
        const bodyText = `Hi ${userName}!
Uji wawasan dan kecepatan analisismu dalam berbagai mode kuis visual berikut.

–  *C A T E G O R Y  L I S T*

┌  ◦  *${prefix}tebak --gambar* : Tebak Gambar (Kata Logika)
│  ◦  *${prefix}tebak --hewan* : Tebak Spesies Hewan
│  ◦  *${prefix}tebak --kabupaten* : Tebak Lambang Daerah
│  ◦  *${prefix}tebak --logo* : Tebak Logo Brand & Aplikasi
│  ◦  *${prefix}tebak --heroml* : Tebak Hero Mobile Legends
└  ◦  *${prefix}tebak --genshin* : Tebak Karakter Genshin

_Pilih kategori melalui menu dropdown di bawah untuk langsung bermain!_`;
        const buttons = [
          {
            name: "single_select",
            buttonParamsJson: JSON.stringify({
              title: "🎯 PILIH KATEGORI GAME",
              sections: [
                {
                  title: `${botName} • MINI GAMES ARENA`,
                  rows: categoryRows
                }
              ]
            })
          }
        ];
        return await ctx.send.cta(bodyText, botFooter, buttons, {
          title: `✦ ${botName} • Mini Games ✦`,
          subtitle: "Pilihan Kategori Kuis Visual",
          quoted: msg
        });
      }
      if (loading.has(chatId)) return ctx.reply("Soal sedang disiapkan, tunggu sebentar.");
      loading.add(chatId);
      await ctx.react("⏳");
      const gameConfig = GAME_TYPES[selectedKey];
      const { data } = await axios
        .get(gameConfig.url, {
          headers: {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
          },
          timeout: 3e4
        })
        .catch(e => ({ data: { status: false, message: e.message } }));
      if (!data || data.status === false || data.error) {
        await ctx.react("❌");
        return ctx.fail(sourceDown(prefix, gameConfig.name, String(data?.message || data?.error || "")));
      }
      let question = "";
      let answer = "";
      let clue = "";
      let hintMessage = "";
      let rawImageUrl = "";
      let rawAudioUrl = "";
      if (selectedKey === "gambar") {
        question = `Tebak susunan kata dari gambar berikut (Level #${data.index || "Acak"})`;
        answer = data.jawaban || data.answer || "";
        clue = answer.replaceAll(/[a-zA-Z0-9]/g, "_ ");
        hintMessage = data.deskripsi || data.description || "";
        rawImageUrl = data.img || data.image || "";
      } else if (selectedKey === "genshin") {
        const q = data.quiz || data;
        question = q.question || "Siapakah karakter Genshin Impact ini?";
        answer = q.answer || "";
        clue = q.mark_ans || "";
        hintMessage = q.quote ? `Quote: "${q.quote}"` : q.description || "";
        rawImageUrl = q.image || data.image || "";
      } else {
        question = data.question || "";
        answer = data.answer || "";
        clue = data.hint?.underline || data.clue || "";
        hintMessage = data.hint?.message || data.description || "";
        rawImageUrl =
          data.image || data.logo || data.portrait_images?.[0] || data.img || data.gambar || "";
        rawAudioUrl = data.quiz?.audio_url || data.hint?.audio || data.audio || "";
      }
      if (!answer) {
        throw new Error("Format jawaban kuis dari API tidak valid.");
      }
      answer = String(answer);
      if (stripNote(answer) !== answer.trim()) clue = ""; // garis petunjuk dari API ikut menghitung isi kurung
      answer = stripNote(answer) || answer;
      clue = buildClue(clue, answer);
      question = censor(question, answer);
      hintMessage = censor(hintMessage, answer);
      const TIMEOUT_SECONDS = 120;
      const gameTitleNeoxr = gameConfig.name.toUpperCase().split("").join(" ");
      const canvasHtml = buildTebakShowcase(
        gameConfig.name,
        rawImageUrl,
        clue,
        question,
        "QUESTION"
      );
      const { buffer: cardBuffer, url: cardUrl } = await renderHtmlToImage(canvasHtml);
      const bodyText = `Hi Survivors!
Perhatikan visual yang ditampilkan dan tebak jawabannya!

–  *${gameTitleNeoxr}*

┌  ◦  *Pertanyaan* : ${question || "Tebak objek pada gambar terlampir"}
│  ◦  *Petunjuk Huruf* : ${clue}
│  ◦  *Timeout* : ${TIMEOUT_SECONDS} Detik
└  ◦  *Reward* : +250 EXP

_Balas (reply) pesan visual ini langsung dengan jawabanmu!_`;
      // kartu gambar sudah memuat pertanyaan & petunjuk: caption cukup ringkas (teks lengkap hanya bila kartu gagal dibuat)
      const caption = cardBuffer || cardUrl
        ? `*${gameConfig.name}*\n\n◦ *Petunjuk* : ${clue}\n◦ *Waktu* : ${TIMEOUT_SECONDS} detik\n◦ *Hadiah* : +250 EXP\n\n_Balas pesan ini dengan jawabanmu._`
        : bodyText;
      const buttons = [
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "💡 Minta Petunjuk",
            id: `${prefix}tebak --hint`
          })
        },
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "🏳️ Menyerah",
            id: `${prefix}tebak --nyerah`
          })
        }
      ];
      const sentMsg = await sendNeoxrTebak(
        sock,
        ctx,
        chatId,
        caption,
        buttons,
        msg,
        prefix,
        cardBuffer,
        cardUrl
      );
      const questionMsgId = sentMsg?.key?.id;
      app.db.tebak[chatId] = {
        questionMsgId,
        gameKey: selectedKey,
        gameName: gameConfig.name,
        answer: answer.trim(),
        clue,
        question,
        hintMessage,
        rawImageUrl,
        startTime: Date.now(),
        expireTime: Date.now() + TIMEOUT_SECONDS * 1e3
      };
      saveDB();
      setTimeout(async () => {
        initDB();
        if (app.db.tebak[chatId] && Date.now() >= app.db.tebak[chatId].expireTime) {
          const current = app.db.tebak[chatId];
          delete app.db.tebak[chatId];
          saveDB();
          const timeoutCanvasHtml = buildTebakShowcase(
            current.gameName,
            current.rawImageUrl,
            current.clue,
            current.question,
            "TIMEOUT",
            current.answer
          );
          const { buffer, url } = await renderHtmlToImage(timeoutCanvasHtml);
          const timeoutMsg = `Hi All!
Waktu menjawab kuis telah habis! ⌛

–  *T I M E  O U T*

┌  ◦  *Game* : ${current.gameName}
│  ◦  *Jawaban Asli* : ${current.answer}
└  ◦  *Deskripsi* : ${current.hintMessage || "-"}

_Gunakan perintah \`${prefix}tebak\` untuk bermain lagi!_`;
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
      if (rawAudioUrl) {
        const audioBuffer = await fetchMediaBuffer(rawAudioUrl);
        if (audioBuffer) {
          await ctx.send.to(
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
      }
      await ctx.react("🎯");
    } catch (error) {
      console.error("[Tebak Execute Error]:", error);
      await ctx.react("❌");
      const errMsg =
        error.response?.data?.message ||
        error.response?.data?.error ||
        (typeof error.response?.data === "string" ? error.response.data : null) ||
        error.message;
      ctx.fail(`Tebak Game Error: ${errMsg}`);
    } finally {
      loading.delete(ctx.id);
    }
  }
};
