import crypto from "node:crypto";
import { unlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import axios from "axios";
import webp from "node-webpmux";

import { app } from "@/core/state.js";

import * as ffmpegMod from "@/media/ffmpeg.js";
import { upload } from "@/media/upload.js";

import { autobind } from "@/helper/autobind.js";
const BASE_API = app.config?.api?.wudysoft ?? "";
const EZGIF_URL = `${BASE_API}/api/tools/ezgif`;
const PRIMARY_REMOVEBG_API = `${BASE_API}/api/tools/remove-bg/v18`;
const FALLBACK_REMOVEBG_API = `${BASE_API}/api/tools/remove-bg/v12`;

/** exif: kumpulan fungsi modul ini dibungkus kelas (instance tunggal; fungsi bernama diekspor sebagai alias). */
class ExifService {
  constructor() {
    autobind(this, ["isWebpBuffer", "isAnimatedWebp", "isGifBuffer", "isMp4Buffer", "spawnFFmpeg", "webpViaApi", "removeBgBuffer", "videoFilters", "buildFullExif", "exifWebp", "exifFromJson", "injectExif", "imageToWebp", "probeSec", "videoToWebp", "writeExifImg", "writeExifVid", "writeExif", "convert", "getWebpUrl"]);
  }

  isWebpBuffer(buf) {
    try {
      if (!Buffer.isBuffer(buf) || buf.length < 12) return false;
      return (
        buf.subarray(0, 4).toString("ascii") === "RIFF" &&
        buf.subarray(8, 12).toString("ascii") === "WEBP"
      );
    } catch {
      return false;
    }
  }

  isAnimatedWebp(buf) {
    try {
      if (!this.isWebpBuffer(buf)) return false;
      return buf.includes(Buffer.from("ANIM")) || buf.includes(Buffer.from("ANMF"));
    } catch {
      return false;
    }
  }

  isGifBuffer(buf) {
    try {
      if (!Buffer.isBuffer(buf) || buf.length < 4) return false;
      return buf.subarray(0, 4).toString("ascii") === "GIF8";
    } catch {
      return false;
    }
  }

  isMp4Buffer(buf) {
    try {
      if (!Buffer.isBuffer(buf) || buf.length < 12) return false;
      return buf.subarray(4, 8).toString("ascii") === "ftyp";
    } catch {
      return false;
    }
  }

  /** ffmpeg Buffer→Buffer lewat pipa (antrean, timeout & biner otomatis ada di ffmpeg.js). */
  spawnFFmpeg(buffer, args = []) {
    return ffmpegMod.ffmpegBuffer(buffer, args);
  }

  async webpViaApi(buffer, isVideo = false) {
    try {
      console.warn("[FFmpeg fallback] Mengalihkan konversi ke Online Ezgif API...");
      const uploadRes = await upload(buffer);
      const fileUrl =
        uploadRes?.url ||
        uploadRes?.result ||
        uploadRes?.data?.url ||
        (typeof uploadRes === "string" ? uploadRes : null);
      if (!fileUrl) {
        throw new Error("Gagal mengunggah media untuk API fallback");
      }
      const type = isVideo ? "video-to-webp" : "image-to-webp";
      const res = await axios.post(
        EZGIF_URL,
        {
          type,
          url: fileUrl
        },
        {
          headers: {
            "Content-Type": "application/json"
          },
          timeout: 45e3
        }
      );
      let resultUrl = res.data?.result || res.data?.url || res.data?.data;
      if (!resultUrl && !isVideo) {
        const retryRes = await axios.post(
          EZGIF_URL,
          {
            type: "png-to-webp",
            url: fileUrl
          },
          {
            headers: {
              "Content-Type": "application/json"
            },
            timeout: 45e3
          }
        );
        resultUrl = retryRes.data?.result || retryRes.data?.url || retryRes.data?.data;
      }
      if (!resultUrl) {
        throw new Error(res.data?.message || "Ezgif API tidak mengembalikan link WebP");
      }
      const dlRes = await axios.get(resultUrl, {
        responseType: "arraybuffer",
        timeout: 45e3
      });
      if (dlRes.data && dlRes.data.length > 0) {
        const webpBuf = Buffer.from(dlRes.data);
        if (this.isWebpBuffer(webpBuf)) return webpBuf;
      }
      throw new Error("Hasil download API bukan WebP valid");
    } catch (error) {
      console.error("[webpViaApi Error]:", error?.message || error);
      throw error;
    }
  }

  async removeBgBuffer(buffer) {
    try {
      const uploadRes = await upload(buffer);
      const imageUrl =
        uploadRes?.url ||
        uploadRes?.result ||
        uploadRes?.data?.url ||
        (typeof uploadRes === "string" ? uploadRes : null);
      if (!imageUrl) return buffer;
      let transparentUrl = null;
      try {
        const res = await axios.get(PRIMARY_REMOVEBG_API, {
          params: {
            imageUrl
          },
          headers: {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
          },
          timeout: 45e3
        });
        transparentUrl = res.data?.result?.output?.[0];
      } catch (err) {
        console.warn("[RemoveBG v18 Error, beralih ke Fallback v12]:", err.message);
      }
      if (!transparentUrl) {
        try {
          const resFallback = await axios.get(FALLBACK_REMOVEBG_API, {
            params: {
              imageUrl
            },
            headers: {
              "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
            },
            timeout: 45e3
          });
          transparentUrl =
            resFallback.data?.transformed || resFallback.data?.result || resFallback.data?.image;
        } catch (errFallback) {
          console.warn("[RemoveBG v12 Fallback Error]:", errFallback.message);
        }
      }
      if (transparentUrl) {
        const imgRes = await axios.get(transparentUrl, {
          responseType: "arraybuffer",
          timeout: 3e4
        });
        if (imgRes.data && imgRes.data.length > 500) {
          return Buffer.from(imgRes.data);
        }
      }
    } catch (e) {
      console.warn("[removeBgBuffer Warning]:", e?.message || e);
    }
    return buffer;
  }

  videoFilters(opts = {}, isVideo = false) {
    try {
      const filters = [];
      const size = Math.min(Math.max(Number(opts.scale) || 512, 128), 512);

      // --- 1) Geometri (harus SEBELUM resize: rotate/flip butuh orientasi asli, crop eksplisit WxH
      // dimaksud relatif ke resolusi sumber) ---
      if (isVideo) {
        const fps = Math.min(Math.max(Number(opts.fps) || 15, 1), 30);
        filters.push(`fps=${fps}`);
      }
      if (isVideo && opts.speed && !isNaN(opts.speed) && Number(opts.speed) > 0) {
        filters.push(`setpts=(PTS/${Number(opts.speed)})`);
      }
      if (isVideo && opts.reverse) {
        filters.push("reverse");
      }
      if (opts.rotate) {
        const rot = Number(opts.rotate);
        if (rot === 90) filters.push("transpose=1");
        else if (rot === 180) filters.push("hflip,vflip");
        else if (rot === 270) filters.push("transpose=2");
      }
      if (opts.flip) {
        const fl = String(opts.flip).toLowerCase();
        if (fl === "h" || fl === "horizontal") filters.push("hflip");
        else if (fl === "v" || fl === "vertical") filters.push("vflip");
      }
      if (opts.crop) {
        const cropVal = String(opts.crop).toLowerCase().trim();
        if (cropVal === "square" || cropVal === "1:1") {
          filters.push("crop=min(iw\\,ih):min(iw\\,ih)");
        } else if (cropVal.includes("x")) {
          const [w, h] = cropVal.split("x");
          if (w && h) filters.push(`crop=${w}:${h}`);
        } else if (cropVal.includes(":")) {
          filters.push(`crop=${cropVal}`);
        }
      }

      // --- 2) Perkecil ke ukuran stiker DI SINI, sebelum efek kosmetik/mask lingkaran. Ini perbaikan utama
      // anti-lag: `geq` (mask lingkaran) & `gblur` dulu dievaluasi di resolusi SUMBER (bisa 1080p/4K, per
      // FRAME untuk video) — bisa puluhan kali lebih lambat dibanding dievaluasi di kanvas stiker (≤512px)
      // yang dilakukan sekarang. Ini juga berarti tiap percobaan tangga kompresi video (lihat videoToWebp)
      // memproses kanvas kecil yang sama, bukan sumber penuh berulang-ulang.
      if (opts.stretch) {
        filters.push(`scale=${size}:${size}`);
      } else {
        filters.push(
          `scale='if(gt(a,1),${size},-2)':'if(gt(a,1),-2,${size})':flags=lanczos`,
          `pad=${size}:${size}:(ow-iw)/2:(oh-ih)/2:color=0x00000000`
        );
      }

      // --- 3) Efek kosmetik & mask — sekarang di kanvas kecil, jauh lebih murah ---
      if (opts.gray || opts.grayscale) {
        filters.push("hue=s=0");
      }
      if (opts.invert) {
        filters.push("negate");
      }
      if (opts.sepia) {
        filters.push("colorchannelmixer=.393:.769:.189:0:.349:.686:.168:0:.272:.534:.131");
      }
      if (opts.bright || opts.contrast || opts.sat) {
        const b = Number(opts.bright) || 0;
        const c = Number(opts.contrast) || 1;
        const s = Number(opts.sat) || 1;
        filters.push(`eq=brightness=${b}:contrast=${c}:saturation=${s}`);
      }
      if (opts.blur) {
        const sigma = Math.min(Math.max(Number(opts.blur) || 5, 1), 30);
        filters.push(`gblur=sigma=${sigma}`);
      }
      if (opts.pixel || opts.pixelate) {
        const p = Math.min(Math.max(Number(opts.pixel || opts.pixelate) || 8, 2), 32);
        filters.push(`scale=iw/${p}:ih/${p}:flags=neighbor,scale=iw*${p}:ih*${p}:flags=neighbor`);
      }
      if (opts.vignette) {
        filters.push("vignette=PI/4");
      }
      if (opts.colorkey) {
        const color = String(opts.colorkey).startsWith("0x") ? opts.colorkey : `0x${opts.colorkey}`;
        filters.push(`colorkey=${color}:0.3:0.1`);
      }
      if (opts.circle || opts.round || String(opts.crop).toLowerCase() === "circle") {
        // Kanvas sudah persegi size×size dari langkah (2), jadi `geq` cuma mengevaluasi size×size piksel
        // (bukan resolusi sumber) — dan pakai jarak KUADRAT (tanpa sqrt/hypot) yang lebih murah per piksel.
        filters.push("format=rgba");
        filters.push(
          `geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='if(lte((X-(W/2))*(X-(W/2))+(Y-(H/2))*(Y-(H/2))\\,(W/2)*(W/2))\\,255\\,0)'`
        );
      }

      filters.push("format=yuva420p");
      return filters.join(",");
    } catch (err) {
      console.error("[videoFilters Error]:", err?.message || err);
      return "scale=512:512:flags=lanczos,format=yuva420p";
    }
  }

  buildFullExif(metadata = {}) {
    try {
      const botConfig = app.config ?? {};
      const hasPackname = "packname" in metadata || "packName" in metadata || "title" in metadata;
      const hasAuthor = "author" in metadata || "publisher" in metadata || "creator" in metadata;
      const packname = hasPackname
        ? (metadata.packname ?? metadata.packName ?? metadata.title ?? "")
        : botConfig.packname || botConfig.name || "";
      const author = hasAuthor
        ? (metadata.author ?? metadata.publisher ?? metadata.creator ?? "")
        : botConfig.author?.name || botConfig.author || "";
      const packId =
        metadata.packId ||
        metadata.id ||
        metadata["sticker-pack-id"] ||
        crypto.randomBytes(16).toString("hex");
      let emojis = [""];
      if (Array.isArray(metadata.categories || metadata.emojis)) {
        emojis = metadata.categories || metadata.emojis;
      } else if (typeof (metadata.categories || metadata.emojis) === "string") {
        emojis = (metadata.categories || metadata.emojis)
          .split(",")
          .map(e => e.trim())
          .filter(Boolean);
      }
      const json = {
        "sticker-pack-id": String(packId),
        "sticker-pack-name": String(packname),
        "sticker-pack-publisher": String(author),
        "sticker-pack-publisher-email": metadata.email || metadata.publisherEmail || "",
        "sticker-pack-publisher-website":
          metadata.website || metadata.url || botConfig.utils?.source_urls || "",
        "android-app-store-link":
          metadata.androidApp ||
          metadata.androidStoreLink ||
          "https://play.google.com/store/apps/details?id=com.whatsapp",
        "ios-app-store-link":
          metadata.iosApp ||
          metadata.iosStoreLink ||
          "https://apps.apple.com/app/whatsapp-messenger/id310633997",
        emojis: emojis.length ? emojis : [""],
        "is-avatar-sticker": metadata.isAvatar ? 1 : 0,
        "is-ai-sticker": metadata.isAi ? 1 : 0
      };
      const exifAttr = Buffer.from([
        73, 73, 42, 0, 8, 0, 0, 0, 1, 0, 65, 87, 7, 0, 0, 0, 0, 0, 22, 0, 0, 0
      ]);
      const jsonBuff = Buffer.from(JSON.stringify(json), "utf-8");
      const exif = Buffer.concat([exifAttr, jsonBuff]);
      exif.writeUIntLE(jsonBuff.length, 14, 4);
      return exif;
    } catch (err) {
      console.error("[buildFullExif Error]:", err?.message || err);
      throw err;
    }
  }

  exifWebp(buffer, exif) {
    try {
      if (!this.isWebpBuffer(buffer)) return buffer;
      const cloned = Buffer.from(buffer);
      const tag = cloned.toString("ascii", 12, 16);
      if (tag === "VP8X" && cloned.length > 20) {
        cloned[20] |= 8;
      }
      const chunks = [];
      let offset = 12;
      while (offset < cloned.length) {
        if (offset + 8 > cloned.length) break;
        const chunkTag = cloned.toString("ascii", offset, offset + 4);
        const chunkSize = cloned.readUInt32LE(offset + 4);
        const fullChunkLength = 8 + chunkSize + (chunkSize % 2);
        if (chunkTag !== "EXIF") {
          chunks.push(cloned.subarray(offset, Math.min(offset + fullChunkLength, cloned.length)));
        }
        offset += fullChunkLength;
      }
      const exifTag = Buffer.from("EXIF");
      const exifSize = Buffer.alloc(4);
      exifSize.writeUInt32LE(exif.length, 0);
      const exifPad = exif.length % 2 === 1 ? Buffer.alloc(1) : Buffer.alloc(0);
      const newExifChunk = Buffer.concat([exifTag, exifSize, exif, exifPad]);
      chunks.push(newExifChunk);
      const chunksBuffer = Buffer.concat(chunks);
      const riffHeader = Buffer.from("RIFF");
      const riffSize = Buffer.alloc(4);
      riffSize.writeUInt32LE(chunksBuffer.length + 4, 0);
      const webpHeader = Buffer.from("WEBP");
      return Buffer.concat([riffHeader, riffSize, webpHeader, chunksBuffer]);
    } catch (err) {
      console.error("[exifWebp Error]:", err?.message || err);
      return buffer;
    }
  }

  /** Tulis JSON metadata mentah (atribut apa pun: is-ai-sticker, premium, avatar, …) ke EXIF webp. */
  exifFromJson(webp, json = {}) {
    const attr = Buffer.from([73, 73, 42, 0, 8, 0, 0, 0, 1, 0, 65, 87, 7, 0, 0, 0, 0, 0, 22, 0, 0, 0]);
    const body = Buffer.from(JSON.stringify(json), "utf-8");
    const exif = Buffer.concat([attr, body]);
    exif.writeUIntLE(body.length, 14, 4);
    return this.exifWebp(webp, exif);
  }

  async injectExif(webpBuffer, metadata = {}) {
    try {
      let finalBuffer = webpBuffer;
      if (!this.isWebpBuffer(finalBuffer)) {
        finalBuffer = await this.imageToWebp(finalBuffer);
      }
      const exifData = this.buildFullExif(metadata);
      if (this.isAnimatedWebp(finalBuffer)) {
        return this.exifWebp(finalBuffer, exifData);
      }
      try {
        const img = new webp.Image();
        await img.load(finalBuffer);
        img.exif = exifData;
        return await img.save(null);
      } catch {
        return this.exifWebp(finalBuffer, exifData);
      }
    } catch (error) {
      console.error("[injectExif Error]:", error?.message || error);
      if (this.isWebpBuffer(webpBuffer)) return webpBuffer;
      throw error;
    }
  }

  async imageToWebp(media, opts = {}) {
    let sourceMedia = media;
    try {
      if (opts.nobg || opts.removebg) {
        sourceMedia = await this.removeBgBuffer(media);
      }
      const filterChain = this.videoFilters(opts, false);
      const quality = Math.min(Math.max(Number(opts.quality) || 75, 1), 100);
      const args = [
        "-vcodec",
        "libwebp",
        "-vframes",
        "1",
        "-vf",
        filterChain,
        "-preset",
        "default",
        "-loop",
        "0",
        "-q:v",
        String(quality),
        "-f",
        "webp"
      ];
      const resBuf = await this.spawnFFmpeg(sourceMedia, args);
      if (this.isWebpBuffer(resBuf)) return resBuf;
      throw new Error("Hasil output FFmpeg bukan buffer WebP yang valid");
    } catch (localError) {
      console.warn(
        "[FFmpeg Image Gagal, beralih ke Fallback Online API]:",
        localError?.message || localError
      );
      return await this.webpViaApi(sourceMedia, false);
    }
  }

  /** Durasi media (detik) lewat ffprobe; null kalau gagal/tak diketahui. Dipakai cuma utk memilih titik awal tangga kompresi, bukan utk memotong durasi. */
  async probeSec(buffer) {
    const tmp = join(tmpdir(), `${crypto.randomBytes(8).toString("hex")}_probe`);
    try {
      await writeFile(tmp, buffer);
      return await ffmpegMod.probeDuration(tmp);
    } catch {
      return null;
    } finally {
      unlink(tmp).catch(() => {});
    }
  }

  async videoToWebp(media, opts = {}) {
    try {
      const duration = opts.t || opts.duration; // tanpa nilai = durasi penuh
      const baseQ = Math.min(Math.max(Number(opts.quality) || 55, 1), 100);
      const baseFps = Math.min(Math.max(Number(opts.fps) || 15, 1), 30);
      const baseSize = Math.min(Math.max(Number(opts.scale) || 512, 128), 512);
      // Kompresi adaptif: durasi tidak dipotong; turunkan fps/kualitas/ukuran bertahap sampai ≤ ~900 KB (batas stiker animasi WA).
      const ladder = [
        [baseFps, baseQ, baseSize],
        [Math.min(baseFps, 10), Math.min(baseQ, 45), baseSize],
        [8, 35, Math.min(baseSize, 448)],
        [6, 25, Math.min(baseSize, 384)],
        [5, 20, Math.min(baseSize, 320)],
        [4, 15, Math.min(baseSize, 256)],
        [3, 10, Math.min(baseSize, 192)]
      ];
      // Video PANJANG: langsung mulai dari setelan yang realistis utk durasinya (bukan dari kualitas tertinggi dulu)
      // supaya tidak buang waktu decode ulang berkali-kali — tetap CEPAT walau videonya panjang.
      let start = 0;
      if (!duration && !(opts.ss || opts.start)) {
        const dur = await this.probeSec(media);
        const steps = [6, 15, 30, 60, 120, 300, 600];
        start = dur ? Math.min(steps.filter(s => dur > s).length, ladder.length - 1) : 0;
      }
      let best = null;
      for (const [fps, quality, scale] of ladder.slice(start)) {
        const args = [];
        if (opts.ss || opts.start) args.push("-ss", String(opts.ss || opts.start));
        if (duration) args.push("-t", String(duration));
        args.push(
          "-vcodec",
          "libwebp",
          "-vf",
          this.videoFilters({ ...opts, fps, scale }, true),
          "-loop",
          "0",
          "-preset",
          "default",
          "-an",
          "-lossless",
          "0",
          "-compression_level",
          "4",
          "-q:v",
          String(quality),
          "-f",
          "webp"
        );
        const resBuf = await this.spawnFFmpeg(media, args);
        if (!this.isWebpBuffer(resBuf)) continue;
        best = resBuf;
        if (resBuf.length <= 900 * 1024) return resBuf;
      }
      if (best) return best;
      throw new Error("Hasil output FFmpeg video bukan buffer WebP yang valid");
    } catch (localError) {
      console.warn(
        "[FFmpeg Video Gagal, beralih ke Fallback Online API]:",
        localError?.message || localError
      );
      return await this.webpViaApi(media, true);
    }
  }

  async writeExifImg(media, metadata = {}, opts = {}) {
    try {
      const isConverted = typeof opts === "boolean" ? opts : false;
      const options = typeof opts === "object" && opts !== null ? opts : {};
      const wMedia = isConverted && this.isWebpBuffer(media) ? media : await this.imageToWebp(media, options);
      return await this.injectExif(wMedia, metadata);
    } catch (error) {
      console.error("[writeExifImg Error]:", error?.message || error);
      throw error;
    }
  }

  async writeExifVid(media, metadata = {}, opts = {}) {
    try {
      const isConverted = typeof opts === "boolean" ? opts : false;
      const options = typeof opts === "object" && opts !== null ? opts : {};
      const wMedia = isConverted && this.isWebpBuffer(media) ? media : await this.videoToWebp(media, options);
      return await this.injectExif(wMedia, metadata);
    } catch (error) {
      console.error("[writeExifVid Error]:", error?.message || error);
      throw error;
    }
  }

  async writeExif(media, metadata = {}, opts = {}) {
    try {
      const buffer = media?.data || media;
      const mime = (media?.mimetype ?? "").toLowerCase();
      const options = typeof opts === "object" && opts !== null ? opts : {};
      if (Buffer.isBuffer(buffer)) {
        const isWebp = this.isWebpBuffer(buffer);
        const isAnim = this.isAnimatedWebp(buffer);
        const isGif = this.isGifBuffer(buffer);
        const isMp4 = this.isMp4Buffer(buffer);
        const isVideoMime = /video|gif|mp4|mov|webm/.test(mime);
        const hasCustomFilter = Object.keys(options).some(k =>
          [
            "crop",
            "fps",
            "circle",
            "round",
            "speed",
            "rotate",
            "flip",
            "gray",
            "invert",
            "stretch",
            "scale",
            "nobg",
            "removebg",
            "blur",
            "pixel",
            "pixelate",
            "sepia",
            "vignette",
            "bright",
            "contrast",
            "sat",
            "colorkey"
          ].includes(k)
        );
        if (isWebp && !hasCustomFilter) {
          return await this.injectExif(buffer, metadata);
        }
        if (isVideoMime || isMp4 || isGif || (isWebp && isAnim)) {
          return await this.writeExifVid(buffer, metadata, options);
        }
        return await this.writeExifImg(buffer, metadata, options);
      }
      return await this.writeExifImg(buffer, metadata, options);
    } catch (error) {
      console.error("[writeExif Error]:", error?.message || error);
      throw error;
    }
  }

  async convert({ url, from = "", to = "" } = {}) {
    try {
      if (!url) throw new Error("Parameter 'url' wajib disertakan");
      let type = `${from}-to-${to}`.toLowerCase();
      if (from === "mp4" || from === "video") type = "video-to-webp";
      if (to === "mp4") type = "webp-to-mp4";
      if (from === "image" || from === "png" || from === "jpg" || from === "jpeg")
        type = "image-to-webp";
      const res = await axios.post(
        EZGIF_URL,
        {
          type,
          url
        },
        {
          headers: {
            "Content-Type": "application/json"
          },
          timeout: 45e3
        }
      );
      const resultUrl = res.data?.result || res.data?.url || res.data?.data;
      if (resultUrl) {
        return {
          status: true,
          result: resultUrl
        };
      }
      return {
        status: false,
        error: res.data?.message || "Gagal mengonversi via Ezgif API"
      };
    } catch (error) {
      console.error(`[Convert Error ${from}->${to}]:`, error?.message || error);
      return {
        status: false,
        error: error?.message || String(error)
      };
    }
  }

  async getWebpUrl(fileUrl) {
    try {
      if (typeof fileUrl === "string" && fileUrl.endsWith(".tgs")) {
        const convertRes = await axios.post(
          EZGIF_URL,
          {
            type: "tgs-to-webp",
            url: fileUrl
          },
          {
            headers: {
              "Content-Type": "application/json"
            },
            timeout: 3e4
          }
        );
        if (convertRes.data?.result) return convertRes.data.result;
      }
    } catch (e) {
      console.warn("[getWebpUrl TGS Warning]:", e?.message || e);
    }
    return fileUrl;
  }
}
const exifService = new ExifService();
const isWebpBuffer = exifService.isWebpBuffer;
const isAnimatedWebp = exifService.isAnimatedWebp;
const isGifBuffer = exifService.isGifBuffer;
const isMp4Buffer = exifService.isMp4Buffer;
const spawnFFmpeg = exifService.spawnFFmpeg;
const webpViaApi = exifService.webpViaApi;
const removeBgBuffer = exifService.removeBgBuffer;
const videoFilters = exifService.videoFilters;
const buildFullExif = exifService.buildFullExif;
const exifWebp = exifService.exifWebp;
const exifFromJson = exifService.exifFromJson;
const injectExif = exifService.injectExif;
const imageToWebp = exifService.imageToWebp;
const probeSec = exifService.probeSec;
const videoToWebp = exifService.videoToWebp;
const writeExifImg = exifService.writeExifImg;
const writeExifVid = exifService.writeExifVid;
const writeExif = exifService.writeExif;
const convert = exifService.convert;
const getWebpUrl = exifService.getWebpUrl;








export {
  imageToWebp,
  videoToWebp,
  writeExifImg,
  writeExifVid,
  writeExif,
  buildFullExif,
  injectExif,
  exifFromJson,
  convert,
  getWebpUrl,
  spawnFFmpeg as ffmpeg,
  removeBgBuffer,
  webpViaApi
};

export { exifService };
