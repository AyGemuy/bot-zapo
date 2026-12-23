// Quote archive: simpan kutipan lucu/penting grup. .qsave (balas pesan) · .quote [no] · .qlist · .qdel <no>
import { saveDB } from "@/helper/utils/util.js";

export default {
  name: "quote",
  aliases: ["qsave", "qlist", "qdel", "kutipan", "arsipkutip"],
  description: "Arsip kutipan: balas pesan + .qsave · .quote (acak) / .quote <no> · .qlist · .qdel <no>",
  example: ".qsave",
  category: "Group",
  group: true,
  async execute({ ctx, isOwner }) {
    const g = (app.db.group[ctx.id] ||= {});
    const q = (g.quotes ||= []);
    const cmd = String(ctx.cmd).toLowerCase();
    if (cmd === "qsave") {
      const t = ctx.quoted?.text?.trim();
      if (!t) return ctx.usage("Balas pesan teks lalu ketik .qsave");
      if (q.length >= 200) q.shift();
      q.push({ t: t.slice(0, 600), by: ctx.quoted.sender, saver: ctx.sender, at: Date.now() });
      saveDB();
      return ctx.ok(`Kutipan #${q.length} tersimpan.`);
    }
    if (cmd === "qlist") {
      if (!q.length) return ctx.reply("Arsip kosong. Balas pesan + .qsave");
      return ctx.reply("*Arsip kutipan*\n\n" + q.slice(-15).map((x, i, a) => `${q.length - a.length + i + 1}. “${x.t.slice(0, 60)}${x.t.length > 60 ? "…" : ""}” — @${String(x.by).split("@")[0]}`).join("\n"), { mentions: q.slice(-15).map(x => x.by) });
    }
    if (cmd === "qdel") {
      const n = +ctx.arg(0) - 1;
      if (!q[n]) return ctx.usage(".qdel <nomor>");
      if (!ctx.isAdmin && !isOwner && q[n].saver !== ctx.sender) return ctx.fail("Hanya admin atau yang menyimpan.");
      q.splice(n, 1);
      saveDB();
      return ctx.ok("Dihapus.");
    }
    if (!q.length) return ctx.reply("Arsip kosong. Balas pesan + .qsave");
    const n = +ctx.arg(0) ? Math.min(q.length, +ctx.arg(0)) - 1 : Math.floor(Math.random() * q.length);
    const x = q[n];
    return ctx.reply(`“${x.t}”\n\n— @${String(x.by).split("@")[0]} · #${n + 1}/${q.length}`, { mentions: [x.by] });
  }
};
