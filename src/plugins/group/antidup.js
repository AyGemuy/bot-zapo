// Media fingerprint: tandai media yang sama persis dikirim ulang di grup (hash fileSha256). .antidup on|off|hapus
import { fingerprint, track } from "@/services/mediacache.js";
import { saveDB } from "@/helper/utils/util.js";

export default {
  name: "antidup",
  aliases: ["antiduplikat"],
  description: "Deteksi media duplikat: .antidup on|off|hapus (hapus = bot admin menghapus duplikat)",
  example: ".antidup on",
  category: "Group",
  group: true,
  admin: true,
  async execute({ ctx }) {
    const g = (app.db.group[ctx.id] ||= {});
    const a = String(ctx.arg(0)).toLowerCase();
    if (!/^(on|off|hapus)$/.test(a)) return ctx.reply(`Antidup: *${g.antidup || "off"}*\nUbah: .antidup on|off|hapus`);
    g.antidup = a === "off" ? false : a;
    saveDB();
    return ctx.ok(`Antidup ${a}.`);
  },
  async before({ ctx, msg, isOwner }) {
    if (!ctx.isGroup || ctx.fromMe) return false;
    const mode = app.db?.group?.[ctx.id]?.antidup;
    if (!mode) return false;
    const fp = fingerprint(msg?.message);
    if (!fp || (fp.kind === "sticker" && false)) return false;
    const prev = track(ctx.id, ctx.sender, fp);
    if (!prev) return false;
    if (isOwner || ctx.isAdmin) return false;
    if (mode === "hapus" && ctx.isBotAdmin) {
      await ctx.delete().catch(() => {});
      return true;
    }
    if (prev.count === 2) await ctx.reply(`♻️ Media ini sudah pernah dikirim (oleh @${prev.sender.split("@")[0]}).`, { mentions: [prev.sender] }).catch(() => {});
    return false;
  }
};
