// Mengganti `global.db`, `global.bot`, `global.jadiBots`, dst. menjadi `app.db`, `app.config`, `app.jadibot.bots`, ...
// di seluruh plugin/lib/core, dan menambahkan `import { app } from ".../core/state.js"`.
//   node scripts/codemod-globals.mjs            # dry-run (hanya laporan)
//   node scripts/codemod-globals.mjs --write    # terapkan
// Daftar nama berasal dari LEGACY_GLOBALS (core/state.js) — satu sumber kebenaran.
import fs from "fs";
import path from "path";

import { LEGACY_GLOBALS } from "../src/core/state.js";

const write = process.argv.includes("--write");
function toExpr(p) {
  return "app." + p.join(".");
}
const names = Object.keys(LEGACY_GLOBALS).sort((a, b) => b.length - a.length);
const re = new RegExp(`\\bglobal(?:This)?\\.(${names.join("|")})\\b`, "g");
const roots = ["core", "plugins", "lib", "server", "index.js"];
let files = 0,
  refs = 0;

function walk(p, out = []) {
  if (!fs.existsSync(p)) return out;
  if (fs.statSync(p).isFile()) {
    if (p.endsWith(".js")) out.push(p);
    return out;
  }
  for (const f of fs.readdirSync(p))
    if (f !== "node_modules" && !f.startsWith(".")) walk(path.join(p, f), out);
  return out;
}
for (const file of roots.flatMap(r => walk(r))) {
  if (file.endsWith("src/core/state.js") || file.includes("core/wa")) continue;
  const src = fs.readFileSync(file, "utf-8");
  let n = 0;
  const out = src.replace(re, (_, name) => (n++, toExpr(LEGACY_GLOBALS[name])));
  if (!n) continue;
  files++;
  refs += n;
  if (!write) {
    console.log(`${file}: ${n}`);
    continue;
  }
  const hasImport = /import\s*\{[^}]*\bapp\b[^}]*\}\s*from\s*["'][^"']*state\.js["']/.test(out);
  let rel = path.relative(path.dirname(file), "src/core/state.js").split(path.sep).join("/");
  if (!rel.startsWith(".")) rel = "./" + rel;
  fs.writeFileSync(file, (hasImport ? "" : `import { app } from "${rel}";\n`) + out);
}
console.log(`${write ? "Diubah" : "Akan diubah"}: ${refs} referensi di ${files} file.`);
if (!write) console.log("Jalankan dengan --write untuk menerapkan.");
