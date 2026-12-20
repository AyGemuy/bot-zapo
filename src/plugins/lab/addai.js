// Tambahkan Meta AI (bot) ke grup. JID bot memakai konstanta bawaan zapo.
import { WA_BOT_KNOWN_JIDS } from "zapo-js/protocol";

export default {
  name: "addai",
  aliases: ["addmetaai"],
  description: "Tambahkan Meta AI ke grup ini",
  category: "Group",
  group: true,
  admin: true,
  botAdmin: true,
  async execute({ ctx, sock }) {
    try {
      await sock.groupParticipantsUpdate(ctx.chat, [WA_BOT_KNOWN_JIDS.META_AI_FBID], "add");
      await ctx.ok("Meta AI ditambahkan ke grup ✅");
    } catch (e) {
      await ctx.fail(`Gagal menambah Meta AI: ${e?.message || e}`);
    }
  }
};
