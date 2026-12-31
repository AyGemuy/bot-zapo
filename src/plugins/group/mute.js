import { saveDB } from "@/helper/utils/util.js";

// Mute chat: bot diam di chat ini (semua orang) sampai di-unmute. Hanya mute/unmute & ban/unban yang tetap dilayani.
export default {
  name: "mute",
  aliases: ["unmute", "mutegc", "unmutegc"],
  description: "Bungkam bot di chat ini (mute) atau aktifkan lagi (unmute)",
  category: "Group",
  example: ".mute | .unmute | .mute status",
  select: true,
  async execute({ ctx, app }) {
    const chatId = ctx.chat || ctx.id;
    const cmd = String(ctx.cmd || "").toLowerCase();
    if (ctx.isGroup && !ctx.isAdmin && !ctx.isOwner && !ctx.isROwner) return ctx.msg("admin");
    if (!ctx.isGroup && !ctx.isOwner && !ctx.isROwner) return ctx.msg("owner");
    app.db.group ||= {};
    const row = (app.db.group[chatId] ||= {});
    const arg = String(ctx.args?.[0] ?? "").toLowerCase();
    if (!arg && !cmd.startsWith("unmute") && !cmd.startsWith("mutegc")) {
      const P = ctx.prefix || ".";
      const state = row.mute ? "AKTIF (bot diam)" : "mati";
      return ctx.pickList("Mute chat", [], {
        body: `*Mute chat*\n\nStatus sekarang: *${state}*\nPilih tindakan di tombol.`,
        button: "Pilih",
        section: "Tindakan",
        rows: [
          { title: "Mute", description: "Bot diam di chat ini", id: `${P}mute on` },
          { title: "Unmute", description: "Bot merespon lagi", id: `${P}unmute` },
          { title: "Status", description: "Lihat status mute & banchat", id: `${P}mute status` }
        ]
      });
    }
    if (arg === "status" || arg === "cek") {
      return ctx.info(
        `Mute: *${row.mute ? "AKTIF (bot diam)" : "mati"}*\nBanchat: *${row.bans ? "AKTIF" : "mati"}*`
      );
    }
    const on = cmd.startsWith("unmute") ? false : /^(off|0|unmute)$/.test(arg) ? false : true;
    if (row.mute === on)
      return ctx.info(`Chat ini sudah dalam keadaan ${on ? "mute" : "tidak mute"}.`);
    row.mute = on;
    saveDB();
    return ctx.ok(
      on
        ? "Bot di-mute di chat ini. Bot tidak akan merespon perintah apa pun di sini sampai *.unmute*."
        : "Mute dimatikan. Bot merespon perintah lagi di chat ini."
    );
  }
};
