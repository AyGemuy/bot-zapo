// Stiker AI/avatar anti colong: atribut ditulis ke EXIF webp, lalu dikirim sebagai proto stickerMessage
// dengan limitSharingV2 (pembatasan bagikan). .sprem menambah atribut premium di metadata.
import { exifFromJson } from "@/media/exif.js";
import { buildMsg, prepMedia } from "@/client/wa/index.js";
import { parseFlags } from "@/helper/utils/util.js";

const RE_WEBP = b => b?.length > 12 && b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP";
const PREMIUM = ["sprem", "stickerprem", "spremium"];

export default {
  name: "sprem",
  aliases: ["stickerprem", "spremium", "setattr", "stattr", "anticolong", "stickerai"],
  description: "Kirim ulang stiker (webp) dengan label AI/avatar + anti colong; .sprem menambah atribut premium",
  category: "Sticker",
  example: "reply stiker webp + .anticolong  |  .sprem --pack OMAK --pub HAI",
  async execute({ ctx, sock, msg, app }) {
    const cmd = String(ctx.command || ctx.cmd || "stattr").toLowerCase();
    const premium = PREMIUM.includes(cmd);
    if (premium && !ctx.isPremium) return ctx.fail("Fitur ini khusus pengguna premium.");
    const q = ctx.quoted?.original?.()?.stickerMessage ?? ctx.quoted?.message?.stickerMessage;
    if (!q || q.isLottie || (q.mimetype && q.mimetype !== "image/webp"))
      return ctx.fail("Reply stiker webp biasa (bukan lottie).");
    const buf = await ctx.quoted.download();
    if (!RE_WEBP(buf)) return ctx.fail("File bukan webp valid.");
    const { flags, rest } = parseFlags(ctx.query ?? "", { raw: true });
    const text = v => (typeof v === "string" ? v : undefined);
    const pack = text(flags.pack) || rest || app.config?.name || "AI Pack";
    const json = {
      "sticker-pack-id": "2be7e369-b5ce-4706-a3d4-f78805a20328",
      "sticker-pack-name": pack,
      "sticker-pack-publisher": text(flags.pub) ?? (premium ? "HAI" : ""),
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
    const chat = ctx.chat || msg.key.remoteJid;
    const media = await prepMedia({ sticker: exifFromJson(buf, json) }, { client: sock.client });
    const content = {
      messageContextInfo: {
        limitSharingV2: {
          sharingLimited: true,
          trigger: 1, // CHAT_SETTING
          limitSharingSettingTimestamp: Date.now(),
          initiatedByMe: true
        }
      },
      stickerMessage: {
        ...media.stickerMessage,
        isAnimated: !!q.isAnimated,
        isAvatar: true,
        isAiSticker: true,
        isLottie: false
      }
    };
    const full = buildMsg(chat, content, { quoted: msg, userJid: sock.user?.id });
    await sock.relayMessage(chat, full.message, { messageId: full.key.id });
  }
};
