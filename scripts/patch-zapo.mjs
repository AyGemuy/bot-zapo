// Patch zapo-js: tambah platform "android" pada resolveDevicePropsPlatformType (tidak ada di bawaan).
// Path zapo-js dicari otomatis (resolusi Node dari proyek, lalu naik ke atas mencari node_modules/zapo-js).
// Aman dijalankan berulang (idempoten). Dipanggil otomatis oleh postinstall dan saat bot start.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const FILES = ["dist/transport/noise/WaClientPayload.js", "dist/esm/transport/noise/WaClientPayload.js"];
const MARK = "case 'androidphone':";

/** Semua folder paket zapo-js yang ditemukan (tanpa duplikat). */
export function findZapoDirs(start = root) {
  const found = new Set();
  try {
    const req = createRequire(path.join(start, "package.json"));
    let dir = path.dirname(req.resolve("zapo-js/package.json"));
    found.add(dir);
  } catch {}
  for (let d = start, prev = ""; d !== prev; prev = d, d = path.dirname(d)) {
    const p = path.join(d, "node_modules", "zapo-js");
    if (fs.existsSync(path.join(p, "package.json"))) found.add(fs.realpathSync(p));
  }
  return [...found];
}

/** Sisipkan case android sebelum `case 'tablet':`; mengembalikan "patched" | "sudah" | "tak-cocok". */
export function patchFile(file) {
  let s = fs.readFileSync(file, "utf8");
  if (s.includes(MARK)) return "sudah";
  const m = s.match(/(\n(\s*)case 'tablet':)/);
  const ret = s.match(/case 'ipad':\s*\n\s*return ((?:_proto_1\.)?proto\.DeviceProps\.PlatformType)\.IPAD;/);
  if (!m || !ret) return "tak-cocok";
  const ind = m[2];
  const add = `\n${ind}case 'android':\n${ind}case 'android phone':\n${ind}case 'androidphone':\n${ind}    return ${ret[1]}.ANDROID_PHONE;`;
  s = s.replace(m[1], add + m[1]);
  fs.writeFileSync(file, s);
  return "patched";
}

export function run({ quiet = false } = {}) {
  const log = (...a) => !quiet && console.log(...a);
  const dirs = findZapoDirs();
  if (!dirs.length) {
    log("[patch-zapo] zapo-js tidak ditemukan (lewati).");
    return { ok: false, results: [] };
  }
  const results = [];
  for (const dir of dirs) {
    for (const rel of FILES) {
      const f = path.join(dir, rel);
      if (!fs.existsSync(f)) continue;
      let r;
      try {
        r = patchFile(f);
      } catch (e) {
        r = `gagal: ${e?.message || e}`;
      }
      results.push({ file: f, result: r });
      log(`[patch-zapo] ${r === "patched" ? "✅ dipatch" : r === "sudah" ? "✔ sudah dipatch" : "⚠ " + r}: ${path.relative(root, f) || f}`);
    }
  }
  return { ok: results.length > 0 && results.every(r => ["patched", "sudah"].includes(r.result)), results };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) run();
