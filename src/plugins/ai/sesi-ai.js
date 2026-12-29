// Lihat / hapus sesi percakapan AI milik sendiri di chat ini.
import { clearSessions, listSessions } from "@/api/ai-session.js";

export default {
  name: "sesiai",
  aliases: ["aisesi", "resetai"],
  description: "Lihat atau hapus sesi obrolan AI",
  category: "AI",
  example: ".sesiai  |  .sesiai --hapus",
  async execute({ ctx }) {
    const chat = ctx.id ?? ctx.chat;
    const P = ctx.prefix || ".";
    if (/--(hapus|reset)\b/i.test(ctx.query ?? "") || ctx.cmd === "resetai") {
      const n = clearSessions(chat, ctx.sender);
      return ctx.reply(n ? `${n} sesi AI dihapus.` : "Tidak ada sesi AI yang aktif.");
    }
    const list = listSessions(chat, ctx.sender);
    if (!list.length) return ctx.reply("Belum ada sesi AI. Mulai dengan perintah AI, mis. " + `${P}noowai halo`);
    return ctx.reply(
      `*Sesi AI aktif* (berlaku 24 jam)\n\n${list.map(s => `◦ ${P}${s.spec.name} · ${s.history.length / 2} tanya-jawab`).join("\n")}\n\nHapus: ${P}sesiai --hapus`
    );
  }
};
