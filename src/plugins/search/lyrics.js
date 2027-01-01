import axios from "axios";

import { parseFlags, saveDB } from "@/helper/utils/util.js";
import { renderHtml } from "@/render/index.js";
import { render as htmlFile } from "@data/html/index.js";
const API_URL = `${app.config?.api?.wudysoft}/api/search/lyrics/v13`;
const SESSION_TIMEOUT = 25 * 60 * 1e3;
const CONFIG = {
  TIMEOUT: 45e3,
  USER_AGENT:
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  ITEMS_PER_PAGE: 8
};

function initDB(jid = null, name = "") {
  if (!app.db) app.db = {};
  if (!app.db.user) app.db.user = {};
  if (!app.db.geniusLyrics) app.db.geniusLyrics = {};
  if (jid && !app.db.user[jid]) {
    app.db.user[jid] = {
      name: name || "",
      money: 1e4,
      exp: 0
    };
  }
}

function extractLyricsDom(node) {
  if (!node) return "";
  if (typeof node === "string") return node;
  if (Array.isArray(node)) return node.map(extractLyricsDom).join("");
  if (node.tag === "br") return "\n";
  if (node.tag === "dfp-unit" || node.tag === "dfp-kv") return "";
  if (Array.isArray(node.children)) {
    return node.children.map(extractLyricsDom).join("");
  }
  return "";
}
function renderHtmlToImage(html) {
  return renderHtml(html);
}

function genLyricsHtml(song, lyricsText) {
  const coverUrl =
    song.song_art_image_url ||
    song.header_image_url ||
    "https://images.genius.com/e7de8aadc81bfe774a7bb5393c29044d.1000x1000x1.png";
  const title = (song.title || "Unknown Title").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  const artist = (song.artist_names || "Unknown Artist")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
  const formattedLyrics = lyricsText
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .split("\n")
    .map(line => {
      if (line.startsWith("[") && line.endsWith("]")) {
        return `<div class="section-tag">${line}</div>`;
      }
      return line.trim() ? `<div class="line">${line}</div>` : `<div class="spacer"></div>`;
    })
    .join("");
  return htmlFile("search/lyrics", { coverUrl, title, artist, formattedLyrics });
}
async function requestLyrics(params = {}) {
  const { data } = await axios.get(API_URL, {
    params,
    headers: {
      "User-Agent": CONFIG.USER_AGENT
    },
    timeout: CONFIG.TIMEOUT
  });
  return data;
}

function recordSession(chatId, messageId, lastQuery, lastSongId, songTitle) {
  if (!chatId) return;
  initDB();
  if (!app.db.geniusLyrics[chatId]) {
    app.db.geniusLyrics[chatId] = {
      query: lastQuery || null,
      last_song_id: lastSongId || null,
      title: songTitle || null,
      msgIds: [],
      lastMsgId: null,
      updatedAt: Date.now(),
      expireTime: Date.now() + SESSION_TIMEOUT
    };
  }
  const s = app.db.geniusLyrics[chatId];
  if (lastQuery) s.query = lastQuery;
  if (lastSongId) s.last_song_id = lastSongId;
  if (songTitle) s.title = songTitle;
  if (messageId) {
    if (!Array.isArray(s.msgIds)) s.msgIds = [];
    if (!s.msgIds.includes(messageId)) s.msgIds.push(messageId);
    s.lastMsgId = messageId;
  }
  s.updatedAt = Date.now();
  s.expireTime = Date.now() + SESSION_TIMEOUT;
  saveDB();
}
export default {
  name: "lyrics",
  aliases: ["lirik", "genius", "lyric", "liriklagu"],
  description:
    "Cari lirik lagu resmi, info track & render aesthetic image canvas via Genius Lyrics v13.",
  category: "Search",
  limit: true,
  example: "lyrics Adele Hello\nlyrics --id 2332455\nBalas pesan bot untuk mencari lagu terkait.",
  async before({ msg, sock, ctx }) {
    try {
      const chatId = ctx?.id || msg?.key?.remoteJid;
      if (!chatId) return;
      initDB();
      if (!app.db.geniusLyrics[chatId]) return;
      const isFromMe = Boolean(msg?.key?.fromMe || ctx?.isFromMe);
      if (isFromMe) return;
      const sessionData = app.db.geniusLyrics[chatId];
      if (Date.now() > sessionData.expireTime) {
        delete app.db.geniusLyrics[chatId];
        saveDB();
        return;
      }
      const quotedStanzaId =
        ctx?.quoted?.id || msg?.message?.extendedTextMessage?.contextInfo?.stanzaId;
      const isQuoting =
        quotedStanzaId &&
        (quotedStanzaId === sessionData.lastMsgId ||
          (Array.isArray(sessionData.msgIds) && sessionData.msgIds.includes(quotedStanzaId)));
      if (!isQuoting) return;
      const userText = (
        ctx?.text ||
        ctx?.query ||
        msg?.message?.conversation ||
        msg?.message?.extendedTextMessage?.text ||
        ""
      ).trim();
      const prefixList = [".", "#", "!", "/", ctx?.prefix].filter(Boolean);
      if (prefixList.some(p => userText.startsWith(p))) return;
      if (!userText) return;
      if (/^\d+$/.test(userText.trim())) {
        if (typeof ctx?.react === "function") await ctx.react("⏳");
        const songDetail = await requestLyrics({
          action: "detail",
          id: userText.trim()
        });
        const song = songDetail?.result;
        if (!song) return;
        const lyricsText = extractLyricsDom(song.lyrics?.dom).trim() || "Lirik tidak tersedia.";
        const html = genLyricsHtml(song, lyricsText);
        const { url: canvasUrl, buffer: canvasBuffer } = await renderHtmlToImage(html);
        const thumbUrl = canvasUrl || song.song_art_image_url || song.header_image_url;
        const bodyText =
          `–  *G E N I U S  L Y R I C S*\n\n` +
          `┌  ◦  *Judul* : ${song.full_title || song.title}\n` +
          `├  ◦  *Artis* : ${song.artist_names || "-"}\n` +
          `├  ◦  *Album* : ${song.album?.name || "-"}\n` +
          `├  ◦  *Rilis* : ${song.release_date_for_display || "-"}\n` +
          `└  ◦  *Link* : ${song.url || "-"}\n\n` +
          `───  *L I R I K*  ───\n\n` +
          lyricsText;
        const buttons = [
          {
            name: "cta_copy",
            display_text: "📄 Salin Lirik",
            copy_code: lyricsText
          }
        ];
        if (canvasUrl) {
          buttons.push({
            name: "cta_url",
            display_text: "🖼️ Download Canvas Card",
            url: canvasUrl
          });
        }
        let sentMsg;
        if (typeof ctx.send.cta === "function") {
          sentMsg = await ctx.send.cta(bodyText, `_Genius Music Canvas_`, buttons, {
            media: thumbUrl || null,
            quoted: msg
          });
        } else if (canvasBuffer) {
          sentMsg = await ctx.send.to(
            ctx.id,
            {
              image: canvasBuffer,
              caption: bodyText
            },
            {
              quoted: msg
            }
          );
        } else if (thumbUrl) {
          sentMsg = await ctx.send.to(
            ctx.id,
            {
              image: {
                url: thumbUrl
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
        recordSession(chatId, newMsgId, sessionData.query, song.id, song.title);
        if (typeof ctx?.react === "function") await ctx.react("✨");
        return true;
      }
    } catch (e) {
      console.error("[LYRICS BEFORE ERROR]:", e.message);
    }
  },
  async execute({ sock, ctx, msg }) {
    try {
      const chatId = ctx.id;
      const senderId =
        ctx.sender || ctx.author || msg.key?.participant || msg.key?.remoteJid || ctx.id;
      initDB(senderId, ctx.pushName);
      let rawText = ctx.args?.join(" ")?.trim() || "";
      if (!rawText && ctx.text) {
        const raw = ctx.text.trim();
        const firstWord = raw.split(/\s+/)[0].toLowerCase();
        if (
          ["lyrics", "lirik", "genius", "lyric", "liriklagu"].some(alias =>
            firstWord.endsWith(alias)
          )
        ) {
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
        if (app.db.geniusLyrics[chatId]) {
          delete app.db.geniusLyrics[chatId];
          saveDB();
          return ctx.reply("🧹 *Sesi pencarian lirik berhasil direset!*");
        }
        return ctx.reply("ℹ️ Tidak ada sesi pencarian lirik yang aktif di percakapan ini.");
      }
      const { flags, cleanPrompt } = parseFlags(rawText, {
        alias: { query: ["q", "query"], id: ["song", "id", "songid"] }
      });
      if (flags.id || flags.song_id || /^\d+$/.test(cleanPrompt)) {
        await ctx.react("⏳");
        const songId = flags.id || flags.song_id || cleanPrompt;
        const res = await requestLyrics({
          action: "detail",
          id: songId
        });
        const song = res?.result;
        if (!song) {
          await ctx.react("❌");
          return ctx.fail("Detail lagu dan lirik tidak ditemukan.");
        }
        const lyricsText =
          extractLyricsDom(song.lyrics?.dom).trim() ||
          "Lirik teks tidak ditemukan atau lagu instrumental.";
        const html = genLyricsHtml(song, lyricsText);
        const { url: canvasUrl, buffer: canvasBuffer } = await renderHtmlToImage(html);
        const thumbUrl = canvasUrl || song.song_art_image_url || song.header_image_url;
        const bodyText =
          `–  *G E N I U S  L Y R I C S*\n\n` +
          `┌  ◦  *Judul* : ${song.full_title || song.title}\n` +
          `├  ◦  *Artis* : ${song.artist_names || "-"}\n` +
          `├  ◦  *Album* : ${song.album?.name || "-"}\n` +
          `├  ◦  *Rilis* : ${song.release_date_for_display || "-"}\n` +
          `└  ◦  *Link* : ${song.url || "-"}\n\n` +
          `───  *L I R I K*  ───\n\n` +
          lyricsText;
        const buttons = [
          {
            name: "cta_copy",
            display_text: "📄 Salin Lirik",
            copy_code: lyricsText
          }
        ];
        if (canvasUrl) {
          buttons.push({
            name: "cta_url",
            display_text: "🖼️ Download Canvas Card",
            url: canvasUrl
          });
        }
        let sentMsg;
        if (typeof ctx.send.cta === "function") {
          sentMsg = await ctx.send.cta(bodyText, `_Genius Music Canvas_`, buttons, {
            media: thumbUrl || null,
            quoted: msg
          });
        } else if (canvasBuffer) {
          sentMsg = await ctx.send.to(
            ctx.id,
            {
              image: canvasBuffer,
              caption: bodyText
            },
            {
              quoted: msg
            }
          );
        } else if (thumbUrl) {
          sentMsg = await ctx.send.to(
            ctx.id,
            {
              image: {
                url: thumbUrl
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
        recordSession(chatId, sentMsgId, null, song.id, song.title);
        await ctx.react("✨");
        return;
      }
      const searchQuery = flags.query || cleanPrompt;
      if (!searchQuery) {
        const guideText = `–  *G E N I U S  L Y R I C S*

Pencarian database lirik lagu resmi dari Genius.com dengan aesthetic visual canvas generator.

┌  ◦  *Cari Lirik Lagu* :
│  └ \`${prefix}lyrics Adele - Hello\`
│
├  ◦  *Ambil via Song ID Langsung* :
│  └ \`${prefix}lyrics --id 2332455\`
│
├  ◦  *Fitur Tambahan* :
│  ├ 📄 Tombol CTA Salin Lirik Teks Otomatis
│  └ 🖼️ Render Canvas Lirik Card & Link Download
│
└  ◦  *Flags Tambahan* :
   ├ \`--id <song_id>\` (Lihat detail lirik)
   ├ \`--page <nomor>\` (Navigasi halaman)
   └ \`--reset\` (Hapus sesi obrolan)`;
        return ctx.reply(guideText, {
          quoted: msg
        });
      }
      await ctx.react("🔍");
      const searchRes = await requestLyrics({
        action: "search",
        query: searchQuery
      });
      const rawResults = searchRes?.result || [];
      const songList = rawResults.map(item => item.result).filter(Boolean);
      if (!songList.length) {
        await ctx.react("❌");
        return ctx.fail(`Tidak ditemukan lagu dengan query "${searchQuery}".`);
      }
      const page = Math.max(1, Number(flags.page) || 1);
      const totalPages = Math.ceil(songList.length / CONFIG.ITEMS_PER_PAGE) || 1;
      const pageItems = songList.slice(
        (page - 1) * CONFIG.ITEMS_PER_PAGE,
        page * CONFIG.ITEMS_PER_PAGE
      );
      const rows = pageItems.map((song, idx) => {
        const globalIdx = (page - 1) * CONFIG.ITEMS_PER_PAGE + idx + 1;
        const title = (song.title || "Untitled").slice(0, 24);
        const artist = song.artist_names || "Unknown Artist";
        return {
          title: `${globalIdx}. ${title}`,
          id: `${prefix}lyrics --id ${song.id}`,
          description: `${artist} • ID: ${song.id}`.slice(0, 60)
        };
      });
      const baseCmd = `${prefix}lyrics ${searchQuery}`;
      const buttons = [
        {
          name: "single_select",
          buttonParamsJson: JSON.stringify({
            title: `PILIH LAGU (${pageItems.length})`,
            sections: [
              {
                title: `HASIL: "${searchQuery.toUpperCase()}" (Hal ${page}/${totalPages})`,
                rows
              }
            ]
          })
        }
      ];
      if (page > 1) {
        buttons.push({
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: `⬅️ Hal ${page - 1}`,
            id: `${baseCmd} --page ${page - 1}`
          })
        });
      }
      if (page < totalPages) {
        buttons.push({
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: `➡️ Hal ${page + 1}`,
            id: `${baseCmd} --page ${page + 1}`
          })
        });
      }
      const bodyText =
        `–  *G E N I U S  -  S E A R C H*\n\n` +
        `┌  ◦  *Query* : "${searchQuery}"\n` +
        `├  ◦  *Ditemukan* : ${songList.length} Lagu\n` +
        `└  ◦  *Halaman* : ${page} / ${totalPages}\n\n` +
        `_Pilih lagu dari menu di bawah untuk membuka lirik dan generate image canvas:_`;
      const options = {
        params: {
          bottom_sheet: {
            in_thread_buttons_limit: 1,
            divider_indices: [1],
            list_title: `Genius Search`,
            button_title: `Buka Hal ${page}`
          }
        },
        quoted: msg
      };
      let sentMsg;
      if (typeof ctx.send.cta === "function") {
        sentMsg = await ctx.send.cta(bodyText, "", buttons, options);
      } else {
        let fallback =
          `${bodyText}\n\n` + rows.map(r => `• *${r.title}*\n  Perintah: \`${r.id}\``).join("\n\n");
        if (totalPages > 1) {
          fallback += `\n\n_Pindah Halaman: Ketik \`${baseCmd} --page ${page < totalPages ? page + 1 : page - 1}\`_`;
        }
        sentMsg = await ctx.reply(fallback);
      }
      const sentMsgId = sentMsg?.key?.id;
      recordSession(chatId, sentMsgId, searchQuery);
      await ctx.react("✨");
    } catch (error) {
      console.error("[Lyrics Error]:", error?.message || error);
      await ctx.react("❌");
      const errMsg =
        error.response?.data?.error || error.message || "Gagal memproses pencarian lirik Genius.";
      ctx.fail(`Terjadi kendala: ${errMsg}`);
    }
  }
};
