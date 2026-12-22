// Perkakas database untuk owner: statistik, cari, ekspor, audit/perbaikan anomali, dan bersih-bersih akun tak aktif.
import { saveDB } from "@/helper/utils/util.js";
import { ensure as rpgEnsure } from "@/rpg/core.js";

const kb = n => (n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${(n / 1024).toFixed(1)} KB`);
const size = v => Buffer.byteLength(JSON.stringify(v) ?? "");
const lastActive = u => Math.max(0, ...Object.values(u?.lastChat ?? {}).map(Number).filter(Number.isFinite), Number(u?.registeredAt) || 0);
const cols = () => Object.entries(app.db ?? {}).filter(([, v]) => v && typeof v === "object" && !Array.isArray(v));

/** Temukan data janggal pada pemain (angka NaN/negatif, inventory rusak). */
function audit(fix = false) {
  const issues = [];
  for (const [jid, u] of Object.entries(app.db.user ?? {})) {
    const bad = [];
    for (const k of ["money", "exp", "level", "hp", "mana", "hpMax", "manaMax", "atk", "def", "limit"]) {
      if (u[k] !== undefined && (!Number.isFinite(Number(u[k])) || Number(u[k]) < 0)) bad.push(`${k}=${u[k]}`);
    }
    for (const [c, items] of Object.entries(u.inventory ?? {}))
      for (const [i, n] of Object.entries(items ?? {})) if (!Number.isFinite(n) || n < 0) bad.push(`${c}.${i}=${n}`);
    if (bad.length) {
      issues.push({ jid, bad });
      if (fix) {
        for (const k of ["money", "exp", "limit"]) if (!(Number(u[k]) >= 0)) u[k] = 0;
        for (const items of Object.values(u.inventory ?? {})) for (const i of Object.keys(items ?? {})) if (!(items[i] >= 0)) items[i] = 0;
        rpgEnsure(u);
      }
    }
  }
  return issues;
}

export default {
  name: "dbtools",
  aliases: ["dbstat", "dbfind", "dbexport", "dbaudit", "dbinactive", "dbtop"],
  description: "Alat database owner: .dbtools stat|find|export|audit|inactive|top",
  example: ".dbtools stat",
  category: "Owner",
  owner: true,
  async execute({ ctx, msg }) {
    const alias = String(ctx.cmd ?? "").toLowerCase();
    const sub = (alias.startsWith("db") && alias !== "dbtools" ? alias.slice(2) : String(ctx.arg(0, "stat")).toLowerCase());
    const rest = (alias.startsWith("db") && alias !== "dbtools" ? ctx.args : ctx.args.slice(1)) ?? [];
    const flag = f => rest.includes(`--${f}`);
    const plain = rest.filter(x => !x.startsWith("--"));

    if (sub === "stat" || sub === "stats") {
      const rows = cols()
        .map(([k, v]) => [k, Object.keys(v).length, size(v)])
        .sort((a, b) => b[2] - a[2])
        .map(([k, n, b]) => `• *${k}* : ${n.toLocaleString("id-ID")} entri · ${kb(b)}`);
      const u = Object.values(app.db.user ?? {});
      const now = Date.now();
      const act = d => u.filter(x => now - lastActive(x) < d * 864e5).length;
      return ctx.reply(`*Statistik Database*\n\n${rows.join("\n")}\n\n*Aktif pengguna*\n24 jam: ${act(1)} · 7 hari: ${act(7)} · 30 hari: ${act(30)}\nTotal: ${u.length}`);
    }
    if (sub === "find" || sub === "cari") {
      const [col = "user", ...q] = plain;
      const needle = q.join(" ").toLowerCase();
      const data = app.db[col];
      if (!data || !needle) return ctx.usage(".dbtools find <koleksi> <kata>  (mis. user budi)");
      const hit = Object.entries(data).filter(([k, v]) => k.toLowerCase().includes(needle) || JSON.stringify(v).toLowerCase().includes(needle));
      if (!hit.length) return ctx.reply("Tidak ditemukan.");
      return ctx.reply(`*${hit.length} cocok* di ${col}\n\n` + hit.slice(0, 15).map(([k, v]) => `• ${k}${v?.name ? ` — ${v.name}` : ""}`).join("\n") + (hit.length > 15 ? `\n…dan ${hit.length - 15} lagi` : ""));
    }
    if (sub === "export") {
      const col = plain[0];
      if (!col || !app.db[col]) return ctx.usage(`.dbtools export <koleksi>\nTersedia: ${cols().map(([k]) => k).join(", ")}`);
      const buf = Buffer.from(JSON.stringify(app.db[col], null, 2));
      return ctx.send.to(ctx.id, { document: buf, mimetype: "application/json", fileName: `${col}-${new Date().toISOString().slice(0, 10)}.json` }, { quoted: msg });
    }
    if (sub === "audit") {
      const fix = flag("fix");
      const issues = audit(fix);
      if (fix) saveDB();
      if (!issues.length) return ctx.ok("Tidak ada data janggal.");
      return ctx.reply(`*${issues.length} pemain bermasalah*${fix ? " (sudah diperbaiki)" : " — jalankan dengan --fix untuk memperbaiki"}\n\n` + issues.slice(0, 10).map(i => `• ${i.jid.split("@")[0]}: ${i.bad.slice(0, 3).join(", ")}`).join("\n"));
    }
    if (sub === "inactive" || sub === "inaktif") {
      const days = Math.max(7, Number(plain[0]) || 90);
      const cut = Date.now() - days * 864e5;
      const dead = Object.entries(app.db.user ?? {}).filter(([, u]) => {
        const la = lastActive(u);
        return la < cut && !u.premium?.status && !u.ownerAcces && !(u.money > 10000) && (u.level ?? 1) < 10;
      });
      if (flag("yes")) {
        for (const [j] of dead) delete app.db.user[j];
        saveDB();
        return ctx.ok(`${dead.length} akun tak aktif (> ${days} hari, level < 10, bukan premium) dihapus.`);
      }
      return ctx.reply(`*${dead.length} akun* tak aktif > ${days} hari (level < 10, bukan premium, uang ≤ 10.000).\nHapus: .dbtools inactive ${days} --yes\n\nCadangkan dulu dengan .backupdb`);
    }
    if (sub === "top") {
      const key = plain[0] || "money";
      const top = Object.entries(app.db.user ?? {}).map(([j, u]) => [j, u.name, Number(u[key])]).filter(x => Number.isFinite(x[2])).sort((a, b) => b[2] - a[2]).slice(0, 10);
      if (!top.length) return ctx.reply("Kolom tidak ditemukan. Contoh: money, level, exp, hits, limit");
      return ctx.reply(`*Top 10 ${key}*\n\n` + top.map(([j, n, v], i) => `${i + 1}. ${n || j.split("@")[0]} — ${v.toLocaleString("id-ID")}`).join("\n"));
    }
    return ctx.usage(".dbtools stat | find <koleksi> <kata> | export <koleksi> | audit [--fix] | inactive [hari] [--yes] | top [kolom]");
  }
};
