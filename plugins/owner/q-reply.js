import { decodeJid } from "../../src/client/serialize.js";

/** Telusuri rantai kutipan: level 1 = kutipan dari pesan yang kamu reply, level 2 = kutipan di dalamnya, dst. */
export function quoteChain(start, max = 6) {
  const out = [];
  for (let n = start?.quoted; n && out.length < max; n = n.quoted) out.push(n);
  return out;
}

export default {
  name: "q",
  aliases: ["quoted", "getquoted", "r", "rquoted"],
  description:
    "Ambil & forward pesan yang dikutip (nested). .q = level 1, .q 2 = level 2, .q all = semua level",
  category: "Tools",
  example: "Balas pesan lalu ketik .q  |  .q 2  |  .q all",
  async execute(sock, ctx, msg) {
    if (!ctx.quoted) return ctx.reply("❌ Balas pesan yang mengandung kutipan (reply)!");
    try {
      await ctx.react?.("⏳");
      const chatId = decodeJid(ctx.chat || ctx.id);
      const arg = String(ctx.args?.[0] || "").toLowerCase();
      const chain = quoteChain(ctx.quoted);
      if (!chain.length) {
        await ctx.react?.("❌");
        return ctx.reply(
          "❌ Pesan yang Anda balas tidak memiliki kutipan (nested reply) di dalamnya!"
        );
      }
      const targets =
        arg === "all" || arg === "semua" ? chain : [chain[Math.max(1, parseInt(arg, 10) || 1) - 1]];
      if (!targets[0]) {
        await ctx.react?.("❌");
        return ctx.reply(`❌ Rantai kutipan hanya sampai level ${chain.length}.`);
      }
      for (const t of targets) await t.copyNForward(chatId, true, {}, msg);
      await ctx.react?.("✅");
    } catch (e) {
      console.error("[Q COMMAND ERROR]:", e);
      await ctx.react?.("❌");
      ctx.reply(`❌ Gagal mengambil kutipan pesan: ${e.message || e}`);
    }
  }
};
