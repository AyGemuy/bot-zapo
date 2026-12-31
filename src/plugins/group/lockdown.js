// Mode darurat: kunci grup (hanya admin bisa kirim), aktifkan antilink + antitoxic; .lockdown off mengembalikan setelan awal.
import { saveDB } from "@/helper/utils/util.js";

export default {
  name: "lockdown",
  aliases: ["darurat", "kunci-darurat"],
  description: "Mode darurat grup (raid/spam): .lockdown on|off|status",
  example: ".lockdown on",
  select: true,
  category: "Group",
  group: true,
  admin: true,
  botAdmin: true,
  async execute({ ctx, sock }) {
    const g = (app.db.group[ctx.id] ||= {});
    const a = String(ctx.arg(0, "")).toLowerCase();
    if (!a) {
      const P = ctx.prefix || ".";
      return ctx.pickList("Mode darurat", [], {
        body: `*Lockdown grup*\n\nStatus: *${g.lockdown ? "AKTIF" : "mati"}*\nPilih tindakan.`,
        button: "Pilih",
        section: "Tindakan",
        rows: [
          { title: "Aktifkan", description: "Kunci grup + antilink + antitoxic", id: `${P}lockdown on` },
          { title: "Matikan", description: "Kembalikan setelan sebelumnya", id: `${P}lockdown off` },
          { title: "Status", description: "Lihat status lockdown", id: `${P}lockdown status` }
        ]
      });
    }
    if (a === "status") return ctx.reply(`Lockdown: *${g.lockdown ? "AKTIF" : "mati"}*${g.lockdown ? `\nSejak ${new Date(g.lockdown.at).toLocaleString("id-ID")}` : ""}`);
    if (a === "on") {
      if (g.lockdown) return ctx.reply("Lockdown sudah aktif.");
      g.lockdown = { at: Date.now(), by: ctx.sender, prev: { antilink: !!g.antilink, antitoxic: !!g.antitoxic } };
      g.antilink = true;
      g.antitoxic = true;
      await sock.groupSettingUpdate(ctx.id, "announcement").catch(() => {});
      saveDB();
      return ctx.reply("🔒 *LOCKDOWN AKTIF*\nGrup ditutup (hanya admin), antilink & antitoxic dinyalakan.\nMatikan: .lockdown off");
    }
    if (a === "off") {
      if (!g.lockdown) return ctx.reply("Lockdown tidak aktif.");
      const { prev } = g.lockdown;
      g.antilink = prev.antilink;
      g.antitoxic = prev.antitoxic;
      g.lockdown = null;
      await sock.groupSettingUpdate(ctx.id, "not_announcement").catch(() => {});
      saveDB();
      return ctx.reply("🔓 Lockdown dimatikan. Grup dibuka dan setelan proteksi dikembalikan seperti semula.");
    }
    return ctx.usage(".lockdown on|off|status");
  }
};
