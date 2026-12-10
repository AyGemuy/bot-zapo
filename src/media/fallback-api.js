// Cadangan konversi: ffmpeg lebih dulu; bila ffmpeg gagal / tidak tersedia, konversi dilakukan lewat API (MConverter).
// Pemakaian: `return await fallbackOrThrow(err, buffer, "mp4", "label")` di catch fungsi ffmpeg, atau `withApiFallback(...)`.
import axios from "axios";

import { app } from "@/core/state.js";

import { upload } from "@/media/upload.js";

const TIMEOUT = 9e4;

/** Konversi Buffer ke format target (mp4, mp3, ogg, webp, png, gif, …) lewat API. Melempar Error bila gagal. */
async function convertViaApi(buffer, target) {
  const base = app.config?.api?.wudysoft;
  if (!base) throw new Error("API konversi belum dikonfigurasi (api.wudysoft)");
  if (!Buffer.isBuffer(buffer) || !buffer.length) throw new Error("Buffer kosong");
  const up = await upload(buffer);
  if (!up?.status || !up?.url) throw new Error(up?.message || "Gagal mengunggah media ke API");
  const { data } = await axios.post(
    `${base}/api/tools/mconverter`,
    { media: up.url, source: (up.ext ?? "").toLowerCase(), target },
    { headers: { "Content-Type": "application/json" }, timeout: TIMEOUT }
  );
  if (!data || data.status !== "finished" || !data.url)
    throw new Error(data?.message || "API konversi tidak mengembalikan berkas");
  const dl = await axios.get(data.url, { responseType: "arraybuffer", timeout: TIMEOUT });
  const out = Buffer.from(dl.data);
  if (!out.length) throw new Error("Hasil konversi API kosong");
  return out;
}

/**
 * Dipanggil dari catch fungsi ffmpeg: coba API; berhasil → Buffer hasil, gagal → lempar error ffmpeg asli
 * (dengan catatan kegagalan API) supaya pesan akhirnya tetap jelas.
 */
async function fallbackOrThrow(ffmpegError, buffer, target, label = "ffmpeg") {
  console.warn(
    `[${label}] ffmpeg gagal (${ffmpegError?.message || ffmpegError}) → fallback API (${target})`
  );
  try {
    return await convertViaApi(buffer, target);
  } catch (apiError) {
    const err = new Error(
      `${ffmpegError?.message || ffmpegError} | API: ${apiError?.message || apiError}`
    );
    err.cause = ffmpegError;
    throw err;
  }
}

/** Bungkus fungsi ffmpeg `primary()`: jalankan dulu, bila error → API. */
async function withApiFallback(label, buffer, target, primary) {
  try {
    return await primary();
  } catch (e) {
    return await fallbackOrThrow(e, buffer, target, label);
  }
}

export { convertViaApi, fallbackOrThrow, withApiFallback };
