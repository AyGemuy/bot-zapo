import { decodeJid } from "@/client/serialize.js";
import * as Wa from "@/client/wa/index.js";
import { supportsViewOnce, wrap } from "@/client/viewonce.js";
const { proto, buildMsg } = Wa;
export default {
  name: "toviewonce",
  aliases: ["tovo", "setvo", "makevo", "viewonce"],
  description: "Ubah foto / video / video note / audio menjadi pesan sekali lihat (View Once).",
  category: "Tools",
  example: "Reply foto/video/audio dengan .tovo",
  needs: "quoted",
  async execute({ sock, ctx, msg }) {
    try {
      let targetJid = ctx.chat || ctx.id;
      if (!ctx.isGroup && targetJid?.endsWith("@lid")) {
        targetJid = ctx.sender?.endsWith("@s.whatsapp.net") ? ctx.sender : targetJid;
      }
      targetJid = decodeJid(targetJid);
      const q = ctx.quoted;
      const inner = q?.fakeObj?.message || q?.message || q?.rawMessage?.message || q?.rawMessage;
      if (!inner || !supportsViewOnce(inner))
        return ctx.fail(
          "Reply foto, video, video note, atau audio yang ingin dijadikan View Once."
        );
      await ctx.react("⏳");
      // flag viewOnce diset pada node media (sama seperti wrapAsViewOnce zapo); media lama dipakai ulang tanpa unggah ulang
      const { message } = wrap(inner);
      const gen = await buildMsg(targetJid, proto.Message.fromObject(message), { quoted: msg });
      await sock.relayMessage(targetJid, gen.message, { messageId: gen.key.id });
      await ctx.react("✅");
    } catch (error) {
      console.error("[toViewOnce Error]:", error);
      await ctx.react("❌");
      ctx.fail(`Gagal mengubah ke View Once: ${error?.message || error}`);
    }
  }
};
