// Cek cepat sebelum menjalankan bot: `npm run check`
// Memuat semua plugin (menangkap error sintaks/import) dan mencari nama perintah yang bentrok.
import "@/core/config.js";
import fs from "node:fs";
import path from "node:path";
import { PLUGINS } from "@/core/paths.js";

const walk = dir =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p) : e.name.endsWith(".js") ? [p] : [];
  });

const names = new Map();
const failed = [];
let loaded = 0;
for (const file of walk(PLUGINS)) {
  const short = path.relative(PLUGINS, file);
  try {
    const mod = await import(path.resolve(file));
    loaded++;
    for (const cmd of [mod.default].flat()) {
      if (!cmd?.name) continue;
      for (const key of new Set([cmd.name, ...(cmd.aliases ?? [])].map(x => String(x).toLowerCase())))
        (names.get(key) ?? names.set(key, []).get(key)).push(short);
    }
  } catch (e) {
    failed.push(`${short}: ${String(e?.message || e).split("\n")[0]}`);
  }
}
const clash = [...names].filter(([, files]) => files.length > 1);
console.log(`\nPlugin termuat : ${loaded}\nGagal dimuat   : ${failed.length}\nNama bentrok   : ${clash.length}`);
for (const f of failed) console.log("  ✗ " + f);
for (const [name, files] of clash) console.log(`  ! .${name} → ${files.join(", ")}`);
process.exit(failed.length || clash.length ? 1 : 0);
