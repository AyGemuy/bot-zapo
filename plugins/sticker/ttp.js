// Teks → stiker. ttp = statis, attp = animasi warna berganti (ffmpeg, tanpa API).
import { app } from "../../src/core/state.js";
import { simpleQuoted } from "../../src/media/quoted.js";
import { ttp, attp, parseColor } from "../../src/media/textsticker.js";

function parse(raw = "") {
  let color = null;
  let rest = raw.replace(/(?:^|\s)--(?:color|warna|c)[=\s]+(\S+)/i, (_, v) => {
    color = v;
    return " ";
  });
  const [text, pack, author] = rest.split("|").map(s => s.trim());
  return { text: text || "", pack, author, color };
}
export default {
  name: "ttp",
  aliases: ["attp"],
  description: "Teks jadi stiker: ttp (statis) & attp (animasi warna berganti)",
  category: "Sticker",
  limit: true,
  example: "ttp halo dunia --warna merah  |  attp halo dunia",
  async execute(sock, ctx, msg) {
    const p = ctx.prefix || ".";
    const cmd = (ctx.command || "").toLowerCase();
    const animated = cmd === "attp";
    const raw = (ctx.query || ctx.args?.join(" ") || ctx.quoted?.text || "").trim();
    const { text, pack, author, color } = parse(raw);
    if (!text) {
      return ctx.reply(
        `–  *T T P  /  A T T P*\n\n┌  ◦  *Statis* : ${p}ttp <teks> [--warna merah|#ff0000]\n│  ◦  *Animasi* : ${p}attp <teks>\n└  ◦  *Watermark* : ${p}ttp <teks> | <pack> | <author>`
      );
    }
    if (text.length > 200) return ctx.reply("❌ Teks terlalu panjang (maks 200 karakter).");
    if (color && !parseColor(color))
      return ctx.reply("❌ Warna tidak dikenal. Pakai nama (merah, biru, …) atau hex (#ff0000).");
    try {
      await ctx.react("⏳");
      const meta = {
        packname: pack || app.config?.name || "Wudysoft Bot",
        author: author || app.config?.author?.name || "Text Sticker"
      };
      const sticker = animated ? await attp(text, { meta }) : await ttp(text, { color: color || "#ffffff", meta });
      await sock.sendMessage(ctx.id, { sticker }, { quoted: simpleQuoted(ctx) || msg });
      await ctx.react("✅");
    } catch (e) {
      console.error("[ttp]", e?.message || e);
      await ctx.react("❌");
      ctx.reply(`❌ Gagal membuat stiker teks: ${e?.message || e}`);
    }
  }
};
