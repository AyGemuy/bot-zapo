// Pemuat semua HTML bot dari folder data/html/ (bisa diedit tanpa menyentuh kode plugin).
//
// Cara kerja singkat:
//   1. `list()` memindai folder ini secara rekursif — daftar .html selalu otomatis, tidak ada
//      registri manual yang perlu diperbarui saat menambah atau menghapus berkas.
//   2. `render("rich/card", { title: "Halo" })` menyusun HTML dari berkasnya. Dua gaya didukung:
//      • mustache ringan  {{judul}}  {{{html}}}  {{#if judul}}…{{/if}}   (otomatis di-escape)
//      • template JS      ${judul}  ${daftar.map(x => …)}                (dipakai board game/RPG)
//      Gaya dipilih otomatis dari isi berkas; bisa dipaksa lewat opsi mode.
//   3. Berkas dibaca sekali lalu di-cache; bila mtime berubah (diedit lewat `.html` atau editor),
//      berkas dibaca ulang otomatis. `reload()` memaksa baca ulang semuanya.
//
// Template JS dijalankan lewat new Function pada berkas lokal milik bot sendiri (bukan input pengguna),
// jadi ekspresi ${…} lama dari plugin tetap bekerja apa adanya.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const cache = new Map();
let names = null;

const norm = name =>
  String(name ?? "")
    .replaceAll("\\", "/")
    .replace(/^\.?\//, "")
    .replace(/\.html?$/i, "")
    .trim();

function scan(dir = ROOT, prefix = "", out = []) {
  let items = [];
  try {
    items = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const it of items) {
    if (it.name.startsWith(".") || it.name === "index.js") continue;
    if (it.isDirectory()) scan(path.join(dir, it.name), `${prefix}${it.name}/`, out);
    else if (it.name.toLowerCase().endsWith(".html"))
      out.push(`${prefix}${it.name.replace(/\.html?$/i, "")}`);
  }
  return out;
}

/** Daftar nama template (tanpa .html), urut abjad. Di-cache sampai reload(). */
function list(refresh = false) {
  if (!names || refresh) names = scan().sort();
  return [...names];
}

const fileOf = name => path.join(ROOT, `${norm(name)}.html`);

// Nama lama yang masih berakhiran "-1" (mis. "rpg/quest-1") tetap dilayani: berkasnya kini
// bernama polos ("rpg/quest"). Blok kedua dan seterusnya tetap memakai -2, -3, …
function resolve(name) {
  const n = norm(name);
  if (!n) return n;
  if (fs.existsSync(fileOf(n))) return n;
  const polos = n.replace(/-1$/, "");
  if (polos !== n && fs.existsSync(fileOf(polos))) return polos;
  return n;
}

/** Apakah template ada. */
function has(name) {
  const n = resolve(name);
  if (!n) return false;
  return fs.existsSync(fileOf(n));
}

/** Isi mentah berkas (tanpa cache). */
function read(name) {
  return fs.readFileSync(fileOf(resolve(name)), "utf8");
}

/** Escape HTML untuk nilai mustache. */
function esc(v) {
  return String(v ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

const pick = (vars, key) => {
  const path_ = String(key).trim().split(".");
  let cur = vars;
  for (const part of path_) {
    if (cur == null) return undefined;
    cur = cur[part];
  }
  return cur;
};

/** Mustache ringan: {{key}}, {{a.b}}, {{{raw}}}, {{#if key}}…{{/if}}, {{#unless key}}…{{/unless}}. */
function mustache(body, vars) {
  const blocks = (src, tag, keepWhenTruthy) =>
    src.replaceAll(
      new RegExp(`\\{\\{#${tag}\\s+([\\w.$]+)\\}\\}([\\s\\S]*?)\\{\\{/${tag}\\}\\}`, "g"),
      (_, key, inner) => (Boolean(pick(vars, key)) === keepWhenTruthy ? inner : "")
    );
  let t = blocks(body, "if", true);
  t = blocks(t, "unless", false);
  return t
    .replaceAll(/\{\{\{\s*([\w.$]+)\s*\}\}\}/g, (_, k) => String(pick(vars, k) ?? ""))
    .replaceAll(/\{\{\s*([\w.$]+)\s*\}\}/g, (_, k) => esc(pick(vars, k)));
}

/** Template JS: badan berkas diperlakukan seperti isi template literal (${…} dievaluasi). */
function compileJs(body, keys) {
  const names_ = [...new Set(keys)].filter(k => /^[A-Za-z_$][\w$]*$/.test(k) && !RESERVED.has(k));
  const fn = new Function(...names_, `"use strict";return \`${body}\`;`);
  return vars => fn(...names_.map(k => vars[k]));
}

const RESERVED = new Set(
  "this null true false undefined NaN Infinity new typeof instanceof in of function return if else for while do break continue switch case default throw try catch finally class extends super yield await delete void var let const import export async static get set".split(
    " "
  )
);

const IDENT = /[A-Za-z_$][\w$]*/g;
const RESERVED_VARS = new Set(
  "this null true false undefined NaN Infinity new typeof instanceof in of function return if else for while do break continue switch case default throw try catch finally class extends super yield await delete void var let const import export async static get set".split(
    " "
  )
);

/** Ujung template literal (menangani ${…} bersarang termasuk template di dalamnya). */
function scanTemplate(s, i) {
  let j = i + 1;
  while (j < s.length) {
    const c = s[j];
    if (c === "\\") {
      j += 2;
      continue;
    }
    if (c === "`") return j;
    if (c === "$" && s[j + 1] === "{") {
      j = scanExpr(s, j + 2);
      continue;
    }
    j++;
  }
  return -1;
}

function scanExpr(s, j) {
  let depth = 1;
  while (j < s.length) {
    const c = s[j];
    if (c === "\\") {
      j += 2;
      continue;
    }
    if (c === "`") {
      j = scanTemplate(s, j) + 1;
      continue;
    }
    if (c === "{") depth++;
    else if (c === "}") {
      depth--;
      if (depth === 0) return j + 1;
    }
    j++;
  }
  return -1;
}

/**
 * Nama variabel yang dipakai di dalam ${…}: teks HTML/CSS dan isi string tidak dihitung,
 * template bersarang ditelusuri hanya pada bagian ${…} miliknya.
 */
function jsKeys(body) {
  const keys = new Set();
  const collect = code => {
    for (const id of code.match(IDENT) ?? []) {
      if (RESERVED_VARS.has(id) && id !== "this") continue;
      keys.add(id);
    }
  };
  const walk = (start, end) => {
    const chars = body.slice(start, end).split("");
    let i = start;
    while (i < end) {
      if (body[i] === "`") {
        const tEnd = scanTemplate(body, i);
        if (tEnd < 0) break;
        let j = i + 1;
        while (j < tEnd) {
          if (body[j] === "$" && body[j + 1] === "{") {
            const e = scanExpr(body, j + 2);
            walk(j + 2, e - 1);
            j = e;
            continue;
          }
          j++;
        }
        for (let k = i - start; k < Math.min(tEnd + 1 - start, chars.length); k++) chars[k] = " ";
        i = tEnd + 1;
        continue;
      }
      i++;
    }
    collect(chars.join("").replaceAll(/'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"/g, " "));
  };
  const re = /\$\{/g;
  let m;
  while ((m = re.exec(body))) {
    const end = scanExpr(body, m.index + 2);
    walk(m.index + 2, end - 1);
    re.lastIndex = end;
  }
  return [...keys];
}

function entry(name) {
  const n = resolve(name);
  const file = fileOf(n);
  let stat;
  try {
    stat = fs.statSync(file);
  } catch {
    return null;
  }
  const hit = cache.get(n);
  if (hit && hit.at === stat.mtimeMs) return hit;
  const body = fs.readFileSync(file, "utf8");
  const isJs = /\$\{/.test(body);
  const fresh = {
    at: stat.mtimeMs,
    body,
    mode: isJs ? "js" : "mustache",
    keys: isJs ? jsKeys(body) : [],
    fns: new Map()
  };
  cache.set(n, fresh);
  return fresh;
}

/**
 * Susun HTML dari berkas.
 * @param {string} name nama template, mis. "rich/card" atau "game/bingo-papan"
 * @param {Record<string, unknown>} [vars] nilai untuk {{…}} / ${…}
 * @param {{mode?: "auto"|"js"|"mustache", fallback?: string}} [o]
 * @returns {string} HTML; `fallback` (default "") bila berkas tidak ada
 */
function render(name, vars = {}, { mode = "auto", fallback = "" } = {}) {
  const e = entry(name);
  if (!e) return fallback;
  const use = mode === "auto" ? e.mode : mode;
  if (use !== "js") return mustache(e.body, vars);
  // fungsi dikompilasi sekali per susunan variabel yang dipanggil plugin
  const keys = Object.keys(vars ?? {});
  const sig = keys.join(",");
  let fn = e.fns.get(sig);
  if (!fn) {
    fn = compileJs(e.body, keys);
    e.fns.set(sig, fn);
  }
  return fn(vars ?? {});
}

/** Simpan/ubah isi template (dipakai `.html simpan`). */
function save(name, body) {
  const n = norm(name);
  if (!n || n.includes("..")) throw new Error("Nama template tidak sah.");
  const file = fileOf(n);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, String(body ?? ""), "utf8");
  cache.delete(n);
  names = null;
  return { name: n, file, bytes: Buffer.byteLength(String(body ?? "")) };
}

/** Hapus template. */
function remove(name) {
  const n = norm(name);
  try {
    fs.unlinkSync(fileOf(n));
  } catch {
    return false;
  }
  cache.delete(n);
  names = null;
  return true;
}

/** Paksa baca ulang semua berkas pada render berikutnya. */
function reload() {
  cache.clear();
  names = null;
  return true;
}

/** Ringkasan untuk `.html list` / dashboard: nama, ukuran, gaya, jumlah variabel. */
function info(name) {
  const e = entry(name);
  if (!e) return null;
  return {
    name: norm(name),
    bytes: Buffer.byteLength(e.body),
    lines: e.body.split("\n").length,
    mode: e.mode,
    vars: e.keys
  };
}

export { list, has, read, render, resolve, save, remove, reload, info, esc, jsKeys, ROOT as dir };
export default { list, has, read, render, save, remove, reload, info, esc, jsKeys, dir: ROOT };
