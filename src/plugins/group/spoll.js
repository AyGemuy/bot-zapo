// Silent poll anonim: pemilih disimpan sebagai hash (tidak ada yang tahu siapa pilih apa). .spoll <tanya> | a | b · .vote <no> · .spollend
import crypto from "node:crypto";
import { saveDB } from "@/helper/utils/util.js";

const SALT = crypto.randomBytes(8).toString("hex"); // salt per proses; hash tidak bisa dibalik
const hid = (id, jid) => crypto.createHash("sha256").update(`${SALT}${id}${jid}`).digest("hex").slice(0, 16);
const render = p => {
  const total = Object.values(p.v).length;
  return `🗳️ *${p.q}* _(anonim)_\n\n` + p.o.map((o, i) => {
    const n = Object.values(p.v).filter(x => x === i).length;
    const pct = total ? Math.round((n / total) * 100) : 0;
    return `${i + 1}. ${o}\n   ${"█".repeat(Math.round(pct / 10))}${"░".repeat(10 - Math.round(pct / 10))} ${n} (${pct}%)`;
  }).join("\n") + `\n\n${total} suara`;
};

export default {
  name: "spoll",
  aliases: ["vote", "spollend", "silentpoll"],
  description: "Polling anonim: .spoll Tanya | opsi1 | opsi2 · .vote <no> · .spollend",
  example: ".spoll Makan apa? | Bakso | Nasi goreng",
  category: "Group",
  group: true,
  async execute({ ctx, query, isOwner, msg }) {
    const g = (app.db.group[ctx.id] ||= {});
    const cmd = String(ctx.cmd).toLowerCase();
    if (cmd === "vote") {
      const p = g.spoll;
      if (!p || p.closed) return ctx.fail("Tidak ada polling aktif.");
      const n = ctx.num(0, { min: 1, max: p.o.length, int: true });
      if (!n) return ctx.usage(`.vote <1-${p.o.length}>`);
      if (ctx.isBotAdmin) await ctx.delete().catch(() => {}); // sembunyikan pilihan
      p.v[hid(p.id, ctx.sender)] = n - 1;
      saveDB();
      return ctx.reply("✔ Suaramu tercatat secara anonim.");
    }
    if (cmd === "spollend") {
      const p = g.spoll;
      if (!p || p.closed) return ctx.fail("Tidak ada polling aktif.");
      if (!ctx.isAdmin && !isOwner && p.by !== ctx.sender) return ctx.fail("Hanya pembuat/admin.");
      p.closed = true;
      saveDB();
      return ctx.reply("*Hasil akhir*\n\n" + render(p));
    }
    if (!query) return g.spoll && !g.spoll.closed ? ctx.reply(render(g.spoll) + "\n\n.vote <no>") : ctx.usage(".spoll Pertanyaan | opsi1 | opsi2 [| opsi3…]");
    const parts = query.split("|").map(s => s.trim()).filter(Boolean);
    if (parts.length < 3 || parts.length > 11) return ctx.usage(".spoll Pertanyaan | opsi1 | opsi2 (2–10 opsi)");
    g.spoll = { id: Date.now().toString(36), q: parts[0].slice(0, 200), o: parts.slice(1).map(s => s.slice(0, 80)), v: {}, by: ctx.sender, closed: false };
    saveDB();
    return ctx.reply(render(g.spoll) + "\n\nBalas dengan *.vote <nomor>*. Pesan vote dihapus bila bot admin, suara tidak bisa dilacak.");
  }
};
