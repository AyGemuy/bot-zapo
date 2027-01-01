import { sendSystem } from "@/ui/system-msg.js";
// Ganti TEMA/WALLPAPER OBROLAN WhatsApp (bukan tema bot).
import { ANIMATED, COLORS, setChatTheme } from "@/client/chat-theme.js";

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

    // di grup, mengubah tema memengaruhi semua anggota → khusus admin / owner
    if (ctx.isGroup && !ctx.isAdmin && !ctx.isOwner) return sendSystem(ctx, "admin");
    if (!sub && !isImg) {
      const row = (title, id) => ({ title, id: `${P}chattheme ${id}` });
      return ctx.send.cta(
        `*Tema chat*\n\nPilih dari daftar, atau balas gambar dengan ${P}chattheme untuk wallpaper sendiri.\nWarna bebas: ${P}chattheme #RRGGBB`,
        "",
        [
          {
            name: "single_select",
            params: {
              title: "Pilih tema",
              sections: [
                { title: "Animasi", rows: ANIMATED.map(a => row(a, `animated ${a}`)) },
                { title: "Warna polos", rows: Object.keys(COLORS).map(c => row(c, c)) },
                { title: "Lainnya", rows: [row("Bawaan WhatsApp", "default"), row("Foto: Joshua Tree", "stock wallpaper_joshua_tree_moon_001"), row("Hapus tema", "reset")] }
              ]
            }
          }
        ]
      );
    }
    let opts;
    if (isImg && !COLORS[sub] && sub !== "default" && sub !== "reset") {
      const buf = await holder.download?.();
      if (!Buffer.isBuffer(buf)) return ctx.fail("Gagal mengunduh gambar.");
      const dim = Number(args.find(a => /^\d+$/.test(a)) ?? 0);
      opts = { mode: "image", image: buf, dim: Math.min(100, dim) / 100 };
    } else if (sub === "animated") opts = { mode: "animated", animatedId: args[1] };
    else if (/^(reset|hapus|clear)$/.test(sub)) opts = { mode: "clear" };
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
