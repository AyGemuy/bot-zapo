// Stiker dengan label AI / avatar / premium: atribut ditulis ke EXIF webp + flag isAiSticker/isAvatar di pesan.
import { exifFromJson } from "@/media/exif.js";

const RE_WEBP = b => b?.length > 12 && b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP";

export default {
  name: "sprem",
  aliases: ["stickerprem", "spremium", "setattr", "stattr", "anticolong", "stickerai"],
  description: "Kirim ulang stiker (webp) dengan label AI/avatar; .sprem menambah atribut premium",
  category: "Sticker",
  example: "reply stiker webp + .stattr  |  .sprem Nama Pack",
  async execute({ ctx, sock, msg, app }) {
    const cmd = String(ctx.command || ctx.cmd || "stattr").toLowerCase();
    const premium = ["sprem", "stickerprem", "spremium"].includes(cmd);
    if (premium && !ctx.isPremium) return ctx.fail("Fitur ini khusus pengguna premium.");
    const q = ctx.quoted?.original?.()?.stickerMessage ?? ctx.quoted?.message?.stickerMessage;
    if (!q || q.isLottie || (q.mimetype && q.mimetype !== "image/webp"))
      return ctx.fail("Reply stiker webp biasa (bukan lottie).");
    const buf = await ctx.quoted.download();
    if (!RE_WEBP(buf)) return ctx.fail("File bukan webp valid.");
    const pack = ctx.query?.trim() || app.config?.name || "AI Pack";
    const json = {
      "sticker-pack-id": "2be7e369-b5ce-4706-a3d4-f78805a20328",
      "sticker-pack-name": pack,
      "sticker-pack-publisher": premium ? app.config?.name || "" : "",
      "accessibility-text": pack,
      "android-app-store-link": "https://whatsapp.com",
      "ios-app-store-link": "https://whatsapp.com/ios",
      emojis: ["🦸", "😴", "😌"],
      "is-from-sticker-maker": 0,
      "is-avatar-sticker": 1,
      "avatar-sticker-template-id": "whatsapp",
      "is-ai-sticker": 1,
      "is-avatar-country-sticker": 1,
      "is-avatar-instant-sticker": 1,
      "sticker-maker-source-type": 4,
      "is-avatar-social-sticker": 1,
      "avatar-sticker-style": "whatsapp",
      "avatar-sticker-revision-id": "2026",
      "is-from-user-created-pack": 1,
      "origin-pack-id": "whatsapp",
      "is-text-sticker": 1,
      ...(premium ? { premium: 1 } : {})
    };
    await sock.sendMessage(
      ctx.chat,
      { sticker: exifFromJson(buf, json), isAiSticker: true, isAvatar: true },
      { quoted: msg, isAiSticker: true }
    );
  }
};
