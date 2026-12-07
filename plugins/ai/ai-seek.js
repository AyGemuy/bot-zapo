import axios from "axios";
import db from "@/db/index.js";
import { upload } from "@/media/upload.js";
import { parseFlags } from "@/core/flags.js";
const API_URL = `${app.config?.api?.wudysoft}/api/ai/ai-seek`;
const SESSION_TIMEOUT = 20 * 60 * 1e3;
const CONFIG = {
  TIMEOUT: 9e4,
  USER_AGENT:
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
};

function initDB(jid = null, name = "") {
  if (!app.db) app.db = {};
  if (!app.db.user) app.db.user = {};
  if (!app.db.aiSeek) app.db.aiSeek = {};
  if (jid && !app.db.user[jid]) {
    app.db.user[jid] = {
      name: name || "",
      money: 1e4,
      exp: 0
    };
  }
}

function saveDB() {
  if (typeof db?.write === "function" && app.db) {
    db.write(app.db);
  }
}

async function requestAiSeek(payload) {
  const { data } = await axios.post(API_URL, payload, {
    headers: {
      "Content-Type": "application/json",
      "User-Agent": CONFIG.USER_AGENT
    },
    timeout: CONFIG.TIMEOUT
  });
  return data;
}

function recSessMsg(chatId, messageId, returnedSession, returnedToken) {
  if (!messageId || !chatId) return;
  initDB();
  if (!app.db.aiSeek[chatId]) {
    app.db.aiSeek[chatId] = {
      session: returnedSession || null,
      token: returnedToken || null,
      msgIds: [],
      lastMsgId: null,
      updatedAt: Date.now(),
      expireTime: Date.now() + SESSION_TIMEOUT
    };
  }
  const s = app.db.aiSeek[chatId];
  if (returnedSession) s.session = returnedSession;
  if (returnedToken) s.token = returnedToken;
  if (!Array.isArray(s.msgIds)) s.msgIds = [];
  if (!s.msgIds.includes(messageId)) {
    s.msgIds.push(messageId);
  }
  s.lastMsgId = messageId;
  s.updatedAt = Date.now();
  s.expireTime = Date.now() + SESSION_TIMEOUT;
  saveDB();
}
export default {
  name: "aiseek",
  aliases: ["seekai"],
  description: "AI Chat & Multimodal Assistant via AI-Seek Engine (Full DB Session Reply).",
  category: "AI",
  limit: true,
  example: "aiseek Siapa penemu lampu pijar? atau reply pesan bot untuk melanjutkan",
  async before({ msg, sock, ctx }) {
    try {
      const chatId = ctx?.id || msg?.key?.remoteJid;
      if (!chatId) return;
      initDB();
      if (!app.db.aiSeek[chatId]) return;
      const isFromMe = Boolean(msg?.key?.fromMe || ctx?.isFromMe);
      if (isFromMe) return;
      const sessionData = app.db.aiSeek[chatId];
      if (Date.now() > sessionData.expireTime) {
        delete app.db.aiSeek[chatId];
        saveDB();
        return;
      }
      const quotedStanzaId =
        ctx?.quoted?.id || msg?.message?.extendedTextMessage?.contextInfo?.stanzaId;
      const isQuotingAi =
        quotedStanzaId &&
        (quotedStanzaId === sessionData.lastMsgId ||
          (Array.isArray(sessionData.msgIds) && sessionData.msgIds.includes(quotedStanzaId)));
      if (!isQuotingAi) return;
      const userText = (
        ctx?.text ||
        ctx?.query ||
        msg?.message?.conversation ||
        msg?.message?.extendedTextMessage?.text ||
        ""
      ).trim();
      const prefixList = [".", "#", "!", "/", ctx?.prefix].filter(Boolean);
      if (prefixList.some(p => userText.startsWith(p))) return;
      const isMedia = ctx?.isMedia || ctx?.quoted?.isMedia;
      if (!userText && !isMedia) return;
      if (typeof ctx?.react === "function") await ctx.react("💭");
      let uploadedMediaUrl = null;
      if (isMedia && typeof ctx.download === "function") {
        const buffer = await ctx.download();
        if (buffer && Buffer.isBuffer(buffer)) {
          const uploadRes = await upload(buffer).catch(() => null);
          if (uploadRes?.status && uploadRes?.url) {
            uploadedMediaUrl = uploadRes.url;
          }
        }
      }
      const bodyPayload = {
        prompt: userText || (uploadedMediaUrl ? "Jelaskan gambar ini secara detail" : "Lanjutkan"),
        session: sessionData.session || null,
        token: sessionData.token || null,
        ...(uploadedMediaUrl
          ? {
              media: uploadedMediaUrl
            }
          : {})
      };
      const data = await requestAiSeek(bodyPayload);
      if (!data || !data.status || !data.result) {
        throw new Error(data?.message || "Gagal mendapatkan respon dari AI-Seek.");
      }
      const answerText = (
        typeof data.result === "string" ? data.result : data.result?.content || "Tidak ada respon."
      ).trim();
      const returnedSession = data.session || bodyPayload.session || "";
      const returnedToken = data.token || bodyPayload.token || "";
      const bodyText = answerText;
      const buttons = [
        {
          name: "cta_copy",
          display_text: "Salin Jawaban",
          copy_code: answerText
        }
      ];
      let sentMsg;
      if (typeof ctx.send.cta === "function") {
        sentMsg = await ctx.send.cta(bodyText, "", buttons, {
          media: uploadedMediaUrl || null,
          quoted: msg
        });
      } else if (uploadedMediaUrl) {
        sentMsg = await ctx.send.to(
          ctx.id,
          {
            image: {
              url: uploadedMediaUrl
            },
            caption: bodyText
          },
          {
            quoted: msg
          }
        );
      } else {
        sentMsg = await ctx.send.to(
          ctx.id,
          {
            text: bodyText
          },
          {
            quoted: msg
          }
        );
      }
      const newMsgId = sentMsg?.key?.id;
      if (newMsgId) {
        recSessMsg(chatId, newMsgId, returnedSession, returnedToken);
      }
      if (typeof ctx?.react === "function") await ctx.react("✨");
      return true;
    } catch (e) {
      console.error("[AI-SEEK BEFORE ERROR]:", e.message);
    }
  },
  async execute({ sock, ctx, msg }) {
    try {
      const chatId = ctx.id;
      initDB();
      let rawText = ctx.args?.join(" ")?.trim() || "";
      if (!rawText && ctx.text) {
        const raw = ctx.text.trim();
        const firstWord = raw.split(/\s+/)[0].toLowerCase();
        if (["aiseek", "ai-seek", "seekai"].some(alias => firstWord.endsWith(alias))) {
          rawText = raw.slice(firstWord.length).trim();
        }
      }
      const prefix = ctx.prefix || ".";
      if (
        rawText === "--reset" ||
        rawText === "--clear" ||
        rawText === "reset" ||
        rawText === "clear"
      ) {
        if (app.db.aiSeek[chatId]) {
          delete app.db.aiSeek[chatId];
          saveDB();
          return ctx.reply(
            "🧹 *Sesi percakapan AI-Seek berhasil direset!* Silakan mulai topik baru."
          );
        }
        return ctx.reply("ℹ️ Tidak ada sesi AI-Seek yang aktif di chat ini.");
      }
      const isMedia = ctx.isMedia || ctx.quoted?.isMedia;
      if (!rawText && !isMedia) {
        const guideText = `–  *A I  S E E K*

Layanan asisten cerdas berbasis AI-Seek Engine dengan memori percakapan berlanjut (Multi-Turn Session).

┌  ◦  *Chat Standar* :
│  └ \`${prefix}aiseek Jelaskan konsep dasar quantum computing\`
│
├  ◦  *Analisis Gambar (Vision)* :
│  └ Kirim / balas gambar: \`${prefix}aiseek Jelaskan gambar ini\`
│
├  ◦  *Sesi Berkelanjutan* :
│  └ Cukup *reply pesan bot* untuk melanjutkan obrolan secara langsung!
│
└  ◦  *Parameter Flag Tambahan* :
   ├ \`--reset\` (Hapus sesi yang aktif di chat)
   ├ \`--session <session_id>\`
   ├ \`--token <token_jwt>\`
   └ \`--media <url>\``;
        return ctx.reply(guideText, {
          quoted: msg
        });
      }
      await ctx.react("💭");
      const { flags, cleanPrompt } = parseFlags(rawText, {
        alias: {
          session: ["session_id", "sess"],
          token: ["token_jwt", "jwt"],
          media: ["image", "img"]
        }
      });
      let uploadedMediaUrl = null;
      if (isMedia) {
        const buffer = await ctx.download();
        if (buffer && Buffer.isBuffer(buffer)) {
          const uploadRes = await upload(buffer).catch(() => null);
          if (uploadRes?.status && uploadRes?.url) {
            uploadedMediaUrl = uploadRes.url;
          }
        }
      }
      const existingSession = app.db.aiSeek[chatId];
      const sessionToUse = flags.session || existingSession?.session || null;
      const tokenToUse = flags.token || existingSession?.token || null;
      const bodyPayload = {
        prompt:
          flags.prompt ||
          cleanPrompt ||
          (uploadedMediaUrl ? "Jelaskan gambar ini secara detail" : "Halo"),
        session: sessionToUse,
        token: tokenToUse,
        ...(uploadedMediaUrl
          ? {
              media: uploadedMediaUrl
            }
          : flags.media
            ? {
                media: flags.media
              }
            : {}),
        ...(flags.messages
          ? {
              messages:
                typeof flags.messages === "string" ? JSON.parse(flags.messages) : flags.messages
            }
          : {}),
        ...flags
      };
      const data = await requestAiSeek(bodyPayload);
      if (!data || !data.status || !data.result) {
        throw new Error(data?.message || "Gagal mendapatkan respon dari AI-Seek.");
      }
      const answerText = (
        typeof data.result === "string" ? data.result : data.result?.content || "Tidak ada respon."
      ).trim();
      const returnedSession = data.session || bodyPayload.session || "";
      const returnedToken = data.token || bodyPayload.token || "";
      const bodyText = answerText;
      let nextCommand = `${prefix}aiseek <tulis_prompt_lanjutan>`;
      if (returnedSession) nextCommand += ` --session ${returnedSession}`;
      if (returnedToken) nextCommand += ` --token ${returnedToken}`;
      const buttons = [
        {
          name: "cta_copy",
          display_text: "📋 Salin Lanjutan Sesi",
          copy_code: nextCommand
        }
      ];
      if (returnedToken) {
        buttons.push({
          name: "cta_copy",
          display_text: "Salin Token Saja",
          copy_code: returnedToken
        });
      }
      buttons.push({
        name: "cta_copy",
        display_text: "Salin Jawaban",
        copy_code: answerText
      });
      let sentMsg;
      if (typeof ctx.send.cta === "function") {
        sentMsg = await ctx.send.cta(bodyText, "", buttons, {
          media: uploadedMediaUrl || null,
          quoted: msg
        });
      } else if (uploadedMediaUrl) {
        sentMsg = await ctx.send.to(
          ctx.id,
          {
            image: {
              url: uploadedMediaUrl
            },
            caption: bodyText
          },
          {
            quoted: msg
          }
        );
      } else {
        sentMsg = await ctx.send.to(
          ctx.id,
          {
            text: bodyText
          },
          {
            quoted: msg
          }
        );
      }
      const sentMsgId = sentMsg?.key?.id;
      if (sentMsgId) {
        recSessMsg(chatId, sentMsgId, returnedSession, returnedToken);
      }
      await ctx.react("✨");
    } catch (error) {
      console.error("[AI-Seek Error]:", error?.message || error);
      await ctx.react("❌");
      const errMsg =
        error.response?.data?.message ||
        error.response?.data?.error ||
        (typeof error.response?.data === "string" ? error.response.data : null) ||
        error.message;
      ctx.fail(`Terjadi kendala pada AI-Seek: ${errMsg}`);
    }
  }
};
