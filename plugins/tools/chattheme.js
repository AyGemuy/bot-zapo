// Ganti TEMA/WALLPAPER OBROLAN WhatsApp (bukan tema bot).
import { COLORS, setChatTheme } from "@/client/chat-theme.js";

export default {
  name: "chattheme",
  aliases: ["wallpaper", "temachat", "chatbg", "walpaper"],
  description: "Ganti tema/wallpaper obrolan WhatsApp di chat ini (warna, default, gambar, hapus)",
  category: "Tools",
  example:
    ".chattheme hijau\n.chattheme #FFAA00 #442200\n.chattheme default\n.chattheme (reply gambar)\n.chattheme reset",
  async execute({ ctx, sock }) {
    const P = ctx.prefix || ".";
    const args = ctx.args ?? [];
    const sub = String(args[0] ?? "").toLowerCase();
    const jid = ctx.chat || ctx.id;
    const holder = ctx.isMedia ? ctx : ctx.quoted?.isMedia ? ctx.quoted : null;
    const isImg = holder && /image/i.test(holder.mimetype || holder.mediaType || "");

    if (!sub && !isImg) {
      return ctx.usage(
        `${P}chattheme <warna>   → ${Object.keys(COLORS).join(", ")}\n${P}chattheme #RRGGBB [#gelap]\n${P}chattheme default [polos]\n${P}chattheme stock <id>\nReply/kirim gambar + ${P}chattheme [redup 0-100]\n${P}chattheme reset`
      );
    }
    let opts;
    if (isImg && !COLORS[sub] && sub !== "default" && sub !== "reset") {
      const buf = await holder.download?.();
      if (!Buffer.isBuffer(buf)) return ctx.fail("Gagal mengunduh gambar.");
      const dim = Number(args.find(a => /^\d+$/.test(a)) ?? 0);
      opts = { mode: "image", image: buf, dim: Math.min(100, dim) / 100 };
    } else if (/^(reset|hapus|clear)$/.test(sub)) opts = { mode: "clear" };
    else if (sub === "default") opts = { mode: "default", doodle: args[1] !== "polos" };
    else if (sub === "stock") {
      if (!args[1]) return ctx.usage(`${P}chattheme stock <stockImageId>`);
      opts = { mode: "stock", stockImageId: args[1], dim: Number(args[2] ?? 0) / 100 };
    } else opts = { mode: "solid", color: sub, colorDark: args[1] };

    try {
      await ctx.react?.("⏳");
      await setChatTheme(sock, jid, opts);
      await ctx.react?.("✅");
    } catch (e) {
      await ctx.react?.("❌");
      return ctx.fail(`Gagal mengganti tema obrolan: ${e?.message || e}`);
    }
  }
};
