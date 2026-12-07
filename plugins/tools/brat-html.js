import fs from "fs";
import os from "os";
import path from "path";
import { fileURLToPath } from "url";

import axios from "axios";

import db from "@/db/index.js";
import { writeExifVid } from "@/media/exif.js";
import { bratVideo } from "@/render/fallback.js";
import { parseFlags } from "@/core/flags.js";
import * as ffmpeg from "@/media/ffmpeg.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TEMPLATE_DIR = path.resolve(__dirname, "../../src/render/templates/brat-html");
const API_URL = `${app.config?.api?.wudysoft}/api/tools/html2vid/v1`;
const DEFAULT_TPL = "fire";
const OUT_SIZE = 512;
const TEXT_PLACEHOLDER = "{{TEXT}}";
const MAX_TEXT_LEN = 80;
const ITEMS_PER_PAGE = 7;
const EMOJI_CDN = "https://cdn.jsdelivr.net/npm/emoji-datasource-apple@15.1.2/img/apple/64/";

function initDB(jid = null, name = "") {
  if (!app.db) app.db = {};
  if (!app.db.user) app.db.user = {};
  if (!app.db.bratHtml) app.db.bratHtml = {};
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

async function probeSize(file) {
  const size = await ffmpeg.probeSize(file);
  if (!size.width || !size.height) throw new Error("Stream video tidak ditemukan");
  return size;
}
async function cropTo512(input, output) {
  const { width, height } = await probeSize(input);
  let vf;
  if (width >= OUT_SIZE && height >= OUT_SIZE) {
    vf = `crop=${OUT_SIZE}:${OUT_SIZE}`;
  } else {
    vf = `scale=${OUT_SIZE}:${OUT_SIZE}:force_original_aspect_ratio=increase,crop=${OUT_SIZE}:${OUT_SIZE}`;
  }
  await ffmpeg.runEncode(
    enc => ["-i", input, "-vf", vf, ...enc, "-an", "-movflags", "+faststart", output],
    {
      crf: 18,
      quality: "fast"
    }
  );
  const out = await probeSize(output);
  if (out.width !== OUT_SIZE || out.height !== OUT_SIZE) {
    throw new Error(`Output bukan ${OUT_SIZE}x${OUT_SIZE}: ${out.width}x${out.height}`);
  }
}

function escapeHtml(text) {
  return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function emojiToImgHtml(escapedText) {
  let regex;
  try {
    regex = new RegExp(
      String.raw`(?:\p{Emoji_Presentation}|\p{Emoji}\uFE0F)(?:\p{Emoji_Modifier}|\uFE0F|\u20E3)?(?:\u200D(?:\p{Emoji_Presentation}|\p{Emoji}\uFE0F)(?:\p{Emoji_Modifier}|\uFE0F|\u20E3)?)*`,
      "gu"
    );
  } catch {
    try {
      regex = /[\u{1F000}-\u{1FAFF}]|[\u{2600}-\u{27BF}]/gu;
    } catch {
      regex = new RegExp("[\\uD800-\\uDBFF][\\uDC00-\\uDFFF]", "g");
    }
  }
  return escapedText.replace(regex, emoji => {
    const cp = [...emoji]
      .map(c => {
        const n = c.codePointAt(0);
        const h = n.toString(16);
        return n <= 65535 ? h.padStart(4, "0") : h;
      })
      .join("-");
    return `<img class="emoji inline" alt="${emoji}" style="height: 1.1em; width: 1.1em; vertical-align: -0.2em; display: inline-block; object-fit: contain;" src="${EMOJI_CDN}${cp}.png">`;
  });
}

function listTemplates() {
  try {
    return fs
      .readdirSync(TEMPLATE_DIR)
      .filter(f => f.endsWith(".html"))
      .map(f => f.replace(/\.html$/i, ""));
  } catch {
    return [];
  }
}

function loadTemplate(name) {
  const safe = String(name || "").replace(/[^a-z0-9_-]/gi, "");
  if (!safe) throw new Error("Nama template tidak valid");
  const file = path.join(TEMPLATE_DIR, `${safe}.html`);
  if (!fs.existsSync(file)) {
    throw new Error(`Template "${safe}" tidak ditemukan.`);
  }
  return fs.readFileSync(file, "utf-8");
}

async function renderHtml(html) {
  const res = await axios.post(
    API_URL,
    {
      html: html
    },
    {
      headers: {
        "Content-Type": "application/json"
      },
      responseType: "arraybuffer",
      timeout: 18e4,
      maxContentLength: 100 * 1024 * 1024,
      maxBodyLength: 100 * 1024 * 1024
    }
  );
  return Buffer.from(res.data);
}

function extractText(cleanText, ctx) {
  if (cleanText) return cleanText;
  const q = ctx.quoted;
  if (!q) return "";
  const candidates = [
    q.text,
    q.body,
    q.caption,
    q.conversation,
    q.message?.conversation,
    q.message?.extendedTextMessage?.text,
    q.message?.imageMessage?.caption,
    q.message?.videoMessage?.caption
  ];
  for (const c of candidates) {
    if (typeof c === "string" && c.trim()) {
      return c.trim();
    }
  }
  return "";
}

function unlinkSafe(p) {
  try {
    if (p && fs.existsSync(p)) fs.unlinkSync(p);
  } catch {}
}
export default {
  name: "brathtml",
  aliases: ["bhtml", "bratweb", "htmlstiker", "htmstiker"],
  description:
    "Render template HTML animasi brat menjadi stiker/video dengan tema tersimpan di DB.",
  category: "Tools",
  example:
    ".brathtml Hello World 🍎\n.brathtml --settheme fire\n.brathtml --list\n.brathtml --t neon Halo Dunia 🔥",
  async execute({ sock, ctx, msg }) {
    const tmpDir = os.tmpdir();
    const stamp = Date.now() + "_" + Math.random().toString(36).slice(2, 8);
    const rawFile = path.join(tmpDir, `brat_raw_${stamp}.mp4`);
    const cropFile = path.join(tmpDir, `brat_crop_${stamp}.mp4`);
    try {
      const chatId = ctx.id;
      const senderId =
        ctx.sender || ctx.author || msg?.key?.participant || msg?.key?.remoteJid || ctx.id;
      initDB(senderId, ctx.pushName);
      let rawText = (ctx.query || ctx.args?.join(" ") || "").trim();
      if (!rawText && ctx.text) {
        const raw = ctx.text.trim();
        const firstWord = raw.split(/\s+/)[0].toLowerCase();
        if (
          ["brathtml", "bhtml", "bratweb", "htmlstiker", "htmstiker"].some(alias =>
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
        if (app.db.bratHtml[chatId]) {
          delete app.db.bratHtml[chatId];
          saveDB();
          return ctx.reply("🧹 *Tema Brat HTML berhasil direset ke bawaan (fire)!*");
        }
        return ctx.reply("ℹ️ Belum ada pengaturan tema kustom pada obrolan ini.");
      }
      const { flags, cleanText } = parseFlags(rawText, {
        alias: {
          template: ["t", "template", "tmp", "tpl", "theme", "tema"],
          settheme: ["settheme", "settema", "st"],
          duration: ["d", "duration", "dur", "length"],
          video: ["v", "video", "vid", "gif"],
          list: ["ls", "list", "listtpl", "daftartema"],
          search: ["q", "query", "cari", "search"],
          page: ["p", "page", "halaman", "hal"],
          help: ["h", "help", "bantuan"]
        }
      });
      if (flags.settheme) {
        const chosenTheme = String(flags.settheme).toLowerCase().trim();
        const availableTemplates = listTemplates();
        if (!availableTemplates.includes(chosenTheme)) {
          return ctx.fail(
            `Tema *"${chosenTheme}"* tidak ditemukan!\n\n_Ketik \`${prefix}brathtml --list\` untuk melihat daftar tema._`
          );
        }
        if (!app.db.bratHtml[chatId]) app.db.bratHtml[chatId] = {};
        app.db.bratHtml[chatId].theme = chosenTheme;
        app.db.bratHtml[chatId].updatedAt = Date.now();
        saveDB();
        await ctx.react("✅");
        return ctx.reply(
          `–  *B R A T   H T M L*\n\n` +
            `┌  ◦  *Tema Aktif* : ${chosenTheme.toUpperCase()}\n` +
            `└  ◦  *File Template* : \`${chosenTheme}.html\`\n\n` +
            `_Tema berhasil disimpan! Ketik \`${prefix}brathtml <teks>\` untuk langsung membuat brat dengan tema ini._`
        );
      }
      if (flags.list || flags.daftartema || rawText.startsWith("--list") || flags.page) {
        await ctx.react("⏳");
        const allTemplates = listTemplates();
        if (!allTemplates.length) {
          await ctx.react("❌");
          return ctx.fail(`Tidak ada template .html di folder template.`);
        }
        let searchQuery = flags.search || "";
        if (!searchQuery && !flags.page && cleanText && !/^(?:hal|page|\d+)$/i.test(cleanText)) {
          searchQuery = cleanText;
        }
        let matchedTemplates = allTemplates;
        if (searchQuery && searchQuery !== "true") {
          const kw = searchQuery.toLowerCase();
          matchedTemplates = allTemplates.filter(t => t.toLowerCase().includes(kw));
        }
        if (!matchedTemplates.length) {
          await ctx.react("❌");
          return ctx.fail(`Tema tidak ditemukan dengan kata kunci "${searchQuery}".`);
        }
        const page = Math.max(1, Number(flags.page) || 1);
        const totalPages = Math.ceil(matchedTemplates.length / ITEMS_PER_PAGE) || 1;
        const pageItems = matchedTemplates.slice(
          (page - 1) * ITEMS_PER_PAGE,
          page * ITEMS_PER_PAGE
        );
        const rows = pageItems.map((tpl, idx) => {
          const globalIdx = (page - 1) * ITEMS_PER_PAGE + idx + 1;
          return {
            title: `${globalIdx}. ${tpl.toUpperCase()}`,
            id: `${prefix}brathtml --settheme "${tpl}"`,
            description: `Jadikan tema default: ${tpl}`
          };
        });
        let baseCmd = `${prefix}brathtml`;
        if (searchQuery && searchQuery !== "true") baseCmd += ` --search "${searchQuery}"`;
        else baseCmd += ` --list`;
        const buttons = [
          {
            name: "single_select",
            buttonParamsJson: JSON.stringify({
              title: `PILIH TEMA BRAT (${pageItems.length})`,
              sections: [
                {
                  title: `TEMA TERSEDIA (Hal ${page}/${totalPages})`,
                  rows: rows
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
        const activeTheme = app.db.bratHtml[chatId]?.theme || DEFAULT_TPL;
        const bodyText =
          `–  *B R A T   H T M L  -  T E M A*\n\n` +
          `┌  ◦  *Tema Aktif Saat Ini* : ${activeTheme.toUpperCase()}\n` +
          `├  ◦  *Total Tema* : ${matchedTemplates.length}\n` +
          `└  ◦  *Halaman* : ${page} / ${totalPages}\n\n` +
          `_Pilih tema dari menu tombol di bawah untuk menyetel tema brat default:_`;
        const options = {
          params: {
            bottom_sheet: {
              in_thread_buttons_limit: 1,
              divider_indices: [1],
              list_title: `Brat HTML • Themes`,
              button_title: `Buka Hal ${page}`
            }
          },
          quoted: msg
        };
        if (typeof ctx.send.cta === "function") {
          await ctx.send.cta(bodyText, "", buttons, options);
        } else {
          let fallback =
            `${bodyText}\n\n` + rows.map(r => `• *${r.title}*\n  Set: \`${r.id}\``).join("\n\n");
          if (totalPages > 1) {
            fallback += `\n\n_Pindah Halaman: \`${baseCmd} --page ${page < totalPages ? page + 1 : page - 1}\`_`;
          }
          await ctx.reply(fallback);
        }
        await ctx.react("✅");
        return;
      }
      const text = extractText(cleanText, ctx);
      const sessionTheme = app.db.bratHtml[chatId]?.theme;
      const activeTheme = sessionTheme || DEFAULT_TPL;
      if (!text || flags.help) {
        const activeDisplay = sessionTheme
          ? `${sessionTheme.toUpperCase()} (Kustom)`
          : `${DEFAULT_TPL.toUpperCase()} (Default)`;
        const guideText = `–  *B R A T   H T M L*

Generator stiker teks Brat animasi berbasis HTML5 & FFmpeg.

┌  ◦  *Tema Aktif* : ${activeDisplay}
│
├  ◦  *Pembuatan Standar (Stiker)* :
│  ├ Ketik teks: \`${prefix}brathtml Halo Dunia 🍎\`
│  └ Balas/reply pesan teks: \`${prefix}brathtml\`
│
├  ◦  *Kirim Format Video (GIF Playback)* :
│  └ \`${prefix}brathtml --video Halo Dunia\`
│
├  ◦  *Pilih Tema (CTA Menu)* :
│  ├ \`${prefix}brathtml --list\` (Daftar semua tema)
│  └ \`${prefix}brathtml --search fire\` (Cari tema tertentu)
│
├  ◦  *Set Tema Bawaan Permanen* :
│  └ \`${prefix}brathtml --settheme <nama_tema>\`
│
└  ◦  *Parameter Flag Tambahan* :
   ├ \`--t <nama_tema>\` (Gunakan tema sekali pakai)
   ├ \`--search <nama>\` (Cari tema)
   ├ \`--video\` (Kirim stiker animasi sebagai format video)
   └ \`--reset\` (Kembalikan tema obrolan ke default)`;
        return ctx.reply(guideText, {
          quoted: msg
        });
      }
      if (text.length > MAX_TEXT_LEN) {
        return ctx.fail(
          `Teks terlalu panjang (maksimum ${MAX_TEXT_LEN} karakter, saat ini ${text.length}).`
        );
      }
      await ctx.react("⏳");
      const tplName = (typeof flags.template === "string" ? flags.template : activeTheme)
        .toLowerCase()
        .trim();
      const template = loadTemplate(tplName);
      if (!template.includes(TEXT_PLACEHOLDER)) {
        throw new Error(`Template "${tplName}" tidak memiliki placeholder ${TEXT_PLACEHOLDER}`);
      }
      const safeText = emojiToImgHtml(escapeHtml(text));
      const html = template.split(TEXT_PLACEHOLDER).join(safeText);
      // API html2vid gagal (500/jaringan/hasil rusak) → brat animasi murni ffmpeg (kata muncul satu per satu).
      let rawBuf = null;
      try {
        rawBuf = await renderHtml(html);
        if (!rawBuf || rawBuf.length < 2e3) throw new Error("Hasil render kosong atau data rusak.");
      } catch (renderErr) {
        console.log(
          `[ BRAT ] html2vid gagal (${renderErr?.message || renderErr}) → fallback ffmpeg`
        );
        rawBuf = await bratVideo(text);
      }
      fs.writeFileSync(rawFile, rawBuf);
      await cropTo512(rawFile, cropFile);
      const finalBuf = fs.readFileSync(cropFile);
      if (flags.video) {
        await ctx.send.to(
          ctx.id,
          {
            video: finalBuf,
            mimetype: "video/mp4",
            gifPlayback: true
          },
          {
            quoted: msg
          }
        );
      } else {
        const exif = {
          packname: app.config?.name || "Brat HTML",
          author: `${tplName.toUpperCase()} • ${app.config?.author?.name || "Wudysoft"}`,
          categories: ["🤖"]
        };
        const stickerBuf = await writeExifVid(finalBuf, exif, {});
        if (!stickerBuf) throw new Error("Gagal konversi video ke stiker.");
        await ctx.send.to(
          ctx.id,
          {
            sticker: stickerBuf
          },
          {
            quoted: msg
          }
        );
      }
      await ctx.react("✨");
    } catch (error) {
      console.error("[brathtml Error]:", error?.message || error);
      await ctx.react("❌");
      ctx.fail(`Gagal render brat: ${error?.message || error}`);
    } finally {
      unlinkSafe(rawFile);
      unlinkSafe(cropFile);
    }
  }
};
