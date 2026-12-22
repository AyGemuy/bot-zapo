// Peraturan grup tersimpan di database: .rules · .setrules <teks> · .delrules
import { saveDB } from "@/helper/utils/util.js";

export default {
  name: "rules",
  aliases: ["aturan", "peraturan", "setrules", "setaturan", "delrules", "hapusaturan"],
  description: "Lihat/atur peraturan grup: .rules · .setrules <teks> (admin) · .delrules",
  example: ".setrules 1. Sopan 2. Dilarang spam",
  category: "Group",
  group: true,
  async execute({ ctx, query, isOwner }) {
    const g = (app.db.group[ctx.id] ||= {});
    const cmd = String(ctx.cmd ?? "rules").toLowerCase();
    const edit = /^(setrules|setaturan|delrules|hapusaturan)$/.test(cmd);
    if (edit) {
      if (!ctx.isAdmin && !isOwner) return ctx.fail("Hanya admin yang bisa mengubah peraturan.");
      if (/^(del|hapus)/.test(cmd)) {
        g.rules = "";
        saveDB();
        return ctx.ok("Peraturan dihapus.");
      }
      const t = (query || ctx.quoted?.text || "").trim();
      if (!t) return ctx.usage(".setrules <teks peraturan> (boleh balas pesan)");
      g.rules = t.slice(0, 2000);
      g.rulesBy = ctx.sender;
      g.rulesAt = Date.now();
      saveDB();
      return ctx.ok("Peraturan disimpan. Anggota bisa melihat dengan .rules");
    }
    if (!g.rules) return ctx.reply("Belum ada peraturan. Admin: .setrules <teks>");
    return ctx.send.card({
      title: "Peraturan Grup",
      text: g.rules,
      footer: g.rulesAt ? `Diperbarui ${new Date(g.rulesAt).toLocaleDateString("id-ID")}` : undefined
    });
  }
};
