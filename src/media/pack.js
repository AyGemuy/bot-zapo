import crypto from "node:crypto";
import { ffmpegBuffer } from "@/media/ffmpeg.js";


import { autobind } from "@/helper/autobind.js";
/** pack: kumpulan fungsi modul ini dibungkus kelas (instance tunggal; fungsi bernama diekspor sebagai alias). */
class PackService {
  constructor() {
    autobind(this, ["sha256", "toB64Url", "isWebP", "isAnimatedWebP", "stickerPack"]);
  }

  sha256(buffer) {
    try {
      return crypto.createHash("sha256").update(buffer).digest();
    } catch (err) {
      console.error("[sha256 Error]:", err?.message || err);
      throw err;
    }
  }

  toB64Url(buffer) {
    try {
      return Buffer.from(buffer)
        .toString("base64")
        .replaceAll("+", "-")
        .replaceAll("/", "_")
        .replaceAll(/=+$/g, "");
    } catch (err) {
      console.error("[toB64Url Error]:", err?.message || err);
      throw err;
    }
  }

  isWebP(buffer) {
    try {
      return (
        Buffer.isBuffer(buffer) &&
        buffer.length >= 12 &&
        buffer.toString("ascii", 0, 4) === "RIFF" &&
        buffer.toString("ascii", 8, 12) === "WEBP"
      );
    } catch {
      return false;
    }
  }

  isAnimatedWebP(buffer) {
    try {
      if (!this.isWebP(buffer)) return false;
      let offset = 12;
      while (offset < buffer.length - 8) {
        const chunk = buffer.toString("ascii", offset, offset + 4);
        const size = buffer.readUInt32LE(offset + 4);
        if (chunk === "VP8X" && buffer.length > offset + 8 && buffer[offset + 8] & 2) {
          return true;
        }
        if (chunk === "ANIM" || chunk === "ANMF") {
          return true;
        }
        offset += 8 + size + (size % 2);
      }
      return false;
    } catch {
      return false;
    }
  }

  async stickerPack(sock, jid, stickers = [], options = {}) {
    try {
      if (!sock || typeof sock.sendMessage !== "function") {
        throw new Error("Parameter sock zapo tidak valid");
      }
      if (!jid) {
        throw new Error("Target JID WhatsApp tidak valid");
      }
      if (!Array.isArray(stickers) || stickers.length === 0) {
        throw new Error("Daftar stiker tidak boleh kosong.");
      }
      const {
        name = "Auto Gen Pack",
        publisher = "WhatsApp Bot",
        description = "Generated Sticker Pack",
        maxPerPack = 30,
        maxPackBytes = 10 * 1024 * 1024,
        cover = null,
        trayIcon = null,
        delayMs = 1500,
        quoted = null
      } = options;
      const normalized = stickers.map(item => {
        if (Buffer.isBuffer(item)) {
          return {
            buffer: item,
            emoji: "✨",
            isAnimated: this.isAnimatedWebP(item)
          };
        }
        const buf = item.buffer;
        return {
          buffer: buf,
          emoji: item.emoji || "✨",
          isLottie: item.isLottie === true,
          isAnimated: item.isLottie === true ? true : (item.isAnimated ?? this.isAnimatedWebP(buf))
        };
      });
      const chunks = [];
      let currentChunk = [];
      let currentChunkBytes = 0;
      for (const item of normalized) {
        const itemBytes = item.buffer.length;
        const isExceedCount = currentChunk.length >= maxPerPack;
        const isExceedSize = currentChunkBytes + itemBytes > maxPackBytes;
        if (currentChunk.length > 0 && (isExceedCount || isExceedSize)) {
          chunks.push(currentChunk);
          currentChunk = [];
          currentChunkBytes = 0;
        }
        currentChunk.push(item);
        currentChunkBytes += itemBytes;
      }
      if (currentChunk.length > 0) {
        chunks.push(currentChunk);
      }
      for (const chunk of chunks) {
        while (chunk.length < 3) {
          chunk.push({
            ...chunk[0]
          });
        }
      }
      const results = [];
      const usedCoverHashes = new Set();
      for (let idx = 0; idx < chunks.length; idx++) {
        const chunk = chunks[idx];
        const packNumber = idx + 1;
        const totalPacks = chunks.length;
        const packLabel = totalPacks > 1 ? ` (${packNumber}/${totalPacks})` : "";
        const currentPackName = `${name}${packLabel}`;
        const stickersNative = [];
        for (let i = 0; i < chunk.length; i++) {
          const item = chunk[i];
          const base = this.toB64Url(this.sha256(item.buffer));
          const ext = item.isLottie ? "json" : "webp";
          let fileName = `${base}.${ext}`;
          if (stickersNative.some(x => x.fileName === fileName)) fileName = `${base}-${i}.${ext}`;
          stickersNative.push({
            media: item.buffer,
            fileName,
            isAnimated: Boolean(item.isAnimated),
            emojis: Array.isArray(item.emoji) ? item.emoji : [item.emoji || "✨"],
            isLottie: Boolean(item.isLottie),
            mimetype: item.isLottie ? "application/json" : "image/webp"
          });
        }
        let trayBuffer = null;
        const customCover = cover || trayIcon;
        if (customCover) {
          if (Array.isArray(customCover)) {
            trayBuffer = customCover[idx] || customCover[0];
          } else if (Buffer.isBuffer(customCover)) {
            trayBuffer = customCover;
          }
        }
        if (!trayBuffer) {
          const plain = chunk.filter(s => !s.isLottie);
          if (!plain.length) throw new Error("Pack berisi lottie saja: sertakan cover (webp) di opsi.");
          let candidate = plain.find(s => {
            const hash = this.sha256(s.buffer).toString("hex");
            return !usedCoverHashes.has(hash) && !s.isAnimated;
          });
          candidate ||= plain.find(s => !s.isAnimated);
          candidate ||= plain.find(s => {
            const hash = this.sha256(s.buffer).toString("hex");
            return !usedCoverHashes.has(hash);
          });
          candidate ||= plain[idx % plain.length] || plain[0];
          trayBuffer = candidate.buffer;
          usedCoverHashes.add(this.sha256(trayBuffer).toString("hex"));
        }
        // zapo mewajibkan coverThumbnail (JPEG 252x252); zip, upload dan proto diurus bawaan zapo
        const coverThumbnail = await ffmpegBuffer(trayBuffer, [
          "-vf",
          "scale=252:252:force_original_aspect_ratio=decrease,pad=252:252:(ow-iw)/2:(oh-ih)/2:color=white",
          "-frames:v",
          "1",
          "-f",
          "mjpeg"
        ]);
        const messageResponse = await sock.sendMessage(
          jid,
          {
            stickerPack: {
              stickerPackId: `Pack_${crypto.randomBytes(8).toString("hex")}`,
              name: currentPackName,
              publisher,
              packDescription: description,
              stickers: stickersNative,
              trayIcon: { media: trayBuffer, fileName: "tray_icon.webp" },
              coverThumbnail
            }
          },
          { quoted }
        );
        results.push(messageResponse);
        if (idx < chunks.length - 1) {
          await new Promise(resolve => setTimeout(resolve, delayMs));
        }
      }
      return {
        status: true,
        total_packs: chunks.length,
        total_stickers: normalized.length,
        results
      };
    } catch (err) {
      console.error("[stickerPack Error]:", err?.message || err);
      throw err;
    }
  }
}
const packService = new PackService();
const sha256 = packService.sha256;
const toB64Url = packService.toB64Url;
const isWebP = packService.isWebP;
const isAnimatedWebP = packService.isAnimatedWebP;
const stickerPack = packService.stickerPack;

export default {
  stickerPack,
  isWebP,
  isAnimatedWebP
};

export { isWebP, isAnimatedWebP, stickerPack };

export { packService };
