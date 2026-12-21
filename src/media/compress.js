// Kompresi media tanpa kehilangan kualitas yang terlihat/terdengar. Prinsip: hasil dipakai HANYA bila lebih kecil
// (≥ minGain) dan lolos pemeriksaan kualitas; kalau tidak, berkas asli dikembalikan apa adanya.
//   gambar : JPEG → mjpeg optimal (PSNR ≥ 38 dB diverifikasi, q dipilih otomatis) · PNG → lossless (piksel identik) · WebP/GIF dibiarkan (stiker/exif)
//            (engine: ffmpeg yang sudah ada — tanpa library gambar native tambahan)
//   video  : H.264 CRF 20 + preset lambat, resolusi & fps asli, audio AAC disalin · bila tak lebih kecil → asli
//   audio  : WAV/AIFF/FLAC → FLAC (lossless) · MP3/AAC/OGG → hanya buang metadata/cover (stream disalin, tanpa re-encode)
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileTypeFromBuffer } from "file-type";
import * as custom from "@/core/custom.js";
import { app } from "@/core/state.js";
import * as ffmpeg from "@/media/ffmpeg.js";

import { autobind } from "@/helper/autobind.js";
const DEFAULTS = {
  image: true,
  video: false,
  audio: false,
  minBytes: 150 * 1024,
  minGain: 0.03,
  psnrMin: 38, // JPEG: pakai kualitas terendah yang masih ≥ 38 dB (hampir tak terbedakan)
  videoCrf: 20
};

const THUMB = 384;

const LOSSLESS_AUDIO = new Set(["wav", "aiff", "flac"]);

/** compress: kumpulan fungsi modul ini dibungkus kelas (instance tunggal; fungsi bernama diekspor sebagai alias). */
class CompressService {
  constructor() {
    autobind(this, ["compressCfg", "setCompressCfg", "psnr", "exifRot", "compressImage", "withTmp", "compressVideo", "compressAudio", "compressMedia", "autoCompress"]);
  }

  /** Pengaturan aktif: bawaan ← config.js (compress) ← pengaturan runtime (.compress auto …). */
  compressCfg() {
    const c = { ...DEFAULTS, ...(app.config?.compress ?? {}), ...(custom.store().compress || {}) };
    return c;
  }

  setCompressCfg(patch = {}) {
    const cur = custom.store().compress || {};
    const next = { ...cur };
    for (const k of ["image", "video", "audio"])
      if (typeof patch[k] === "boolean") next[k] = patch[k];
    if (Number.isFinite(patch.minBytes))
      next.minBytes = Math.max(0, Math.min(50 * 1048576, Math.trunc(patch.minBytes)));
    custom.store().compress = next;
    custom.save();
    return this.compressCfg();
  }

  /** PSNR (dB) dua gambar pada ukuran kecil (cepat). ≥ 38 dB ≈ tak terbedakan mata. */
  async psnr(a, b) {
    const [x, y] = await Promise.all([thumbPixels(a), thumbPixels(b)]);
    if (x.length !== y.length) return 0;
    let se = 0;
    for (let i = 0; i < x.length; i++) {
      const d = x[i] - y[i];
      se += d * d;
    }
    const mse = se / (x.length || 1);
    return mse === 0 ? 99 : +(10 * Math.log10((255 * 255) / mse)).toFixed(2);
  }

  /** Orientasi EXIF JPEG (1 = normal, 0 = tak ada). */
  exifRot(buf) {
    let o = 2;
    while (o + 4 < buf.length && buf[o] === 0xff) {
      const m = buf[o + 1];
      const len = buf.readUInt16BE(o + 2);
      if (m === 0xe1 && buf.toString("latin1", o + 4, o + 8) === "Exif") {
        const t = o + 10;
        const le = buf.toString("latin1", t, t + 2) === "II";
        const u16 = p => (le ? buf.readUInt16LE(p) : buf.readUInt16BE(p));
        const u32 = p => (le ? buf.readUInt32LE(p) : buf.readUInt32BE(p));
        const ifd = t + u32(t + 4);
        for (let i = 0, n = u16(ifd); i < n; i++)
          if (u16(ifd + 2 + i * 12) === 0x112) return u16(ifd + 2 + i * 12 + 8);
        return 0;
      }
      if (m === 0xda) break;
      o += 2 + len;
    }
    return 0;
  }

  async compressImage(buffer, opts = {}) {
    const cfg = { ...compressCfg(), ...opts };
    const type = await fileTypeFromBuffer(buffer).catch(() => null);
    const fmt = (type?.ext ?? "").toLowerCase();
    if (fmt === "jpg" || fmt === "jpeg") {
      const ori = this.exifRot(buffer);
      if (ori > 1) return keep(buffer, "jpeg-berotasi-exif-dilewati"); // re-encode membuang EXIF → arah foto salah
      // tangga kualitas (skala mjpeg 2=terbaik … 31): pilih yang TERKECIL yang masih lolos PSNR ≥ psnrMin
      for (const q of [6, 4, 3, 2]) {
        const out = await ffmpeg.ffmpegBuffer(buffer, jpegArgs(q));
        if (out.length > buffer.length * (1 - cfg.minGain)) continue;
        const db = await this.psnr(buffer, out);
        if (db >= cfg.psnrMin) return result(buffer, out, "mjpeg-q" + q, { psnr: db });
      }
      return keep(buffer, "jpeg-sudah-efisien");
    }
    if (fmt === "png") {
      if (buffer.includes("acTL")) return keep(buffer, "apng-dilewati");
      const out = await ffmpeg.ffmpegBuffer(buffer, [
        "-frames:v",
        "1",
        "-c:v",
        "png",
        "-compression_level",
        "100",
        "-pred",
        "mixed",
        "-f",
        "image2"
      ]);
      return out.length <= buffer.length * (1 - cfg.minGain)
        ? result(buffer, out, "png-lossless", { psnr: 99 })
        : keep(buffer, "png-sudah-efisien");
    }
    return keep(buffer, `format-${fmt || "tak-dikenal"}-dilewati`);
  }

  async withTmp(buffer, ext, fn) {
    const base = path.join(
      os.tmpdir(),
      `cmp_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
    );
    const input = `${base}_in`;
    const output = `${base}_out${ext}`;
    try {
      await fs.writeFile(input, buffer);
      return await fn(input, output);
    } finally {
      await Promise.allSettled([fs.unlink(input), fs.unlink(output)]);
    }
  }

  async compressVideo(buffer, opts = {}) {
    const cfg = { ...compressCfg(), ...opts };
    return this.withTmp(buffer, ".mp4", async (input, output) => {
      const info = await ffmpeg.probeMedia(input);
      if (!info?.video) return keep(buffer, "bukan-video");
      const fps = await ffmpeg.fpsModeArgs("passthrough");
      const aacCopy = !info.audio || info.audio.codec === "aac";
      await ffmpeg.runEncode(
        enc => [
          ...ffmpeg.SMOOTH_INPUT,
          "-i",
          input,
          "-map",
          "0:v:0",
          "-map",
          "0:a?",
          "-map_metadata",
          "0",
          ...(info.video.width % 2 || info.video.height % 2 ? ["-vf", ffmpeg.evenScale()] : []),
          ...fps,
          ...enc,
          ...(aacCopy
            ? ["-c:a", "copy"]
            : ["-af", "aresample=async=1:first_pts=0", "-c:a", "aac", "-b:a", "192k"]),
          "-movflags",
          "+faststart",
          output
        ],
        { crf: cfg.videoCrf, quality: "best", soft: true } // libx264 (CPU) untuk efisiensi ukuran terbaik
      );
      const out = await fs.readFile(output);
      return out.length > 0 && out.length <= buffer.length * (1 - cfg.minGain)
        ? result(buffer, out, `h264-crf${cfg.videoCrf}`)
        : keep(buffer, "video-sudah-efisien");
    });
  }

  async compressAudio(buffer) {
    const type = await fileTypeFromBuffer(buffer);
    const ext = type?.ext ?? "";
    if (LOSSLESS_AUDIO.has(ext)) {
      return this.withTmp(buffer, ".flac", async (input, output) => {
        await ffmpeg.runFfmpeg([
          "-i",
          input,
          "-map",
          "0:a:0",
          "-map_metadata",
          "0",
          "-c:a",
          "flac",
          "-compression_level",
          "12",
          output
        ]);
        const out = await fs.readFile(output);
        return out.length > 0 && out.length < buffer.length
          ? result(buffer, out, "flac-lossless")
          : keep(buffer, "audio-sudah-efisien");
      });
    }
    // lossy: tanpa re-encode (tidak ada generasi kualitas turun) — hanya buang metadata/cover besar
    const copyExt = {
      mp3: ".mp3",
      aac: ".aac",
      m4a: ".m4a",
      ogg: ".ogg",
      opus: ".opus",
      oga: ".ogg"
    }[ext];
    if (!copyExt) return keep(buffer, `audio-${ext || "tak-dikenal"}-dilewati`);
    return this.withTmp(buffer, copyExt, async (input, output) => {
      await ffmpeg.runFfmpeg([
        "-i",
        input,
        "-map",
        "0:a:0",
        "-c:a",
        "copy",
        "-map_metadata",
        "-1",
        output
      ]);
      const out = await fs.readFile(output);
      return out.length > 0 && out.length <= buffer.length * (1 - 0.01)
        ? result(buffer, out, "strip-metadata")
        : keep(buffer, "audio-sudah-efisien");
    });
  }

  /** Kompres media apa pun (deteksi otomatis): { buffer, original, size, saved, ratio, method, kept }. Tak pernah melempar. */
  async compressMedia(buffer, opts = {}) {
    if (!Buffer.isBuffer(buffer) || !buffer.length)
      return result(Buffer.alloc(0), buffer || Buffer.alloc(0), "kosong");
    try {
      const type = await fileTypeFromBuffer(buffer);
      const mime = type?.mime ?? "";
      if (mime.startsWith("image/")) return await this.compressImage(buffer, opts);
      if (mime.startsWith("video/")) return await this.compressVideo(buffer, opts);
      if (mime.startsWith("audio/")) return await this.compressAudio(buffer, opts);
      return keep(buffer, `tipe-${mime || "tak-dikenal"}-dilewati`);
    } catch (e) {
      return keep(buffer, `gagal-${String(e?.message || e).slice(0, 80)}`);
    }
  }

  /** Dipakai jalur kirim: kompres otomatis sesuai pengaturan (image/video/audio) dan ambang ukuran minimum. */
  async autoCompress(kind, buffer) {
    const cfg = this.compressCfg();
    if (!cfg[kind] || !Buffer.isBuffer(buffer) || buffer.length < cfg.minBytes) return buffer;
    const fn = { image: this.compressImage, video: this.compressVideo, audio: this.compressAudio }[kind];
    try {
      return (await fn(buffer)).buffer;
    } catch {
      return buffer;
    }
  }
}
const compressService = new CompressService();
const compressCfg = compressService.compressCfg;
const setCompressCfg = compressService.setCompressCfg;
const psnr = compressService.psnr;
const exifRot = compressService.exifRot;
const compressImage = compressService.compressImage;
const withTmp = compressService.withTmp;
const compressVideo = compressService.compressVideo;
const compressAudio = compressService.compressAudio;
const compressMedia = compressService.compressMedia;
const autoCompress = compressService.autoCompress;


const result = (original, buffer, method, extra = {}) => ({
  buffer,
  original: original.length,
  size: buffer.length,
  saved: original.length - buffer.length,
  ratio: original.length ? +(1 - buffer.length / original.length).toFixed(4) : 0,
  method,
  kept: buffer === original,
  ...extra
});

const keep = (original, why) => result(original, original, why);

/** Piksel RGB gambar diperkecil (maks 384px) untuk pembandingan cepat. */
const thumbPixels = (buf, w, h) =>
  ffmpeg.ffmpegBuffer(buf, [
    "-frames:v",
    "1",
    "-vf",
    `scale=${THUMB}:${THUMB}:force_original_aspect_ratio=disable`,
    "-f",
    "rawvideo",
    "-pix_fmt",
    "rgb24"
  ]);



const jpegArgs = q => [
  "-frames:v",
  "1",
  "-c:v",
  "mjpeg",
  "-q:v",
  String(q),
  "-huffman",
  "optimal",
  "-pix_fmt",
  "yuvj420p",
  "-f",
  "image2"
];







export {
  DEFAULTS,
  compressCfg,
  setCompressCfg,
  compressImage,
  compressVideo,
  compressAudio,
  compressMedia,
  autoCompress
};

export { compressService };
