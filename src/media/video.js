// Pengolahan video (ffmpeg modern, tanpa shell): mode "asli" (kualitas/warna/frame-rate tetap), HD (filter peningkatan),
// dan kompres. Semua lewat runFfmpeg → argumen array (aman dari quoting), timeout, opsi sesuai versi ffmpeg.
import fs from "fs";
import path from "path";
import { fallbackOrThrow } from "./fallback-api.js";
import * as ffmpeg from "./ffmpeg.js";

const TMP_DIR = path.resolve("./tmp/video");
async function ensureTmpDir() {
  try {
    await fs.promises.mkdir(TMP_DIR, { recursive: true });
  } catch (err) {
    console.error("[ensureTmpDir Error]:", err?.message || err);
    throw new Error(`Gagal membuat direktori temporary: ${err?.message || err}`);
  }
}
function tmpName(tag) {
  const id = Date.now() + "_" + Math.random().toString(36).substring(2, 7);
  return {
    input: path.join(TMP_DIR, `${id}_in.mp4`),
    output: path.join(TMP_DIR, `${id}_${tag}.mp4`)
  };
}
/** Jalankan satu proses file→file dengan pembersihan otomatis. build(input, output, info) → argumen ffmpeg. */
async function processVideo(buffer, tag, build, encOpts = {}) {
  let paths = null;
  try {
    if (!Buffer.isBuffer(buffer) || buffer.length === 0)
      throw new Error("Buffer video tidak valid atau kosong");
    await ensureTmpDir();
    paths = tmpName(tag);
    await fs.promises.writeFile(paths.input, buffer);
    const info = await ffmpeg.probeMedia(paths.input);
    // encoder otomatis (GPU bila ada, kalau gagal ulang di CPU); build menerima argumen encoder terpilih
    await ffmpeg.runEncode(enc => build(paths.input, paths.output, info, enc), encOpts);
    const out = await fs.promises.readFile(paths.output).catch(() => null);
    if (out?.length) return out;
    throw new Error(`FFmpeg tidak menghasilkan file video (${tag})`);
  } catch (error) {
    console.error(`[video:${tag} Error]:`, error?.message || error);
    if (!Buffer.isBuffer(buffer) || !buffer.length) throw error;
    return await fallbackOrThrow(error, buffer, "mp4", `video:${tag}`); // ffmpeg dulu, gagal → API (konversi ke MP4)
  } finally {
    if (paths)
      await Promise.allSettled([
        fs.promises.unlink(paths.input).catch(() => {}),
        fs.promises.unlink(paths.output).catch(() => {})
      ]);
  }
}

// Filter HD (di-escape untuk argumen langsung, bukan untuk shell).
const HD_FILTER =
  "hqdn3d=1.5:1.5:4:4,unsharp=5:5:0.8:5:5:0.0,eq=brightness=0.03:contrast=1.12:saturation=1.2,scale=min(1920\\,trunc(iw*1.2/2)*2):-2:flags=lanczos,format=yuv420p";
const AUDIO_SYNC = "aresample=async=1:first_pts=0";
// Opsi HD bawaan (CPU, libx264) — tetap diekspor untuk pemakai lama; jalur utama memakai encoder otomatis.
const HD_VIDEO_OPTIONS = [
  "-map",
  "0:v:0",
  "-map",
  "0:a?",
  "-vf",
  HD_FILTER,
  "-c:v",
  "libx264",
  "-profile:v",
  "high",
  "-level",
  "4.1",
  "-preset",
  "veryfast",
  "-crf",
  "21",
  "-af",
  AUDIO_SYNC,
  "-fps_mode",
  "passthrough",
  "-c:a",
  "aac",
  "-b:a",
  "128k",
  "-movflags",
  "+faststart"
];
async function enhanceHDVideo(buffer, customOptions) {
  if (customOptions)
    return processVideo(buffer, "hd", (input, output) => ["-i", input, ...customOptions, output]);
  const fps = await ffmpeg.fpsModeArgs("passthrough");
  return processVideo(
    buffer,
    "hd",
    (input, output, info, enc) => [
      ...ffmpeg.SMOOTH_INPUT,
      "-i",
      input,
      "-map",
      "0:v:0",
      "-map",
      "0:a?",
      "-map_metadata",
      "0",
      "-vf",
      HD_FILTER,
      ...fps,
      ...enc,
      "-af",
      AUDIO_SYNC,
      "-c:a",
      "aac",
      "-b:a",
      "160k",
      "-movflags",
      "+faststart",
      output
    ],
    { crf: 21, quality: "fast" }
  );
}

/** Apakah video sudah "aman" disalin apa adanya ke MP4 (H.264 yuv420p + AAC/tanpa audio)? */
function canRemux(info) {
  const v = info?.video;
  if (!v || v.codec !== "h264" || (v.pixFmt && v.pixFmt !== "yuv420p")) return false;
  if (v.width % 2 || v.height % 2) return false;
  return !info.audio || info.audio.codec === "aac";
}
/**
 * Video NORMAL / ASLI: tidak ada filter warna/ketajaman, resolusi & frame-rate asli, metadata & rotasi dipertahankan.
 * H.264+AAC → salin langsung (tanpa re-encode, tanpa penurunan kualitas, sangat cepat) + faststart;
 * selain itu di-encode ulang visually-lossless (CRF 16, yuv420p, sisi genap) dengan audio AAC 192k.
 */
async function normalizeVideo(buffer, { crf = 17, quality = "fast" } = {}) {
  const fps = await ffmpeg.fpsModeArgs("passthrough");
  return processVideo(
    buffer,
    "asli",
    (input, output, info, enc) => {
      const base = [
        ...ffmpeg.SMOOTH_INPUT,
        "-i",
        input,
        "-map",
        "0:v:0",
        "-map",
        "0:a?",
        "-map_metadata",
        "0"
      ];
      if (canRemux(info)) return [...base, "-c", "copy", "-movflags", "+faststart", output];
      const even = info?.video && (info.video.width % 2 || info.video.height % 2);
      return [
        ...base,
        ...(even ? ["-vf", ffmpeg.evenScale()] : []),
        ...fps,
        ...enc,
        "-af",
        AUDIO_SYNC,
        "-c:a",
        "aac",
        "-b:a",
        "192k",
        "-movflags",
        "+faststart",
        output
      ];
    },
    { crf, quality }
  );
}

async function compressVideo(buffer, targetCrf = 28) {
  const fps = await ffmpeg.fpsModeArgs("passthrough");
  return processVideo(
    buffer,
    "comp",
    (input, output, info, enc) => [
      ...ffmpeg.SMOOTH_INPUT,
      "-i",
      input,
      "-map",
      "0:v:0",
      "-map",
      "0:a?",
      "-vf",
      `${ffmpeg.evenScale({ maxWidth: 720, flags: "bicubic" })},format=yuv420p`,
      ...fps,
      ...enc,
      "-af",
      AUDIO_SYNC,
      "-c:a",
      "aac",
      "-b:a",
      "96k",
      "-movflags",
      "+faststart",
      output
    ],
    { crf: targetCrf, quality: "fast" }
  );
}

export { HD_VIDEO_OPTIONS, enhanceHDVideo, canRemux, normalizeVideo, compressVideo };
