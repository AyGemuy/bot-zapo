// Pengolahan video (ffmpeg modern, tanpa shell): mode "asli" (kualitas/warna/frame-rate tetap), HD (filter peningkatan),
// dan kompres. Semua lewat runFfmpeg → argumen array (aman dari quoting), timeout, opsi sesuai versi ffmpeg.
import fs from "fs";
import path from "path";
import { runFfmpeg, probeMedia, fpsModeArgs } from "./ffmpeg.js";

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
async function processVideo(buffer, tag, build) {
  let paths = null;
  try {
    if (!Buffer.isBuffer(buffer) || buffer.length === 0)
      throw new Error("Buffer video tidak valid atau kosong");
    await ensureTmpDir();
    paths = tmpName(tag);
    await fs.promises.writeFile(paths.input, buffer);
    const info = await probeMedia(paths.input);
    const args = await build(paths.input, paths.output, info);
    await runFfmpeg(args);
    const out = await fs.promises.readFile(paths.output).catch(() => null);
    if (out?.length) return out;
    throw new Error(`FFmpeg tidak menghasilkan file video (${tag})`);
  } catch (error) {
    console.error(`[video:${tag} Error]:`, error?.message || error);
    throw error;
  } finally {
    if (paths)
      await Promise.allSettled([
        fs.promises.unlink(paths.input).catch(() => {}),
        fs.promises.unlink(paths.output).catch(() => {})
      ]);
  }
}

// Opsi HD (filter di-escape untuk argumen langsung, bukan untuk shell).
export const HD_VIDEO_OPTIONS = [
  "-map",
  "0:v:0",
  "-map",
  "0:a?",
  "-vf",
  "hqdn3d=1.5:1.5:4:4,unsharp=5:5:0.8:5:5:0.0,eq=brightness=0.03:contrast=1.12:saturation=1.2,scale=min(1920\\,trunc(iw*1.2/2)*2):-2:flags=lanczos,format=yuv420p",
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
  "aresample=async=1:first_pts=0",
  "-fps_mode",
  "passthrough",
  "-c:a",
  "aac",
  "-b:a",
  "128k",
  "-movflags",
  "+faststart"
];
export async function enhanceHDVideo(buffer, customOptions = HD_VIDEO_OPTIONS) {
  return processVideo(buffer, "hd", (input, output) => ["-i", input, ...customOptions, output]);
}

/** Apakah video sudah "aman" disalin apa adanya ke MP4 (H.264 yuv420p + AAC/tanpa audio)? */
export function canRemux(info) {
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
export async function normalizeVideo(buffer, { crf = 17, preset = "veryfast" } = {}) {
  return processVideo(buffer, "asli", async (input, output, info) => {
    const base = ["-i", input, "-map", "0:v:0", "-map", "0:a?", "-map_metadata", "0"];
    if (canRemux(info)) return [...base, "-c", "copy", "-movflags", "+faststart", output];
    const even = info?.video && (info.video.width % 2 || info.video.height % 2);
    return [
      ...base,
      ...(even ? ["-vf", "scale=trunc(iw/2)*2:trunc(ih/2)*2"] : []),
      ...(await fpsModeArgs("passthrough")),
      "-c:v",
      "libx264",
      "-preset",
      preset,
      "-crf",
      String(crf),
      "-pix_fmt",
      "yuv420p",
      "-af",
      "aresample=async=1:first_pts=0",
      "-c:a",
      "aac",
      "-b:a",
      "192k",
      "-movflags",
      "+faststart",
      output
    ];
  });
}

export async function compressVideo(buffer, targetCrf = 28) {
  return processVideo(buffer, "comp", (input, output) => [
    "-i",
    input,
    "-map",
    "0:v:0",
    "-map",
    "0:a?",
    "-c:v",
    "libx264",
    "-crf",
    String(targetCrf),
    "-preset",
    "veryfast",
    "-af",
    "aresample=async=1:first_pts=0",
    "-fps_mode",
    "passthrough",
    "-vf",
    "scale=min(720\\,trunc(iw/2)*2):-2:flags=bicubic,format=yuv420p",
    "-c:a",
    "aac",
    "-b:a",
    "96k",
    "-movflags",
    "+faststart",
    output
  ]);
}
