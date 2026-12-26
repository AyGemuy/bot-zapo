import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { Readable } from "node:stream";
import axios from "axios";
import { fileTypeFromBuffer, fileTypeFromFile } from "file-type";
import { Jimp } from "jimp";
import { downloadMediaMessage } from "zapo-js";
import { app } from "@/core/state.js";
import * as utils from "@/helper/utils/wa.js";
import { proto } from "@/helper/utils/wa.js";

import { autobind } from "@/helper/autobind.js";
import { ffmpegService } from "@/media/ffmpeg.js";
import { RT } from "@/core/runtime.js";
/* ---------------- sumber media ---------------- */
const TMP = path.join(os.tmpdir(), "zapo-bot-media");

const DEFAULT_MIME = {
  image: "image/jpeg",
  video: "video/mp4",
  audio: "audio/mpeg",
  document: "application/octet-stream",
  sticker: "image/webp",
  ptv: "video/mp4"
};

const MEDIA_KINDS = ["image", "video", "audio", "document", "sticker", "ptv"];

/* ---------------- registri klien aktif ---------------- */
let activeClient = null;

/** messages: kumpulan fungsi modul ini dibungkus kelas (instance tunggal; fungsi bernama diekspor sebagai alias). */
class MessagesService {
  constructor() {
    autobind(this, ["setClient", "getClient", "clientOf", "isHttp", "sniffMime", "standalone", "uploadRetry", "mediaSrc", "thumb", "videoThumb", "audioBytes", "withTmp", "ffVoice", "ffWave", "prepVoice", "prepMedia", "buildMsg", "mkMsg", "fwdContent", "dlContent", "dlMedia"]);
  }

  setClient(c) {
    activeClient = c;
  }

  getClient() {
    return activeClient;
  }

  clientOf(opts) {
    return opts?.upload?.client || opts?.client || activeClient;
  }

  isHttp(s) {
    return typeof s === "string" && /^https?:\/\//i.test(s);
  }

  async sniffMime(input) {
    try {
      // utama: media processor zapo (@zapo-js/media-utils → detectMimetype); cadangan: file-type
      const viaZapo = await app.stores?.mediaProcessor?.detectMimetype?.(input);
      if (viaZapo) return viaZapo;
    } catch {}
    try {
      const r =
        Buffer.isBuffer(input) || input instanceof Uint8Array
          ? await fileTypeFromBuffer(input)
          : await fileTypeFromFile(input);
      return r?.mime;
    } catch {
      return undefined;
    }
  }

  /** Buffer dari pool Node (byteOffset ≠ 0) bisa merusak enkripsi → server WA membalas 400; salin ke Uint8Array mandiri. */
  standalone(media) {
    if (media instanceof Uint8Array) return new Uint8Array(media);
    return media;
  }

  /**
   * Unggah media dengan timeout longgar (koneksi lambat → "The operation was aborted") dan ulang bila gagal
   * sementara (400/abort/timeout/koneksi). Buffer disalin tiap percobaan agar aman.
   */
  async uploadRetry(client, media, opts, tries = 3) {
    const size = media instanceof Uint8Array ? media.byteLength : 0;
    const timeoutMs = opts.timeoutMs ?? (size > 5e6 ? 3e5 : 1.2e5);
    let last;
    for (let i = 0; i < tries; i++) {
      try {
        return await client.message.upload(this.standalone(media), {
          ...opts,
          timeoutMs
        });
      } catch (e) {
        last = e;
        const m = String(e?.message ?? e).toLowerCase();
        const transient =
          /status 4(00|08|29)|status 5\d\d|abort|timeout|timed out|closed|econn|socket|fetch failed|network/.test(
            m
          );
        if (
          !transient ||
          i === tries - 1 ||
          (typeof media === "object" && !(media instanceof Uint8Array))
        )
          break;
        await new Promise(r => setTimeout(r, 700 * (i + 1)));
      }
    }
    throw last;
  }

  /** Mengubah berbagai bentuk input media menjadi input yang diterima zapo. */
  async mediaSrc(src) {
    const out = { media: null, mimetype: undefined, cleanup() {} };
    if (src == null) throw new Error("media source kosong");
    if (src instanceof ArrayBuffer) src = Buffer.from(src);
    if (Buffer.isBuffer(src) || src instanceof Uint8Array) {
      out.media = src;
      out.mimetype = await this.sniffMime(src);
      return out;
    }
    if (typeof src === "object" && src.stream) src = src.stream;
    if (src instanceof Readable || typeof src?.pipe === "function") {
      out.media = src;
      return out;
    }
    let url = typeof src === "string" ? src : src?.url;
    if (url instanceof URL) url = url.toString();
    if (typeof url !== "string") throw new Error("Invalid media source");
    if (url.startsWith("data:")) {
      const b = Buffer.from(url.split(",")[1] ?? "", "base64");
      out.media = b;
      out.mimetype = await this.sniffMime(b);
      return out;
    }
    if (this.isHttp(url)) {
      fs.mkdirSync(TMP, { recursive: true });
      const file = path.join(TMP, crypto.randomBytes(8).toString("hex"));
      const res = await axios.get(url, {
        responseType: "stream",
        timeout: 60000,
        maxRedirects: 5,
        headers: { "User-Agent": "Mozilla/5.0" }
      });
      await new Promise((ok, bad) => {
        const w = fs.createWriteStream(file);
        res.data.pipe(w);
        w.on("finish", ok);
        w.on("error", bad);
        res.data.on("error", bad);
      });
      out.media = file;
      out.cleanup = () => fs.rm(file, { force: true }, () => {});
      const ct = String(res.headers?.["content-type"] ?? "")
        .split(";")[0]
        .trim();
      out.mimetype =
        (await this.sniffMime(file)) || (ct && ct !== "application/octet-stream" ? ct : undefined);
      return out;
    }
    const p = url.startsWith("file://") ? new URL(url).pathname : url;
    if (!fs.existsSync(p))
      throw new Error(`Invalid media source / file tidak ditemukan: ${p.slice(0, 80)}`);
    out.media = p;
    out.mimetype = await this.sniffMime(p);
    return out;
  }

  async thumb(buf) {
    try {
      // utama: media processor zapo (generateImageThumbnail); cadangan: Jimp
      const px = RT.thumb?.media ?? 320;
      const img = await Jimp.read(buf);
      img.scaleToFit({ w: px, h: px });
      return await img.getBuffer("image/jpeg", { quality: RT.thumb?.quality ?? 88 });
    } catch {}
    try {
      const r = await app.stores?.mediaProcessor?.generateImageThumbnail?.(buf, 96);
      if (r?.jpegThumbnail?.length) return Buffer.from(r.jpegThumbnail);
    } catch {}
    return undefined;
  }

  /** Thumbnail video: satu frame (±1 dtk) lewat ffmpeg. Sumber: Buffer atau path berkas; stream dilewati. */
  async videoThumb(media) {
    let tmp = null;
    try {
      let file = typeof media === "string" ? media : null;
      if (!file && (Buffer.isBuffer(media) || media instanceof Uint8Array)) {
        fs.mkdirSync(TMP, { recursive: true });
        tmp = file = path.join(TMP, `vt-${crypto.randomBytes(6).toString("hex")}.bin`);
        fs.writeFileSync(file, media);
      }
      if (!file || !fs.existsSync(file)) return undefined;
      const bin = (await ffmpegService.getBinaries()).ffmpeg;
      const px = RT.thumb?.video ?? 320;
      const { execFile } = await import("node:child_process");
      for (const ss of ["1", "0"]) {
        const out = await new Promise(res =>
          execFile(
            bin,
            ["-hide_banner", "-loglevel", "error", "-ss", ss, "-i", file, "-frames:v", "1", "-vf", `scale='min(${px},iw)':-2`, "-q:v", "3", "-f", "image2", "-vcodec", "mjpeg", "pipe:1"],
            { encoding: "buffer", maxBuffer: 8 * 1048576, timeout: 20e3 },
            (e, so) => res(e ? null : so)
          )
        );
        if (out?.length > 200) return Buffer.from(out);
      }
    } catch {
    } finally {
      if (tmp) fs.rmSync(tmp, { force: true });
    }
    return undefined;
  }

  /** Sumber audio apa pun (bytes / path berkas / stream) → Buffer; null bila tak bisa dibaca atau terlalu besar. */
  async audioBytes(media, max = 64 * 1048576) {
    if (Buffer.isBuffer(media)) return media;
    if (media instanceof Uint8Array)
      return Buffer.from(media.buffer, media.byteOffset, media.byteLength);
    if (typeof media === "string" && fs.existsSync(media)) {
      if (fs.statSync(media).size > max) return null;
      return fs.promises.readFile(media);
    }
    if (media && typeof media.pipe === "function") {
      const chunks = [];
      let n = 0;
      for await (const c of media) {
        n += c.length;
        if (n > max) return null;
        chunks.push(Buffer.from(c));
      }
      return Buffer.concat(chunks);
    }
    return null;
  }

  async withTmp(buf, ext, fn) {
    fs.mkdirSync(TMP, { recursive: true });
    const base = path.join(TMP, `aud-${crypto.randomBytes(6).toString("hex")}`);
    try {
      await fs.promises.writeFile(`${base}.in`, buf);
      return await fn(`${base}.in`, `${base}.${ext}`);
    } finally {
      for (const f of [`${base}.in`, `${base}.${ext}`]) fs.rm(f, { force: true }, () => {});
    }
  }

  /** ffmpeg: audio apa pun → ogg/opus mono 48 kHz (format voice note WhatsApp). */
  async ffVoice(buf) {
    const { runFfmpeg } = await import("@/media/ffmpeg.js");
    return this.withTmp(buf, "ogg", async (i, o) => {
      await runFfmpeg([
        "-i",
        i,
        "-vn",
        "-map_metadata",
        "-1",
        "-c:a",
        "libopus",
        "-b:a",
        "48k",
        "-ar",
        "48000",
        "-ac",
        "1",
        "-application",
        "voip",
        "-f",
        "ogg",
        o
      ]);
      return fs.promises.readFile(o);
    });
  }

  /** ffmpeg: waveform 64 titik (0–100) + durasi, dihitung dari PCM mono 8 kHz. */
  async ffWave(buf) {
    const { runFfmpeg } = await import("@/media/ffmpeg.js");
    return this.withTmp(buf, "pcm", async (i, o) => {
      await runFfmpeg(["-i", i, "-vn", "-ac", "1", "-ar", "8000", "-f", "s16le", o]);
      const raw = await fs.promises.readFile(o);
      const n = Math.floor(raw.length / 2);
      if (!n) return null;
      const BARS = 64;
      const sums = new Array(BARS).fill(0);
      const cnt = new Array(BARS).fill(0);
      for (let k = 0; k < n; k++) {
        const b = Math.min(BARS - 1, Math.floor((k * BARS) / n));
        sums[b] += Math.abs(raw.readInt16LE(k * 2));
        cnt[b]++;
      }
      const avg = sums.map((v, k) => (cnt[k] ? v / cnt[k] : 0));
      const peak = Math.max(...avg, 1);
      return {
        waveform: Uint8Array.from(avg.map(v => Math.round((v / peak) * 100))),
        seconds: Math.max(1, Math.round(n / 8000))
      };
    });
  }

  /**
   * Siapkan audio sesuai jenisnya.
   *  - ptt (voice note): wajib ogg/opus (`audio/ogg; codecs=opus`), + waveform 64 titik & durasi → bubble suara bergelombang.
   *  - bukan ptt (audio biasa): berkas dikirim apa adanya (mp3/m4a/…), mimetype sesuai isi, TANPA waveform; durasi tetap diisi.
   * Mengganti `r.media` dengan bytes hasil proses. Gagal → dilewati (media asli tetap dikirim).
   */
  async prepVoice(r, { ptt, mime, waveform, seconds }) {
    const out = {};
    const proc = app.stores?.mediaProcessor;
    try {
      let buf = await this.audioBytes(r.media);
      if (!buf) return out;
      if (ptt) {
        if (!isOpusOgg(buf)) {
          let conv = null;
          try {
            const stream = proc?.normalizeVoiceNote
              ? await proc.normalizeVoiceNote(new Uint8Array(buf))
              : null;
            if (stream) {
              const chunks = [];
              for await (const c of stream) chunks.push(Buffer.from(c));
              conv = Buffer.concat(chunks);
            }
          } catch {}
          if (!conv || conv.length < 100) conv = await this.ffVoice(buf);
          if (conv?.length > 100) buf = conv;
        }
        out.mime = OPUS_MIME;
      } else if (!mime || mime === "application/octet-stream") {
        out.mime = (await this.sniffMime(buf)) || DEFAULT_MIME.audio;
      }
      r.media = new Uint8Array(buf);
      if ((ptt && waveform === undefined) || seconds === undefined) {
        let w = null;
        try {
          w = proc?.computeWaveform ? await proc.computeWaveform(new Uint8Array(buf)) : null;
        } catch {}
        if (w?.waveform?.length) {
          if (ptt && waveform === undefined) out.waveform = w.waveform;
          if (seconds === undefined && w.durationSeconds)
            out.seconds = Math.max(1, Math.round(w.durationSeconds));
        }
        if (
          (ptt && waveform === undefined && !out.waveform) ||
          (seconds === undefined && !out.seconds)
        ) {
          const f = await this.ffWave(buf).catch(() => null);
          if (f) {
            if (ptt && waveform === undefined && !out.waveform) out.waveform = f.waveform;
            if (seconds === undefined && !out.seconds) out.seconds = f.seconds;
          }
        }
      }
    } catch (e) {
      console.warn("[audio] waveform/normalisasi dilewati:", e?.message || e);
    }
    return out;
  }

  async prepMedia(message, options = {}) {
    const kind = MEDIA_KINDS.find(k => message?.[k] != null);
    if (!kind) throw new Error("Invalid media type");
    const client = this.clientOf(options);
    if (!client) throw new Error("zapo client belum aktif");
    const {
      image,
      video,
      audio,
      document,
      sticker,
      ptv,
      caption,
      mimetype,
      fileName,
      ptt,
      gifPlayback,
      seconds,
      jpegThumbnail,
      width,
      height,
      contextInfo,
      viewOnce,
      ...rest
    } = message;
    const src = message[kind];
    const r = await this.mediaSrc(src);
    try {
      let mime = mimetype || r.mimetype || DEFAULT_MIME[kind];
      // Jalur mentah (status grup, relay, dll.) melewati pipeline media zapo, jadi voice note harus diproses di sini:
      // normalisasi ke opus/ogg, hitung gelombang suara (waveform) dan durasi — tanpa waveform WhatsApp menampilkan bar kosong.
      let audioExtra = {};
      if (kind === "audio") {
        audioExtra = await this.prepVoice(r, {
          ptt: ptt === true,
          mime,
          waveform: rest.waveform,
          seconds
        });
        if (audioExtra.mime) mime = audioExtra.mime;
      }
      const up = await this.uploadRetry(client, r.media, {
        type: kind === "audio" && ptt ? "ptt" : kind,
        mimetype: mime
      });
      const node = {
        url: up.url,
        directPath: up.directPath,
        mediaKey: up.mediaKey,
        fileSha256: up.fileSha256,
        fileEncSha256: up.fileEncSha256,
        fileLength: up.fileLength,
        mediaKeyTimestamp: up.mediaKeyTimestamp,
        mimetype: mime
      };
      if (up.streamingSidecar) node.streamingSidecar = up.streamingSidecar;
      if (caption !== undefined) node.caption = caption;
      if (fileName !== undefined) node.fileName = fileName;
      if (kind === "document" && !node.fileName) node.fileName = "file";
      if (kind === "audio") node.ptt = ptt === true;
      else if (ptt !== undefined) node.ptt = !!ptt;
      if (gifPlayback !== undefined) node.gifPlayback = !!gifPlayback;
      if (seconds !== undefined) node.seconds = seconds;
      else if (audioExtra.seconds) node.seconds = audioExtra.seconds;
      if (audioExtra.waveform && ptt === true && rest.waveform === undefined)
        node.waveform = audioExtra.waveform;
      if (width !== undefined) node.width = width;
      if (height !== undefined) node.height = height;
      if (viewOnce) node.viewOnce = true;
      if (contextInfo) node.contextInfo = contextInfo;
      let t = jpegThumbnail;
      if (!t && kind === "image" && (Buffer.isBuffer(src) || src instanceof Uint8Array))
        t = await this.thumb(src);
      if (!t && kind === "video") t = await this.videoThumb(r.media);
      if (t) node.jpegThumbnail = t;
      Object.assign(node, rest);
      return { [`${kind}Message`]: node };
    } finally {
      r.cleanup();
    }
  }

  buildMsg(jid, message, options = {}) {
    const ts = utils.toUnix(options.timestamp || new Date());
    const inner = utils.normContent(message);
    const key = utils.getContentType(inner);
    const { quoted, userJid } = options;
    if (
      quoted?.key &&
      !utils.isNewsletter(jid) &&
      key &&
      inner[key] &&
      typeof inner[key] === "object"
    ) {
      const participant = quoted.key.fromMe
        ? userJid
        : quoted.participant ||
          quoted.key.participant ||
          quoted.key.participantAlt ||
          quoted.key.participantJid ||
          quoted.key.participantLid ||
          quoted.key.remoteJid;
      const qm = utils.normContent(quoted.message);
      const qt = utils.getContentType(qm);
      if (qt) {
        const qc = { ...(qm[qt] && typeof qm[qt] === "object" ? qm[qt] : {}) };
        const quotedMessage =
          qt === "conversation" ? { conversation: qm[qt] } : { [qt]: (delete qc.contextInfo, qc) };
        const ci = inner[key].contextInfo ?? {};
        ci.participant = utils.jidNorm(participant);
        ci.stanzaId = quoted.key.id || "3EB0" + crypto.randomBytes(8).toString("hex").toUpperCase();
        ci.quotedMessage = quotedMessage;
        if (jid !== quoted.key.remoteJid) ci.remoteJid = quoted.key.remoteJid;
        inner[key].contextInfo = ci;
      }
    }
    if (
      options.ephemeralExpiration &&
      key &&
      key !== "protocolMessage" &&
      key !== "ephemeralMessage" &&
      !utils.isNewsletter(jid) &&
      inner[key] &&
      typeof inner[key] === "object"
    ) {
      inner[key].contextInfo = {
        ...(inner[key].contextInfo ?? {}),
        expiration: options.ephemeralExpiration
      };
    }
    return proto.WebMessageInfo.create({
      key: {
        remoteJid: jid,
        fromMe: true,
        id: options.messageId || utils.newId(userJid)
      },
      message: { ...message },
      messageTimestamp: ts,
      messageStubParameters: [],
      participant: utils.isJidGroup(jid) || utils.isStatusJid(jid) ? userJid : undefined,
      status: 1
    });
  }

  async mkMsg(jid, content, options = {}) {
    return this.buildMsg(jid, content, options);
  }

  fwdContent(message, forceForward) {
    let content = utils.normContent(message.message);
    if (!content) throw new Error("no content in message");
    content = { ...content };
    let key = Object.keys(content)[0];
    let score = content?.[key]?.contextInfo?.forwardingScore ?? 0;
    score += message.key?.fromMe && !forceForward ? 0 : 1;
    if (key === "conversation") {
      content.extendedTextMessage = { text: content[key] };
      delete content.conversation;
      key = "extendedTextMessage";
    }
    const node = { ...(content[key] ?? {}) };
    node.contextInfo = score > 0 ? { forwardingScore: score, isForwarded: true } : {};
    content[key] = node;
    return content;
  }

  async dlContent(downloadable, type) {
    const name = type === "ptv" ? "ptvMessage" : `${type}Message`;
    return downloadMediaMessage({ [name]: downloadable });
  }

  async dlMedia(m, type = "buffer") {
    if (type !== "stream" && activeClient?.message?.downloadBytes) {
      try {
        // bawaan zapo-js: client.message.downloadBytes
        return Buffer.from(await activeClient.message.downloadBytes(m.message || m));
      } catch {}
    }
    const stream = await downloadMediaMessage(m.message || m);
    if (type === "stream") return stream;
    const chunks = [];
    for await (const c of stream) chunks.push(Buffer.from(c));
    return Buffer.concat(chunks);
  }
}
const messagesService = new MessagesService();
const setClient = messagesService.setClient;
const getClient = messagesService.getClient;
const clientOf = messagesService.clientOf;
const isHttp = messagesService.isHttp;
const sniffMime = messagesService.sniffMime;
const standalone = messagesService.standalone;
const uploadRetry = messagesService.uploadRetry;
const mediaSrc = messagesService.mediaSrc;
const thumb = messagesService.thumb;
const audioBytes = messagesService.audioBytes;
const withTmp = messagesService.withTmp;
const ffVoice = messagesService.ffVoice;
const ffWave = messagesService.ffWave;
const prepVoice = messagesService.prepVoice;
const prepMedia = messagesService.prepMedia;
const buildMsg = messagesService.buildMsg;
const mkMsg = messagesService.mkMsg;
const fwdContent = messagesService.fwdContent;
const dlContent = messagesService.dlContent;
const dlMedia = messagesService.dlMedia;









/**
 * Setara prepMedia: mengunggah media dan mengembalikan Proto.IMessage
 * berisi `imageMessage` / `videoMessage` / ... lengkap dengan kunci enkripsi.
 */
const OPUS_MIME = "audio/ogg; codecs=opus";
const isOpusOgg = b =>
  b.length > 64 &&
  b.subarray(0, 4).toString("latin1") === "OggS" &&
  b.subarray(0, 256).includes("OpusHead");










/* ---------------- unduh media ---------------- */


const { videoThumb } = messagesService;
export {
  videoThumb,
  prepVoice,
  setClient,
  getClient,
  mediaSrc,
  DEFAULT_MIME,
  prepMedia,
  buildMsg,
  mkMsg,
  fwdContent,
  dlContent,
  dlMedia,
  dlMedia as downloadMediaMessage
};

export { messagesService };
