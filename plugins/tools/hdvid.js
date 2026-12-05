import { app } from "../../src/core/state.js";
import { simpleQuoted } from "../../src/media/quoted.js";
import { enhanceHDVideo, normalizeVideo } from "../../src/media/video.js";
export default {
  name: "hdvid",
  aliases: ["hdvideo", "vidhd", "enhancevid", "jernihkanvideo", "vidasli", "videoasli"],
  description:
    "Tingkatkan kualitas & kejernihan video menjadi Ultra HD via filter AI Denoise & Enhancer.",
  category: "Tools",
  limit: true,
  example: "Kirim / reply video dengan .hdvid",
  async execute(sock, ctx, msg) {
    const prefix = ctx.prefix || ".";
    const botName = app.config?.name || "WudysoftBot";
    const footer = app.config.footer || app.config?.footer || `_${botName}_`;
    const quotedMsg = typeof simpleQuoted === "function" ? simpleQuoted(ctx) || msg : msg;
    const targetJid = ctx.chat || ctx.id;
    try {
      const mediaType = ctx.mediaType || ctx.quoted?.mediaType || "";
      const mimetype = (ctx.mimetype || ctx.quoted?.mimetype || "").toLowerCase();
      const isMedia = ctx.isMedia || ctx.quoted?.isMedia;
      const isVideo =
        mediaType === "video" ||
        mimetype.startsWith("video/") ||
        mimetype.includes("mp4") ||
        mimetype.includes("mkv");
      if (!isMedia || !isVideo) {
        const helpText =
          `– *H D  V I D*\n\n` +
          `┌ ◦ *Usage* : ${prefix}hdvid  ·  ${prefix}hdvid asli\n` +
          `│ ◦ *Quoted* : Kirim atau balas video dengan ${prefix}hdvid\n` +
          `│ ◦ *asli* : Video normal/asli — tanpa filter, kualitas & warna tetap (H.264+AAC disalin tanpa re-encode)\n` +
          `└ ◦ *Function* : Menjernihkan resolusi video menggunakan filter AI Denoise & Enhancer\n\n` +
          `${footer}`;
        return ctx.reply(helpText);
      }
      await ctx.react("⏳");
      await ctx.reply(
        `– *P R O C E S S*\n\n` +
          `┌ ◦ *Status* : Memproses peningkatan resolusi video\n` +
          `└ ◦ *Info* : Membutuhkan waktu beberapa saat tergantung durasi video.\n\n` +
          `${footer}`
      );
      const rawBuffer = await ctx.download();
      if (!rawBuffer || !Buffer.isBuffer(rawBuffer)) {
        await ctx.react("❌");
        return ctx.reply(
          `– *E R R O R*\n\n` +
            `┌ ◦ *Status* : Gagal mengunduh video\n` +
            `└ ◦ *Info* : File media tidak dapat diproses dari pesan WhatsApp.\n\n` +
            `${footer}`
        );
      }
      const asli =
        ["vidasli", "videoasli"].includes((ctx.command || "").toLowerCase()) ||
        (ctx.args || []).some(a => /^(asli|normal|original|ori)$/i.test(a));
      const hdBuffer = asli ? await normalizeVideo(rawBuffer) : await enhanceHDVideo(rawBuffer);
      const caption = asli
        ? `– *V I D E O  A S L I*\n\n` +
          `┌ ◦ *Mode* : Normal / asli (tanpa filter)\n` +
          `│ ◦ *Kualitas* : Resolusi, warna & frame-rate tetap\n` +
          `└ ◦ *Codec* : H.264 + AAC (+faststart)\n\n` +
          `${footer}`
        : `– *H D  V I D*\n\n` +
          `┌ ◦ *Filter* : hqdn3d + nlmeans + deband + unsharp\n` +
          `│ ◦ *Codec* : libx264 (CRF 18 / Ultra HD)\n` +
          `└ ◦ *Color* : Enhanced Contrast & Saturation\n\n` +
          `${footer}`;
      await sock.sendMessage(
        targetJid,
        {
          video: hdBuffer,
          mimetype: "video/mp4",
          caption: caption
        },
        {
          quoted: quotedMsg
        }
      );
      await ctx.react("✅");
    } catch (error) {
      console.error("[HDVID Error]:", error);
      await ctx.react("❌");
      ctx.reply(
        `– *E R R O R*\n\n` +
          `┌ ◦ *Info* : ${error?.message || error}\n` +
          `└ ◦ *Command* : ${ctx.command || "hdvid"}\n\n` +
          `${footer}`
      );
    }
  }
};
