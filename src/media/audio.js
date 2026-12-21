import fs from "node:fs";
import path from "node:path";
import axios from "axios";
import { orThrow } from "@/media/fallback-api.js";
import { runFfmpeg } from "@/media/ffmpeg.js";
import { TMP } from "@/core/paths.js";

import { autobind } from "@/helper/autobind.js";
const TMP_DIR = path.join(TMP, "audio");

const EIGHT_D_OPTIONS = [
  "-af",
  "apulsator=hz=0.125:mode=sine:width=1,extrastereo=m=1.2",
  "-vn",
  "-ac",
  "2",
  "-codec:a",
  "libmp3lame",
  "-b:a",
  "192k"
];

/** audio: kumpulan fungsi modul ini dibungkus kelas (instance tunggal; fungsi bernama diekspor sebagai alias). */
class AudioService {
  constructor() {
    autobind(this, ["ensureTmpDir", "fetchAudio", "toPTT", "toMP3", "to8DAudio", "filterAudio", "sendPTT"]);
  }

  async ensureTmpDir() {
    try {
      if (!fs.existsSync(TMP_DIR)) {
        await fs.promises.mkdir(TMP_DIR, {
          recursive: true
        });
      }
    } catch (err) {
      console.error("[ensureTmpDir Error]:", err?.message || err);
      throw new Error(`Gagal membuat direktori temporary: ${err?.message || err}`);
    }
  }

  async fetchAudio(url) {
    try {
      const { data } = await axios.get(url, {
        responseType: "arraybuffer",
        timeout: 6e4,
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
        }
      });
      if (!data || data.byteLength === 0) {
        throw new Error("Buffer audio kosong dari URL");
      }
      return Buffer.from(data);
    } catch (err) {
      console.error("[fetchAudio Error]:", err?.message || err);
      throw new Error(`Gagal mengunduh audio dari URL: ${err?.message || err}`);
    }
  }

  async toPTT(buffer) {
    let inputPath = null;
    let outputPath = null;
    try {
      if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
        throw new Error("Buffer audio tidak valid atau kosong");
      }
      await this.ensureTmpDir();
      const time = Date.now() + "_" + Math.random().toString(36).slice(2, 7);
      inputPath = path.join(TMP_DIR, `${time}_ptt_in.raw`);
      outputPath = path.join(TMP_DIR, `${time}_ptt_out.ogg`);
      await fs.promises.writeFile(inputPath, buffer);
      await runFfmpeg([
        "-i",
        inputPath,
        "-vn",
        "-af",
        "aresample=async=1:first_pts=0",
        "-c:a",
        "libopus",
        "-b:a",
        "48k",
        "-vbr",
        "on",
        "-compression_level",
        "10",
        "-ar",
        "48000",
        "-ac",
        "1",
        "-avoid_negative_ts",
        "make_zero",
        "-f",
        "ogg",
        outputPath
      ]);
      if (fs.existsSync(outputPath)) {
        const result = await fs.promises.readFile(outputPath);
        if (result.length > 0) return result;
      }
      throw new Error("FFmpeg tidak menghasilkan file PTT OGG");
    } catch (err) {
      console.error("[toPTT Error]:", err?.message || err);
      return await orThrow(err, buffer, "ogg", "toPTT"); // ffmpeg dulu, gagal → API
    } finally {
      await Promise.allSettled([
        inputPath ? fs.promises.unlink(inputPath).catch(() => {}) : Promise.resolve(),
        outputPath ? fs.promises.unlink(outputPath).catch(() => {}) : Promise.resolve()
      ]);
    }
  }

  async toMP3(buffer) {
    let inputPath = null;
    let outputPath = null;
    try {
      if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
        throw new Error("Buffer audio tidak valid atau kosong");
      }
      await this.ensureTmpDir();
      const time = Date.now() + "_" + Math.random().toString(36).slice(2, 7);
      inputPath = path.join(TMP_DIR, `${time}_mp3_in.raw`);
      outputPath = path.join(TMP_DIR, `${time}_mp3_out.mp3`);
      await fs.promises.writeFile(inputPath, buffer);
      await runFfmpeg([
        "-i",
        inputPath,
        "-vn",
        "-map",
        "0:a:0?",
        "-af",
        "aresample=async=1:first_pts=0",
        "-c:a",
        "libmp3lame",
        "-q:a",
        "2",
        "-ar",
        "44100",
        "-ac",
        "2",
        outputPath
      ]);
      if (fs.existsSync(outputPath)) {
        const result = await fs.promises.readFile(outputPath);
        if (result.length > 0) return result;
      }
      throw new Error("FFmpeg tidak menghasilkan output MP3");
    } catch (err) {
      console.error("[toMP3 Error]:", err?.message || err);
      return await orThrow(err, buffer, "mp3", "toMP3");
    } finally {
      await Promise.allSettled([
        inputPath ? fs.promises.unlink(inputPath).catch(() => {}) : Promise.resolve(),
        outputPath ? fs.promises.unlink(outputPath).catch(() => {}) : Promise.resolve()
      ]);
    }
  }

  async to8DAudio(buffer, customOptions = EIGHT_D_OPTIONS) {
    let inputPath = null;
    let outputPath = null;
    try {
      if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
        throw new Error("Buffer audio tidak valid atau kosong");
      }
      await this.ensureTmpDir();
      const time = Date.now() + "_" + Math.random().toString(36).slice(2, 7);
      inputPath = path.join(TMP_DIR, `${time}_8d_in.raw`);
      outputPath = path.join(TMP_DIR, `${time}_8d_out.mp3`);
      await fs.promises.writeFile(inputPath, buffer);
      await runFfmpeg(["-i", inputPath, ...customOptions, outputPath]);
      if (fs.existsSync(outputPath)) {
        const result = await fs.promises.readFile(outputPath);
        if (result.length > 0) return result;
      }
      throw new Error("FFmpeg tidak menghasilkan output 8D Audio");
    } catch (err) {
      console.error("[to8DAudio Error]:", err?.message || err);
      throw err;
    } finally {
      await Promise.allSettled([
        inputPath ? fs.promises.unlink(inputPath).catch(() => {}) : Promise.resolve(),
        outputPath ? fs.promises.unlink(outputPath).catch(() => {}) : Promise.resolve()
      ]);
    }
  }

  async filterAudio(buffer, filterType = "bassboost") {
    let inputPath = null;
    let outputPath = null;
    try {
      if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
        throw new Error("Buffer audio tidak valid atau kosong");
      }
      await this.ensureTmpDir();
      const time = Date.now() + "_" + Math.random().toString(36).slice(2, 7);
      inputPath = path.join(TMP_DIR, `${time}_af_in.raw`);
      outputPath = path.join(TMP_DIR, `${time}_af_out.mp3`);
      let filter = "equalizer=f=60:width_type=h:width=50:g=10";
      if (filterType === "nightcore") {
        filter = "asetrate=44100*1.25,aresample=44100,atempo=1.05";
      } else if (filterType === "slowed") {
        filter = "asetrate=44100*0.85,aresample=44100,aecho=0.8:0.88:60:0.4";
      } else if (filterType === "reverse") {
        filter = "areverse";
      } else if (filterType === "robot") {
        filter = "flanger=delay=10:depth=10:regen=50:width=100:speed=0.5";
      }
      await fs.promises.writeFile(inputPath, buffer);
      await runFfmpeg([
        "-i",
        inputPath,
        "-vn",
        "-map",
        "0:a:0?",
        "-af",
        filter,
        "-c:a",
        "libmp3lame",
        "-b:a",
        "192k",
        outputPath
      ]);
      if (fs.existsSync(outputPath)) {
        const result = await fs.promises.readFile(outputPath);
        if (result.length > 0) return result;
      }
      throw new Error(`FFmpeg gagal menerapkan filter audio: ${filterType}`);
    } catch (err) {
      console.error("[filterAudio Error]:", err?.message || err);
      throw err;
    } finally {
      await Promise.allSettled([
        inputPath ? fs.promises.unlink(inputPath).catch(() => {}) : Promise.resolve(),
        outputPath ? fs.promises.unlink(outputPath).catch(() => {}) : Promise.resolve()
      ]);
    }
  }

  async sendPTT(sock, targetJid, audioBufferOrUrl, quotedMsg = null) {
    try {
      let rawBuffer;
      if (Buffer.isBuffer(audioBufferOrUrl)) {
        rawBuffer = audioBufferOrUrl;
      } else if (typeof audioBufferOrUrl === "string") {
        rawBuffer = await this.fetchAudio(audioBufferOrUrl);
      } else {
        throw new Error("Parameter audioBufferOrUrl harus berupa Buffer atau String URL valid");
      }
      try {
        const pttBuffer = await this.toPTT(rawBuffer);
        return await sock.sendMessage(
          targetJid,
          {
            audio: pttBuffer,
            mimetype: "audio/ogg; codecs=opus",
            ptt: true
          },
          {
            quoted: quotedMsg
          }
        );
      } catch (conversionErr) {
        console.warn(
          "[sendPTT Gagal toPTT, fallback ke rawBuffer]:",
          conversionErr?.message || conversionErr
        );
        return await sock.sendMessage(
          targetJid,
          {
            audio: rawBuffer,
            mimetype: "audio/mp4",
            ptt: true
          },
          {
            quoted: quotedMsg
          }
        );
      }
    } catch (err) {
      console.error("[sendPTT Fatal Error]:", err?.message || err);
      throw err;
    }
  }
}
const audioService = new AudioService();
const ensureTmpDir = audioService.ensureTmpDir;
const fetchAudio = audioService.fetchAudio;
const toPTT = audioService.toPTT;
const toMP3 = audioService.toMP3;
const to8DAudio = audioService.to8DAudio;
const filterAudio = audioService.filterAudio;
const sendPTT = audioService.sendPTT;







export { EIGHT_D_OPTIONS, fetchAudio, toPTT, toMP3, to8DAudio, filterAudio, sendPTT };

export { audioService };
