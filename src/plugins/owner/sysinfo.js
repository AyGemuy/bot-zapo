// Diagnostik layanan latar (owner): .sandbox · .diag · .sessionhealth [backup] · .msglog [n] · .services
import { report, reset } from "@/services/sandbox.js";
import { history } from "@/services/diag.js";
import { check, snapshot } from "@/services/health.js";
import * as msglog from "@/services/msglog.js";
import * as rl from "@/services/ratelimit.js";
import * as mc from "@/services/mediacache.js";
import * as rc from "@/services/receipts.js";

const ago = t => `${Math.round((Date.now() - t) / 6e4)} mnt lalu`;

export default {
  name: "services",
  aliases: ["sandbox", "diag", "sessionhealth", "msglog", "kesehatan"],
  description: "Diagnostik: .sandbox [reset] · .diag · .sessionhealth [backup] · .msglog [n] · .services",
  example: ".diag",
  category: "Owner",
  owner: true,
  async execute({ ctx }) {
    const cmd = String(ctx.cmd).toLowerCase();
    if (cmd === "sandbox") {
      if (ctx.arg(0) === "reset") return reset(), ctx.ok("Catatan crash direset.");
      const r = report();
      return ctx.respond(r.length ? { title: "🧯 Plugin bermasalah", fields: r.slice(0, 15).map(x => [x.file, `${x.total}x${x.off ? " (OFF sementara)" : ""} — ${x.last}`]), tip: ".sandbox reset untuk menghapus catatan" } : { title: "🧯 Sandbox", text: "Tidak ada plugin yang crash 👍" });
    }
    if (cmd === "diag") {
      const h = history().slice(-8).reverse();
      return ctx.respond(h.length ? { title: "🔌 Disconnect terakhir", fields: h.map(d => [`${ago(d.at)} — ${d.kind}${d.code ? ` (${d.code})` : ""}`, `${d.cause} ➜ ${d.fix}`]) } : { title: "🔌 Diagnosa", text: "Belum ada disconnect sejak bot jalan." });
    }
    if (cmd === "sessionhealth" || cmd === "kesehatan") {
      let note = "";
      if (ctx.arg(0) === "backup") note = `\n\nSnapshot: ${snapshot() ?? "gagal (zapo.sqlite tidak ada)"}`;
      const c = check();
      return ctx.reply(`*Kesehatan sesi*\nStatus: ${c.ok ? "✅ sehat" : "⚠️ perlu dicek"}\nBerkas: ${c.files} (${(c.bytes / 1024).toFixed(0)} KB)\nSQLite: ${c.sqlite === null ? "-" : c.sqlite ? "valid" : "RUSAK"}\nSnapshot: ${c.backups.length ? c.backups.join(", ") : "belum ada"}${c.notes.length ? "\n" + c.notes.map(n => `• ${n}`).join("\n") : ""}${note}\n\n_Isi kunci tidak pernah ditampilkan. Pemulihan dilakukan manual._`);
    }
    if (cmd === "msglog") {
      const t = msglog.tail({ lines: ctx.num(0, { min: 1, max: 40, int: true, def: 15 }) });
      return ctx.reply(t.lines.length ? `*Log pesan* (${t.total} baris, ${(t.bytes / 1048576).toFixed(2)} MB)\n\n` + t.lines.join("\n") : "Log pesan kosong.");
    }
    const u = mc.usage();
    return ctx.respond({ title: "⚙️ Layanan", fields: [["Rate-limit", `${rl.stats().tracked} JID dipantau (burst ${rl.stats().burst})`], ["Receipt", JSON.stringify(rc.stats())], ["Media cache", `${u.files} berkas, ${u.mb}/${u.maxMB} MB`], ["Sandbox", `${report().length} plugin pernah error`], ["Diag", `${history().length} catatan`]] });
  }
};
