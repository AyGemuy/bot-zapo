import { createRequire } from "node:module";

import db from "@/db/index.js";
import { similarityProvider } from "@/helper/similarity.js";

const require = createRequire(import.meta.url);

/** Versi paket terpasang ("" bila tidak ada / tidak bisa dibaca). */
function pkgVersion(name) {
  try {
    const p = require.resolve(`${name}/package.json`);
    return JSON.parse(require("node:fs").readFileSync(p, "utf-8")).version || "";
  } catch {}
  try {
    const main = require.resolve(name);
    const idx = main.lastIndexOf("node_modules");
    if (idx < 0) return "";
    const p = require("node:path").join(main.slice(0, idx + "node_modules".length), name, "package.json");
    return JSON.parse(require("node:fs").readFileSync(p, "utf-8")).version || "";
  } catch {
    return "";
  }
}

/** Cek chokidar tanpa memuat watcher: cukup resolusi modulnya. */
function chokidarVersion() {
  return pkgVersion("chokidar");
}

function badge(ok, text) {
  return `${ok ? "✓" : "✗"} ${text}`;
}

export default {
  name: "modul",
  aliases: ["modules", "module", "deps"],
  description: "Status modul modern yang dipakai bot: similarity, chokidar, SQLite, Turso",
  category: "Owner",
  owner: true,
  select: true,
  example: ".modul",
  async execute({ ctx, app }) {
    const st = await db.status().catch(() => null);
    const simProvider = similarityProvider();
    const simVersion = pkgVersion("similarity");
    const chokVersion = chokidarVersion();
    const driver = st?.driver || "tidak diketahui";
    const turso = st?.turso || {};
    const rows = Number(st?.rows || 0).toLocaleString("id-ID");
    const tursoLine = turso.configured
      ? turso.ok
        ? `aktif · ${turso.latencyMs} ms${turso.replica ? " · replica" : ""}`
        : `terdaftar, gagal tersambung${turso.error ? ` (${turso.error})` : ""}`
      : "belum diatur (pakai SQLite lokal)";
    const text = [
      "*Status modul*",
      "",
      `${badge(Boolean(simVersion), "similarity")} — ${simVersion ? `v${simVersion}` : "tidak terpasang"}, skor ${simProvider === "similarity" ? "Dice + Damerau" : "Damerau bawaan"}`,
      `${badge(Boolean(chokVersion), "chokidar")} — ${chokVersion ? `v${chokVersion}` : "tidak terpasang"}, muat ulang plugin: ${app.runtime?.loader?.watchMode || "fs.watch"}`,
      `${badge(driver === "better-sqlite3", "better-sqlite3")} — driver *${driver}*${driver === "better-sqlite3" ? "" : " (cadangan node:sqlite)"}, ${rows} baris${st?.dirty ? ", ada perubahan belum tersinkron" : ""}`,
      `${badge(Boolean(turso.ok), "Turso")} — ${tursoLine}`,
      "",
      `Node ${process.version} · ${process.platform}/${process.arch}`
    ].join("\n");
    const buttons = [
      { name: "quick_reply", params: { display_text: "🔄 Cek Ulang", id: `${ctx.prefix || "."}modul` } },
      { name: "quick_reply", params: { display_text: "📋 Menu", id: `${ctx.prefix || "."}menu` } }
    ];
    if (typeof ctx.send?.cta === "function")
      return ctx.send.cta(text, app.config?.footer || "", buttons, { jid: ctx.chat });
    return ctx.reply(text);
  }
};
