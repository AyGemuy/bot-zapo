import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import axios from "axios";

import { parseFlags } from "@/helper/utils/util.js";
import { orThrow } from "@/media/fallback-api.js";
import * as ffmpeg from "@/media/ffmpeg.js";
import { render as htmlFile } from "@data/html/index.js";
const CONFIG = {
  API_URL: `${app.config?.api?.wudysoft}/api/sound/tts/v54`,
  DEFAULT_VOICE: "Kore",
  DEFAULT_ANIME_VOICE: "anime-girl",
  DEFAULT_LANG: "english",
  TIMEOUT: 6e4,
  USER_AGENT: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 ...",
  FFMPEG_BITRATE: "12k",
  FFMPEG_SAMPLE_RATE: 16e3,
  FFMPEG_APP: "voip",
  FFMPEG_FRAME_MS: 60
};

function initDB(jid = null, name = "") {
  if (!app.db) app.db = {};
  if (!app.db.user) app.db.user = {};
  if (!app.db.anyToSpeech) app.db.anyToSpeech = {};
  if (jid && !app.db.user[jid]) {
    app.db.user[jid] = {
      name: name || "",
      money: 1e4,
      exp: 0
    };
  }
}

function saveDB() {
  if (typeof db?.write === "function" && app.db) db.write(app.db);
}

async function requestTTS(payload) {
  const res = await axios.post(CONFIG.API_URL, payload, {
    headers: {
      "Content-Type": "application/json",
      "User-Agent": CONFIG.USER_AGENT
    },
    timeout: CONFIG.TIMEOUT
  });
  const data = res.data;
  if (!data?.status) {
    throw new Error(data?.error || data?.message || "Response status false");
  }
  return data;
}

function ffmpegConvert(inputPath, outputPath, opts = {}) {
  const bitrate = opts.bitrate || CONFIG.FFMPEG_BITRATE;
  const sampleRate = opts.sampleRate || CONFIG.FFMPEG_SAMPLE_RATE;
  const app = opts.application || CONFIG.FFMPEG_APP;
  const frameMs = opts.frameMs || CONFIG.FFMPEG_FRAME_MS;
  return new Promise((resolve, reject) => {
    const args = [
      "-y",
      "-i",
      inputPath,
      "-vn",
      "-ac",
      "1",
      "-ar",
      String(sampleRate),
      "-c:a",
      "libopus",
      "-b:a",
      bitrate,
      "-vbr",
      "on",
      "-application",
      app,
      "-frame_duration",
      String(frameMs),
      "-compression_level",
      "10",
      "-f",
      "webm",
      "-fflags",
      "+bitexact",
      "-flags:a",
      "+bitexact",
      outputPath
    ];
    ffmpeg.runFfmpeg(args).then(() => resolve(outputPath), reject);
  });
}

function genVizHTML({ audioBase64, title, subtitle, accent = "#2e7d5b" }) {
  return htmlFile("ai/ttsrich", { title, accent, subtitle, audioBase64, avg });
}
export default {
  name: "ttsrich",
  aliases: ["richspeech", "ttshtml", "speechrich", "ttsvisual", "vtts"],
  description:
    "TTS AI dengan konversi ffmpeg + visualizer HTML glass liquid premium (audioplayer interaktif).",
  category: "AI",
  limit: true,
  example:
    "ttsrich Halo semua, ini demo visualizer\n" +
    "ttsrich --anime Konnichiwa minna!\n" +
    "ttsrich --voice Kore --lang indonesian Selamat pagi",
  async execute({ sock, ctx, msg }) {
    const prefix = ctx.prefix || ".";
    const botName = app.config?.name || "bot-zapo";
    const footer = app.config.footer || app.config?.footer || `_${botName}_`;
    const targetJid = ctx.chat || ctx.id;
    const stamp = Date.now();
    const inFile = path.join(os.tmpdir(), `ttsrich_${stamp}_in.bin`);
    const outFile = path.join(os.tmpdir(), `ttsrich_${stamp}_out.webm`);
    function cleanup() {
      try {
        fs.unlinkSync(inFile);
      } catch {}
      try {
        fs.unlinkSync(outFile);
      } catch {}
    }
    try {
      const senderId =
        ctx.sender || ctx.author || msg.key?.participant || msg.key?.remoteJid || ctx.id;
      initDB(senderId, ctx.pushName);
      let rawText = (ctx.query || "").trim();
      if (!rawText && ctx.quoted?.text) rawText = ctx.quoted.text.trim();
      const userSession = app.db.anyToSpeech[senderId] || null;
      const { flags, cleanText } = parseFlags(rawText, { raw: true });
      const isAnime =
        flags.anime !== undefined
          ? flags.anime === true || String(flags.anime) === "true"
          : userSession
            ? userSession.anime
            : false;
      const selectedVoice =
        flags.voice ||
        flags.slug ||
        userSession?.voice ||
        (isAnime ? CONFIG.DEFAULT_ANIME_VOICE : CONFIG.DEFAULT_VOICE);
      const selectedLang = flags.lang || userSession?.lang || CONFIG.DEFAULT_LANG;
      const textToSpeak = cleanText || flags.text;
      if (!textToSpeak) {
        return ctx.reply(
          `– *T T S  R I C H*\n\n` +
            `┌ ◦ *Active Voice* : ${userSession?.name || selectedVoice}\n` +
            `│ ◦ *Mode* : ${isAnime ? "Anime" : "Standard"}\n` +
            `└ ◦ *Pipeline* : TTS v54 ➜ FFmpeg (opus mono 48k) ➜ HTML Glass Visualizer\n\n` +
            `– *U S A G E*\n\n` +
            `┌ ◦ ${prefix}ttsrich <teks>\n` +
            `│ ◦ ${prefix}ttsrich --anime <teks>\n` +
            `│ ◦ ${prefix}ttsrich --voice Kore <teks>\n` +
            `└ ◦ ${prefix}ttsrich --lang indonesian <teks>\n\n` +
            `_Hasil: rich HTML interaktif dengan waveform, seek bar & tombol play._\n\n` +
            `${footer}`
        );
      }
      if (textToSpeak.length > 500) {
        return ctx.reply(
          `– *E R R O R*\n\n` +
            `┌ ◦ *Info* : Teks maksimal 500 karakter (saat ini ${textToSpeak.length}).\n\n${footer}`
        );
      }
      await ctx.react("⏳");
      const data = await requestTTS({
        action: "create",
        text: String(textToSpeak),
        anime: isAnime,
        voice: String(selectedVoice),
        slug: String(selectedVoice),
        lang: selectedLang,
        vibe: flags.vibe || userSession?.vibe || "none",
        provider: flags.provider || userSession?.provider || "gemini"
      });
      const audioUrl = data?.result?.audio_url;
      if (!audioUrl) throw new Error("Gagal mendapatkan URL audio dari API TTS.");
      await ctx.react("📥");
      const audioResp = await axios.get(audioUrl, {
        responseType: "arraybuffer",
        timeout: CONFIG.TIMEOUT,
        headers: {
          "User-Agent": CONFIG.USER_AGENT
        }
      });
      fs.writeFileSync(inFile, Buffer.from(audioResp.data));
      let ffPreset;
      if (flags.tiny) {
        ffPreset = {
          bitrate: "8k",
          sampleRate: 12e3,
          application: "voip",
          frameMs: 60
        };
      } else if (flags.hifi) {
        ffPreset = {
          bitrate: "32k",
          sampleRate: 48e3,
          application: "audio",
          frameMs: 60
        };
      } else {
        ffPreset = {};
      }
      await ctx.react("🎛️");
      let buf;
      try {
        await ffmpegConvert(inFile, outFile, ffPreset); // ffmpeg dulu
        buf = fs.readFileSync(outFile);
        if (!buf.length) throw new Error("Hasil konversi ffmpeg kosong.");
      } catch (e) {
        buf = await orThrow(e, fs.readFileSync(inFile), "ogg", "ttsrich"); // gagal → API
      }
      const base64 = buf.toString("base64");
      const sizeKb = (buf.length / 1024).toFixed(1);
      if (!app.db.anyToSpeech[senderId]) {
        app.db.anyToSpeech[senderId] = {
          voice: selectedVoice,
          name: flags.name || selectedVoice,
          anime: isAnime,
          lang: selectedLang,
          updatedAt: Date.now()
        };
      } else {
        app.db.anyToSpeech[senderId].voice = selectedVoice;
        app.db.anyToSpeech[senderId].updatedAt = Date.now();
      }
      saveDB();
      const displayName = flags.name || userSession?.name || selectedVoice;
      const subtitle = `${isAnime ? "Anime" : "Standard"} • ${selectedLang} • ${textToSpeak.length} chars • ${sizeKb}KB`;
      const html = genVizHTML({
        audioBase64: base64,
        title: displayName,
        subtitle,
        accent: "#2e7d5b"
      });
      cleanup();
      await ctx.react("🎨");
      const richTitle = `🎙️ ${displayName}`;
      if (typeof ctx.send.html === "function") {
        await ctx.send.html({
          title: richTitle,
          html,
          quoted: msg
        });
      } else {
        await ctx.send.to(
          targetJid,
          {
            document: Buffer.from(html, "utf-8"),
            mimetype: "text/html",
            fileName: `ttsrich_${stamp}.html`,
            caption:
              `🎙️ *${displayName}*\n` +
              `_${textToSpeak.slice(0, 120)}${textToSpeak.length > 120 ? "..." : ""}_`
          },
          {
            quoted: msg
          }
        );
      }
      await ctx.react("✅");
    } catch (error) {
      console.error("[TTSRich Error]:", error);
      cleanup();
      await ctx.react("❌");
      const errMsg =
        error.response?.data?.error ||
        error.response?.data?.message ||
        error.message ||
        "Kesalahan internal.";
      ctx.reply(
        `– *E R R O R*\n\n` +
          `┌ ◦ *Info* : ${errMsg}\n` +
          `└ ◦ *Command* : ${ctx.command || "ttsrich"}\n\n${footer}`
      );
    }
  }
};
