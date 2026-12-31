// Catatan pribadi per pengguna: .note <teks> · .note list · .note del <no> · .note clear
import { saveDB } from "@/helper/utils/util.js";
import { richReport } from "@/ui/rich-info.js";

export default {
  name: "note",
  aliases: ["catatan", "notes", "memo"],
  description: "Catatan pribadi: .note <teks> | list | del <no> | clear | find <kata>",
  example: ".note beli beras",
  category: "Main",
  async execute({ ctx, query }) {
    const u = db.user ? db.user(ctx.sender) : ((app.db.user ||= {})[ctx.sender] ||= {});
    const notes = (u.notes ||= []);
    const [sub, ...rest] = query.trim().split(/\s+/);
    const s = (sub || "list").toLowerCase();
    const fmt = (n, i) => `${i + 1}. ${n.t}\n   _${new Date(n.at).toLocaleDateString("id-ID")}_`;
    if (s === "list" || !query.trim()) {
      if (!notes.length) return ctx.reply("Belum ada catatan. Tambah: .note <teks>");
      const rows = [["#", "Catatan", "Tanggal"], ...notes.map((n, i) => [String(i + 1), n.t.slice(0, 120), new Date(n.at).toLocaleDateString("id-ID")])];
      const sent = await richReport(ctx, {
        title: `🗒️ Catatanmu (${notes.length})`,
        tables: [rows],
        tip: "Hapus: .note del <no> · Cari: .note find <kata>"
      });
      if (sent) return sent;
      return ctx.reply(`*Catatanmu (${notes.length})*\n\n${notes.map(fmt).join("\n")}`);
    }
    if (s === "clear") {
      u.notes = [];
      saveDB();
      return ctx.ok("Semua catatan dihapus.");
    }
    if (s === "del" || s === "hapus") {
      const i = Number(rest[0]) - 1;
      if (!notes[i]) return ctx.fail("Nomor catatan tidak ada. Lihat .note list");
      const [gone] = notes.splice(i, 1);
      saveDB();
      return ctx.ok(`Dihapus: ${gone.t.slice(0, 60)}`);
    }
    if (s === "find" || s === "cari") {
      const q = rest.join(" ").toLowerCase();
      const hit = notes.map((n, i) => [n, i]).filter(([n]) => n.t.toLowerCase().includes(q));
      if (!hit.length) return ctx.reply("Tidak ada yang cocok.");
      const rows = [["#", "Catatan", "Tanggal"], ...hit.map(([n, i]) => [String(i + 1), n.t.slice(0, 120), new Date(n.at).toLocaleDateString("id-ID")])];
      const sent = await richReport(ctx, { title: `🔎 Hasil cari "${q}"`, tables: [rows], tip: `${hit.length} catatan cocok` });
      if (sent) return sent;
      return ctx.reply(hit.map(([n, i]) => fmt(n, i)).join("\n"));
    }
    if (notes.length >= 50) return ctx.fail("Maksimal 50 catatan. Hapus dengan .note del <no>");
    const t = (query || "").trim().slice(0, 500);
    notes.push({ t, at: Date.now() });
    saveDB();
    return ctx.ok(`Catatan #${notes.length} disimpan.`);
  }
};
