import fs from "node:fs";
import path from "node:path";

import axios from "axios";

import { convert } from "@/media/exif.js";
import * as ffmpeg from "@/media/ffmpeg.js";
import { upload } from "@/media/upload.js";

const TMP_DIR = path.resolve("./tmp/media");
async function ensureTmpDir() {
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
function isAnimatedWebp(buffer) {
  try {
    if (!Buffer.isBuffer(buffer) || buffer.length < 30) return false;
    return buffer.includes(Buffer.from("ANIM")) || buffer.includes(Buffer.from("ANMF"));
  } catch (err) {
    console.error("[isAnimatedWebp Error]:", err?.message || err);
    return false;
  }
}

function cleanWebpBuffer(buffer) {
  try {
    if (!Buffer.isBuffer(buffer) || buffer.length < 16) return buffer;
    if (buffer.toString("ascii", 0, 4) !== "RIFF" || buffer.toString("ascii", 8, 12) !== "WEBP") {
      return buffer;
    }
    let offset = 12;
    const validChunks = [];
    while (offset < buffer.length - 8) {
      const chunkTag = buffer.toString("ascii", offset, offset + 4);
      const chunkSize = buffer.readUInt32LE(offset + 4);
      const totalChunkLength = 8 + chunkSize + (chunkSize % 2);
      if (offset + totalChunkLength > buffer.length) break;
      if (chunkTag === "VP8X") {
        const vp8xChunk = Buffer.from(buffer.subarray(offset, offset + totalChunkLength));
        if (vp8xChunk.length > 20) {
          vp8xChunk[20] &= ~12;
        }
        validChunks.push(vp8xChunk);
      } else if (chunkTag !== "EXIF" && chunkTag !== "XMP ") {
        validChunks.push(buffer.subarray(offset, offset + totalChunkLength));
      }
      offset += totalChunkLength;
    }
    const chunksBody = Buffer.concat(validChunks);
    const riffHeader = Buffer.from("RIFF");
    const riffSize = Buffer.alloc(4);
    riffSize.writeUInt32LE(chunksBody.length + 4, 0);
    const webpHeader = Buffer.from("WEBP");
    return Buffer.concat([riffHeader, riffSize, webpHeader, chunksBody]);
  } catch {
    return buffer;
  }
}
async function webpToPNG(buffer) {
  let inputPath = null;
  let outputPath = null;
  try {
    if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
      throw new Error("Buffer WebP tidak valid atau kosong");
    }
    await ensureTmpDir();
    const cleanBuffer = cleanWebpBuffer(buffer);
    const time = Date.now() + "_" + Math.random().toString(36).slice(2, 7);
    inputPath = path.join(TMP_DIR, `${time}_in.webp`);
    outputPath = path.join(TMP_DIR, `${time}_out.png`);
    await fs.promises.writeFile(inputPath, cleanBuffer);
    try {
      await ffmpeg.runFfmpeg(["-i", inputPath, "-frames:v", "1", "-c:v", "png", outputPath]);
      if (fs.existsSync(outputPath)) {
        const resultBuf = await fs.promises.readFile(outputPath);
        if (resultBuf.length > 0) return resultBuf;
      }
      throw new Error("FFmpeg tidak menghasilkan output PNG");
    } catch (ffmpegErr) {
      console.warn(
        "[FFmpeg webpToPNG Gagal, beralih ke Fallback API]:",
        ffmpegErr?.message || ffmpegErr
      );
      try {
        const uploadRes = await upload(buffer);
        const uploadedUrl =
          uploadRes?.url ||
          uploadRes?.result ||
          uploadRes?.data?.url ||
          (typeof uploadRes === "string" ? uploadRes : null);
        if (uploadedUrl) {
          const convertRes = await convert({
            url: uploadedUrl,
            from: "webp",
            to: "png"
          });
          const resultUrl = convertRes?.result || convertRes?.url;
          if (resultUrl) {
            const dlRes = await axios.get(resultUrl, {
              responseType: "arraybuffer",
              timeout: 3e4
            });
            if (dlRes?.data && dlRes.data.length > 0) {
              return Buffer.from(dlRes.data);
            }
          }
        }
        throw new Error("Fallback API gagal menghasilkan file PNG");
      } catch (fallbackErr) {
        throw new Error(
          `Gagal konversi PNG (FFmpeg & API gagal): ${fallbackErr?.message || fallbackErr}`
        );
      }
    }
  } catch (err) {
    console.error("[webpToPNG Fatal Error]:", err?.message || err);
    throw err;
  } finally {
    await Promise.all([
      inputPath ? fs.promises.unlink(inputPath).catch(() => {}) : Promise.resolve(),
      outputPath ? fs.promises.unlink(outputPath).catch(() => {}) : Promise.resolve()
    ]);
  }
}
/** Ekstrak frame WebP animasi (demux sendiri, tanpa libvips) lalu susun jadi MP4 (frame-rate asli). */
async function framesToMp4(buf, outputPath, fps) {
  const anim = await decodeAnimatedWebp(buf);
  const dir = await fs.promises.mkdtemp(path.join(TMP_DIR, "fr_"));
  try {
    for (const [i, f] of anim.frames.entries())
      await fs.promises.writeFile(
        path.join(dir, `${String(i).padStart(4, "0")}.png`),
        await frameToPng(f.rgba, anim.width, anim.height)
      );
    await ffmpeg.runEncode(
      enc => [
        "-framerate",
        String(fps),
        "-i",
        path.join(dir, "%04d.png"),
        "-vf",
        `${ffmpeg.evenScale()},format=yuv420p`,
        "-r",
        String(fps),
        ...enc,
        "-an",
        "-movflags",
        "+faststart",
        outputPath
      ],
      { crf: 20, quality: "fast" }
    );
  } finally {
    await fs.promises.rm(dir, { recursive: true, force: true });
  }
}
async function webpToMP4(buffer) {
  let inputPath = null;
  let outputPath = null;
  try {
    if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
      throw new Error("Buffer WebP tidak valid atau kosong");
    }
    await ensureTmpDir();
    const cleanBuffer = cleanWebpBuffer(buffer);
    const isAnim = isAnimatedWebp(cleanBuffer);
    const time = Date.now() + "_" + Math.random().toString(36).slice(2, 7);
    inputPath = path.join(TMP_DIR, `${time}_anim.webp`);
    outputPath = path.join(TMP_DIR, `${time}_anim.mp4`);
    await fs.promises.writeFile(inputPath, cleanBuffer);
    try {
      if (isAnim) {
        const fps = ffmpeg.webpFps(cleanBuffer);
        const vf = `${ffmpeg.evenScale()},fps=${fps},format=yuv420p`;
        const encode = (pre = []) =>
          ffmpeg.runEncode(
            enc => [
              ...pre,
              ...ffmpeg.SMOOTH_INPUT,
              "-i",
              inputPath,
              "-vf",
              vf,
              "-r",
              String(fps),
              ...enc,
              "-an",
              "-movflags",
              "+faststart",
              outputPath
            ],
            { crf: 20, quality: "fast" }
          );

        try {
          await encode(["-c:v", "libwebp_anim"]);
        } catch {
          try {
            await encode();
          } catch {
            await framesToMp4(cleanBuffer, outputPath, fps); // ffmpeg tanpa dekoder WebP animasi → ekstrak frame via webp-frames.js
          }
        }
      } else {
        await ffmpeg.runEncode(
          enc => [
            "-loop",
            "1",
            "-i",
            inputPath,
            "-t",
            "3",
            "-vf",
            `${ffmpeg.evenScale()},format=yuv420p`,
            "-r",
            "25",
            ...enc,
            "-an",
            "-movflags",
            "+faststart",
            outputPath
          ],
          { crf: 20, quality: "fast" }
        );
      }
      if (fs.existsSync(outputPath)) {
        const resultBuf = await fs.promises.readFile(outputPath);
        if (resultBuf.length > 0) return resultBuf;
      }
      throw new Error("FFmpeg menghasilkan output MP4 kosong");
    } catch (ffmpegErr) {
      console.warn(
        "[FFmpeg webpToMP4 Gagal, beralih ke Fallback API]:",
        ffmpegErr?.message || ffmpegErr
      );
      try {
        const uploadRes = await upload(buffer);
        const uploadedUrl =
          uploadRes?.url ||
          uploadRes?.result ||
          uploadRes?.data?.url ||
          (typeof uploadRes === "string" ? uploadRes : null);
        if (uploadedUrl) {
          const convertRes = await convert({
            url: uploadedUrl,
            from: "webp",
            to: "mp4"
          });
          const videoUrl = convertRes?.result || convertRes?.url;
          if (videoUrl) {
            const dlRes = await axios.get(videoUrl, {
              responseType: "arraybuffer",
              timeout: 45e3
            });
            if (dlRes?.data && dlRes.data.length > 0) {
              return Buffer.from(dlRes.data);
            }
          }
        }
        throw new Error("Fallback API gagal menghasilkan file MP4");
      } catch (fallbackErr) {
        throw new Error(
          `Gagal konversi MP4 (FFmpeg & API gagal): ${fallbackErr?.message || fallbackErr}`
        );
      }
    }
  } catch (err) {
    console.error("[webpToMP4 Fatal Error]:", err?.message || err);
    throw err;
  } finally {
    await Promise.all([
      inputPath ? fs.promises.unlink(inputPath).catch(() => {}) : Promise.resolve(),
      outputPath ? fs.promises.unlink(outputPath).catch(() => {}) : Promise.resolve()
    ]);
  }
}
async function webpToGIF(buffer) {
  let inputPath = null;
  let outputPath = null;
  try {
    if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
      throw new Error("Buffer WebP tidak valid atau kosong");
    }
    await ensureTmpDir();
    const cleanBuffer = cleanWebpBuffer(buffer);
    const time = Date.now() + "_" + Math.random().toString(36).slice(2, 7);
    inputPath = path.join(TMP_DIR, `${time}_anim.webp`);
    outputPath = path.join(TMP_DIR, `${time}_anim.gif`);
    await fs.promises.writeFile(inputPath, cleanBuffer);
    try {
      const gf = Math.min(25, ffmpeg.webpFps(cleanBuffer));
      const vf = `fps=${gf},scale=trunc(iw/2)*2:trunc(ih/2)*2:flags=lanczos,split[s0][s1];[s0]palettegen=reserve_transparent=1[p];[s1][p]paletteuse=alpha_threshold=128`;
      try {
        await ffmpeg.runFfmpeg([
          "-c:v",
          "libwebp_anim",
          "-i",
          inputPath,
          "-vf",
          vf,
          "-loop",
          "0",
          outputPath
        ]);
      } catch {
        await ffmpeg.runFfmpeg(["-i", inputPath, "-vf", vf, "-loop", "0", outputPath]);
      }
      if (fs.existsSync(outputPath)) {
        const resultBuf = await fs.promises.readFile(outputPath);
        if (resultBuf.length > 0) return resultBuf;
      }
      throw new Error("FFmpeg tidak menghasilkan file GIF");
    } catch (ffmpegErr) {
      console.warn(
        "[FFmpeg webpToGIF Gagal, beralih ke Fallback API]:",
        ffmpegErr?.message || ffmpegErr
      );
      try {
        const uploadRes = await upload(buffer);
        const uploadedUrl =
          uploadRes?.url ||
          uploadRes?.result ||
          uploadRes?.data?.url ||
          (typeof uploadRes === "string" ? uploadRes : null);
        if (uploadedUrl) {
          const convertRes = await convert({
            url: uploadedUrl,
            from: "webp",
            to: "gif"
          });
          const gifUrl = convertRes?.result || convertRes?.url;
          if (gifUrl) {
            const dlRes = await axios.get(gifUrl, {
              responseType: "arraybuffer",
              timeout: 45e3
            });
            if (dlRes?.data && dlRes.data.length > 0) {
              return Buffer.from(dlRes.data);
            }
          }
        }
        throw new Error("Fallback API gagal menghasilkan file GIF");
      } catch (fallbackErr) {
        throw new Error(
          `Gagal konversi GIF (FFmpeg & API gagal): ${fallbackErr?.message || fallbackErr}`
        );
      }
    }
  } catch (err) {
    console.error("[webpToGIF Fatal Error]:", err?.message || err);
    throw err;
  } finally {
    await Promise.all([
      inputPath ? fs.promises.unlink(inputPath).catch(() => {}) : Promise.resolve(),
      outputPath ? fs.promises.unlink(outputPath).catch(() => {}) : Promise.resolve()
    ]);
  }
}

// Demux WebP animasi tanpa library gambar native: pecah chunk ANMF → decode tiap frame via ffmpeg → komposit ke kanvas
// (alpha-blend / dispose sesuai spesifikasi) → { width, height, frames: [{ rgba, duration }] }.

const u24 = (b, o) => b[o] | (b[o + 1] << 8) | (b[o + 2] << 16);

function* riffChunks(buf, start, end) {
  let o = start;
  while (o + 8 <= end) {
    const id = buf.toString("latin1", o, o + 4);
    const size = buf.readUInt32LE(o + 4);
    yield {
      id,
      size,
      data: buf.subarray(o + 8, o + 8 + size),
      raw: buf.subarray(o, o + 8 + size + (size & 1))
    };
    o += 8 + size + (size & 1);
  }
}

/** Bungkus potongan frame (ALPH/VP8/VP8L) menjadi berkas WebP statis berdiri sendiri. */
function standaloneWebp(parts, w, h, alpha) {
  const body = [];
  if (alpha) {
    const vp8x = Buffer.alloc(18);
    vp8x.write("VP8X", 0, "latin1");
    vp8x.writeUInt32LE(10, 4);
    vp8x[8] = 0x10; // flag alpha
    vp8x.writeUIntLE(w - 1, 12, 3);
    vp8x.writeUIntLE(h - 1, 15, 3);
    body.push(vp8x);
  }
  body.push(...parts);
  const payload = Buffer.concat([Buffer.from("WEBP", "latin1"), ...body]);
  const head = Buffer.alloc(8);
  head.write("RIFF", 0, "latin1");
  head.writeUInt32LE(payload.length, 4);
  return Buffer.concat([head, payload]);
}

/** Ukuran (w,h) WebP statis dari header (VP8X / VP8 / VP8L). */
function webpSize(buf) {
  for (const c of riffChunks(buf, 12, buf.length)) {
    if (c.id === "VP8X") return { width: u24(c.data, 4) + 1, height: u24(c.data, 7) + 1 };
    if (c.id === "VP8 ")
      return { width: c.data.readUInt16LE(6) & 0x3fff, height: c.data.readUInt16LE(8) & 0x3fff };
    if (c.id === "VP8L") {
      const v = c.data.readUInt32LE(1);
      return { width: (v & 0x3fff) + 1, height: ((v >> 14) & 0x3fff) + 1 };
    }
  }
  throw new Error("Header WebP tidak dikenali");
}

async function decodeRgba(webp, dims) {
  const { width, height } = dims || webpSize(webp);
  const rgba = await ffmpeg.ffmpegBuffer(webp, [
    "-frames:v",
    "1",
    "-f",
    "rawvideo",
    "-pix_fmt",
    "rgba"
  ]);
  if (rgba.length !== width * height * 4) throw new Error("Ukuran frame WebP tidak cocok");
  return { width, height, rgba };
}

async function decodeAnimatedWebp(buf) {
  if (buf.toString("latin1", 0, 4) !== "RIFF" || buf.toString("latin1", 8, 12) !== "WEBP")
    throw new Error("Bukan berkas WebP");
  let cw = 0;
  let ch = 0;
  const raw = [];
  for (const c of riffChunks(buf, 12, buf.length)) {
    if (c.id === "VP8X") {
      cw = u24(c.data, 4) + 1;
      ch = u24(c.data, 7) + 1;
    } else if (c.id === "ANMF") raw.push(c.data);
  }
  if (!raw.length) {
    const one = await decodeRgba(buf); // WebP statis → 1 frame
    return { width: one.width, height: one.height, frames: [{ rgba: one.rgba, duration: 100 }] };
  }
  const canvas = Buffer.alloc(cw * ch * 4);
  const frames = [];
  for (const d of raw) {
    const x = u24(d, 0) * 2;
    const y = u24(d, 3) * 2;
    const w = u24(d, 6) + 1;
    const h = u24(d, 9) + 1;
    const duration = u24(d, 12) || 100;
    const flags = d[15];
    const dispose = flags & 1;
    const noBlend = (flags >> 1) & 1;
    const parts = [];
    let alpha = false;
    for (const c of riffChunks(d, 16, d.length)) {
      parts.push(c.raw);
      if (c.id === "ALPH" || c.id === "VP8L") alpha = true;
    }
    const f = await decodeRgba(standaloneWebp(parts, w, h, alpha), { width: w, height: h });
    for (let r = 0; r < h && y + r < ch; r++)
      for (let c = 0; c < w && x + c < cw; c++) {
        const s = (r * f.width + c) * 4;
        const t = ((y + r) * cw + x + c) * 4;
        const a = f.rgba[s + 3];
        if (noBlend || a === 255) {
          f.rgba.copy(canvas, t, s, s + 4);
        } else if (a > 0) {
          const ba = canvas[t + 3];
          const oa = a + (ba * (255 - a)) / 255;
          for (let k = 0; k < 3; k++)
            canvas[t + k] = Math.round(
              (f.rgba[s + k] * a + (canvas[t + k] * ba * (255 - a)) / 255) / oa
            );
          canvas[t + 3] = Math.round(oa);
        }
      }
    frames.push({ rgba: Buffer.from(canvas), duration });
    if (dispose)
      for (let r = 0; r < h && y + r < ch; r++)
        canvas.fill(0, ((y + r) * cw + x) * 4, ((y + r) * cw + Math.min(x + w, cw)) * 4);
  }
  return { width: cw, height: ch, frames };
}

/** Frame RGBA → PNG (Buffer) lewat ffmpeg. */
function frameToPng(rgba, width, height) {
  return ffmpeg.ffmpegBuffer(Buffer.from(rgba), ["-frames:v", "1", "-f", "image2", "-c:v", "png"], {
    inputArgs: ["-f", "rawvideo", "-pix_fmt", "rgba", "-s", `${width}x${height}`]
  });
}

export { isAnimatedWebp, webpToPNG, webpToMP4, webpToGIF, decodeAnimatedWebp, frameToPng };
