import sPR from "../../core/spr.js";
import { decodeJid } from "../../core/serialize.js";
export default {
  name: "spr",
  aliases: ["privaterelay", "secretmsg", "pesanrahasia", "stealth"],
  description: "Kirim pesan privat (1:1) ke target tertentu, lalu kirim notice tanpa isi ke grup.",
  category: "Group",
  example: [
    "Tag target: .spr @tag Halo, cuma kamu yang dapat pesan ini",
    "Reply pesan target: .spr Pesan rahasia untukmu",
    "Sembunyikan dari target (kirim ke semua anggota lain): .spr --exclude @tag Pesan untuk semua orang selain target"
  ].join("\n"),
  execute: async (sock, ctx, msg) => {
    try {
      if (!ctx.isGroup) {
        return ctx.reply("❌ Fitur Private Relay (sPR) hanya dapat digunakan di dalam grup!");
      }
      await ctx.react("⏳");
      const rawText = ctx.text || ctx.args?.join(" ") || "";
      const isExclude = rawText.includes("--exclude");
      const cleanText = rawText
        .replace(/--exclude/gi, "")
        .replace(/@\d+/g, "")
        .trim();
      let targets = [];
      if (ctx.mentionedJid && ctx.mentionedJid.length > 0) {
        targets.push(...ctx.mentionedJid);
      }
      if (ctx.quoted?.sender) {
        targets.push(ctx.quoted.sender);
      }
      targets = [...new Set(targets.map(jid => decodeJid(jid)).filter(Boolean))];
      if (targets.length === 0) {
        await ctx.react("❓");
        return ctx.reply(
          "❌ Harap mention (@target) atau reply chat seseorang yang ingin dijadikan target relay!"
        );
      }
      let content = null;
      if (cleanText) {
        content = { extendedTextMessage: { text: cleanText } };
      } else if (ctx.quoted) {
        let m =
          ctx.quoted.fakeObj?.message ||
          ctx.quoted.message ||
          ctx.quoted.rawMessage?.message ||
          ctx.quoted;
        if (m?.viewOnceMessage?.message) m = m.viewOnceMessage.message;
        if (m?.viewOnceMessageV2?.message) m = m.viewOnceMessageV2.message;
        content = m;
      } else {
        await ctx.react("❌");
        return ctx.reply(
          "❌ Masukkan teks pesan atau reply sebuah pesan yang ingin dikirim secara private!"
        );
      }
      const targetJid = decodeJid(ctx.chat || ctx.id);
      const result = await sPR(sock, targetJid, content, {
        mode: isExclude ? "exclude" : "include",
        target: targets
      });
      const gagal = result.sent.filter(s => s.error);
      await ctx.react(gagal.length && gagal.length === result.sent.length ? "❌" : "✅");
      if (gagal.length) {
        ctx.reply(
          `⚠️ Relay terkirim ke ${result.sent.length - gagal.length}/${result.sent.length} tujuan. Gagal: ${gagal.map(g => g.jid.split("@")[0]).join(", ")}`
        );
      }
    } catch (error) {
      console.error("[sPR Error]:", error);
      await ctx.react("❌");
      ctx.reply(`❌ Gagal mengirim Private Relay: ${error?.message || error}`);
    }
  }
};
