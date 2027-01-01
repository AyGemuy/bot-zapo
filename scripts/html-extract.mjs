// Pindahkan HTML yang tertanam di plugin ke data/html/*.html, lalu plugin memuatnya lewat
// `render` dari @data/html/index.js. Aman: blok yang variabelnya tidak terbukti ada di lingkup
// fungsi tersebut DILEWATI (berkas tidak diubah) dan dilaporkan.
//
// Pakai:
//   node --import ./src/alias.js scripts/html-extract.mjs            # laporan saja (dry run)
//   node --import ./src/alias.js scripts/html-extract.mjs --write    # tulis berkas + ubah plugin
//   node --import ./src/alias.js scripts/html-extract.mjs --write --uji  # tulis lalu uji render

import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const OUT = path.join(ROOT, "data", "html");
const WRITE = process.argv.includes("--write");
const UJI = process.argv.includes("--uji");

// kata kunci & nilai bawaan JS: tidak bisa dipakai sebagai shorthand objek
const RESERVED = new Set(
  "this null true false undefined NaN Infinity new typeof instanceof in of function return if else for while do break continue switch case default throw try catch finally class extends super yield await delete void var let const import export async static get set arguments".split(
    " "
  )
);
const BUILTIN = new Set(
  "Math JSON Number String Boolean Array Object Date RegExp parseInt parseFloat isNaN isFinite encodeURIComponent decodeURIComponent Intl Infinity NaN undefined null true false console process Buffer Map Set Promise BigInt Symbol Error structuredClone setTimeout clearTimeout".split(
    " "
  )
);
const IDENT = /[A-Za-z_$][\w$]*/g;

/** Ujung template literal (menangani ${…} bersarang termasuk template di dalamnya). */
function scanTemplate(s, i) {
  // s[i] === "`"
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

/** Variabel yang dipakai di dalam ${…} (isi template bersarang ikut ditelusuri, teks HTML-nya tidak). */
function jsKeys(body) {
  const keys = new Set();
  const collect = expr => {
    for (const id of expr.match(IDENT) ?? []) {
      const at = expr.indexOf(id);
      if (expr[at - 1] === ".") continue;
      if (expr[at + id.length] === ":") continue;
      keys.add(id);
    }
  };
  const walkExpr = (start, end) => {
    // di dalam ekspresi: teks template bersarang dikosongkan, ${…} miliknya ikut ditelusuri
    const chars = body.slice(start, end).split("");
    let i = start;
    while (i < end) {
      const c = body[i];
      if (c === "`") {
        const tEnd = scanTemplate(body, i);
        if (tEnd < 0) break;
        // telusuri ${…} di dalam template bersarang
        let j = i + 1;
        while (j < tEnd) {
          if (body[j] === "$" && body[j + 1] === "{") {
            const e = scanExpr(body, j + 2);
            walkExpr(j + 2, e - 1);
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
    // teks di dalam string ('…' / "…") bukan variabel
    const code = chars.join("").replaceAll(/'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"/g, " ");
    collect(code);
  };
  const re = /\$\{/g;
  let m;
  while ((m = re.exec(body))) {
    const end = scanExpr(body, m.index + 2);
    walkExpr(m.index + 2, end - 1);
    re.lastIndex = end;
  }
  return [...keys];
}

/** Awal deklarasi fungsi yang membungkus posisi p (0 bila tidak terdeteksi). */
function scopeStart(text, p) {
  let depth = 0;
  for (let i = p - 1; i >= 0; i--) {
    const c = text[i];
    if (c === "}") depth++;
    else if (c === "{") {
      if (depth === 0) {
        const head = text.slice(Math.max(0, i - 500), i);
        const m = head.match(
          /(function\s*[\w$]*\s*\([^)]*\)|(?:async\s+)?[\w$]+\s*\([^)]*\)|\([^)]*\)\s*=>|[\w$]+\s*=>)\s*$/
        );
        if (m) return i - m[0].length;
      } else depth--;
    }
  }
  return 0;
}

/**
 * Variabel aman dipakai? Objek `{ … }` dipasang TEPAT di posisi template literal lama, jadi setiap
 * nama yang tadinya sah di dalam `${…}` juga sah di situ. Yang perlu dibuang hanya kata kunci,
 * nilai bawaan, dan sisa kata dari teks (CSS/HTML) yang tidak ada di berkas sama sekali.
 */
function safeKeys(keys, file) {
  const ok = [];
  const bad = [];
  for (const k of keys) {
    // potongan warna hex dari CSS (mis. "e4" pada #e4e4e7) bukan variabel
    if (/^[0-9a-fA-F]{2,8}$/.test(k) && /[0-9]/.test(k)) continue;
    if (RESERVED.has(k)) {
      if (k === "this") ok.push(k);
      else bad.push(k);
      continue;
    }
    if (BUILTIN.has(k)) {
      ok.push(k);
      continue;
    }
    if (new RegExp(`\\b${k}\\b`).test(file)) ok.push(k);
    else bad.push(k);
  }
  return { ok, bad };
}

function area(file) {
  const rel = path.relative(ROOT, file).replaceAll("\\", "/");
  const m = rel.match(/^src\/plugins\/([^/]+)\/([^/]+)\.js$/);
  if (m) return { dir: m[1], base: m[2] };
  const m2 = rel.match(/^src\/([^/]+)\/([^/]+)\.js$/);
  if (m2) return { dir: m2[1], base: m2[2] };
  return { dir: "lain", base: path.basename(rel, ".js") };
}

// Berkas yang sengaja TIDAK diekstrak: potongan HTML-nya terlalu kecil / hanya pembungkus,
// jadi lebih jelas bila tetap di tempatnya.
const SKIP_FILES = new Set(["src/plugins/downloader/yttest.js", "src/ui/rich-info.js"]);

const files = [];
(function walk(dir) {
  for (const it of fs.readdirSync(dir, { withFileTypes: true })) {
    if (it.name === "node_modules" || it.name.startsWith(".")) continue;
    const full = path.join(dir, it.name);
    if (it.isDirectory()) walk(full);
    else if (it.name.endsWith(".js")) files.push(full);
  }
})(path.join(ROOT, "src"));

const done = [];
const skip = [];

for (const file of files) {
  let src = fs.readFileSync(file, "utf8");
  if (!/`\s*<!doctype\s+html/i.test(src)) continue;
  if (SKIP_FILES.has(path.relative(ROOT, file).replaceAll("\\", "/"))) continue;
  const { dir, base } = area(file);
  let n = 0;
  let changed = false;
  let guard = 0;
  while (guard++ < 40) {
    const m = /`\s*<!doctype\s+html/i.exec(src);
    if (!m) break;
    const open = m.index;
    const close = scanTemplate(src, open);
    if (close < 0) {
      skip.push([file, "template literal tidak tertutup"]);
      break;
    }
    const body = src.slice(open + 1, close);
    const all = jsKeys(body);
    const { ok: keys, bad: missing } = safeKeys(all, src);
    if (missing.length) {
      skip.push([file, `bukan variabel berkas: ${missing.slice(0, 6).join(", ")}`]);
      break;
    }
    // Nama berkas: blok pertama memakai nama polos (rpg/quest), blok kedua dan seterusnya
    // memakai akhiran -2, -3, … supaya tidak ada lagi nama berakhiran "-1".
    let slot = Math.max(1, n + 1);
    const kandidat = s => (s === 1 ? `${dir}/${base}` : `${dir}/${base}-${s}`);
    while (
      WRITE &&
      fs.existsSync(path.join(OUT, `${kandidat(slot)}.html`)) &&
      fs.readFileSync(path.join(OUT, `${kandidat(slot)}.html`), "utf8") !== body
    )
      slot += 1;
    n = slot;
    const name = kandidat(slot);
    const usesThis = keys.includes("this");
    const vars = keys.filter(k => k !== "this");
    const finalBody = usesThis ? body.replaceAll(/(?<![\w$.'"])this\b/g, "__this") : body;
    if (WRITE) {
      fs.mkdirSync(path.join(OUT, dir), { recursive: true });
      fs.writeFileSync(path.join(OUT, `${name}.html`), finalBody, "utf8");
      const call = `renderHtml("${name}", { ${vars.join(", ")}${usesThis ? ", __this: this" : ""} })`;
      src = src.slice(0, open) + call + src.slice(close + 1);
      changed = true;
    } else {
      src = src.slice(0, open) + `renderHtml("${name}", …)` + src.slice(close + 1);
    }
    done.push({ file: path.relative(ROOT, file), name, keys: keys.length, bytes: body.length });
  }
  if (WRITE && changed) {
    if (!src.includes('from "@data/html/index.js"')) {
      const lines = src.split("\n");
      let last = 0;
      for (let i = 0; i < lines.length; i++) if (lines[i].startsWith("import ")) last = i;
      lines.splice(last + 1, 0, 'import { render as renderHtml } from "@data/html/index.js";');
      src = lines.join("\n");
    }
    fs.writeFileSync(file, src, "utf8");
  }
}

// Peringatan bila ada nama berkas lama yang masih berakhiran "-1" (seharusnya polos).
const berangka = (function scan(d, out = []) {
  for (const it of fs.readdirSync(d, { withFileTypes: true })) {
    const f = path.join(d, it.name);
    if (it.isDirectory()) scan(f, out);
    else if (/-\d+\.html$/.test(it.name)) out.push(path.relative(OUT, f));
  }
  return out;
})(OUT).filter(f => /-1\.html$/.test(f));

console.log(`HTML diekstrak : ${done.length}`);
if (berangka.length) console.log(`Nama berakhiran -1 (harusnya polos): ${berangka.join(", ")}`);
for (const d of done) console.log(`  + ${d.name}  (${d.bytes} B, ${d.keys} var)  ← ${d.file}`);
if (skip.length) {
  console.log(`\nDilewati       : ${skip.length}`);
  for (const [f, why] of skip) console.log(`  - ${path.relative(ROOT, f)}: ${why}`);
}
if (!WRITE) console.log("\n(dry run — tambahkan --write untuk menulis)");

if (WRITE && UJI) {
  const { render, list, reload } = await import("@data/html/index.js");
  reload();
  let ok = 0;
  const bad = [];
  const dummy = new Proxy(function () {}, {
    get: (t, k) =>
      k === Symbol.toPrimitive ? () => "" : k === Symbol.iterator ? function* () {} : dummy,
    apply: () => dummy
  });
  for (const name of list()) {
    try {
      const out = render(name, new Proxy({}, { get: () => dummy }));
      if (/<!doctype\s+html/i.test(out)) ok += 1;
      else bad.push([name, "bukan html"]);
    } catch (e) {
      bad.push([name, e.message]);
    }
  }
  console.log(`\nUji render     : ${ok} ok, ${bad.length} gagal`);
  for (const [n, why] of bad.slice(0, 10)) console.log(`  ! ${n}: ${why}`);
}
