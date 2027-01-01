// Uji hidup versi downloader API wudysoft: mana yang benar-benar menghasilkan berkas.
// Membaca daftar versi dari scripts/api-catalog.json, memanggil tiap versi dengan contoh tautan
// (scripts/download-urls.json), lalu (opsional) menulis ulang peta WORKING di src/api/wudysoft.js.
//   node scripts/tes-downloader.mjs                       uji semua platform yang punya contoh tautan
//   node scripts/tes-downloader.mjs --ids download/tiktok,download/spotify
//   node scripts/tes-downloader.mjs --url "https://…" --ids download/instagram   (timpa contoh tautan)
//   node scripts/tes-downloader.mjs --write               simpan versi yang berhasil ke peta WORKING
//   node scripts/tes-downloader.mjs --base https://wudysoft.my.id --timeout 45 --concurrency 4
import fs from "node:fs";
import path from "node:path";

const argv = process.argv.slice(2);
const opt = (name, def) => {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[i + 1] : def;
};
const flag = name => argv.includes(`--${name}`);

const BASE = String(opt("base", "https://wudysoft.my.id")).replace(/\/+$/, "");
const TIMEOUT = Number(opt("timeout", 45)) * 1000;
const CONC = Math.max(1, Number(opt("concurrency", 4)));
const CATALOG = JSON.parse(fs.readFileSync(path.resolve("scripts/api-catalog.json"), "utf8"));
const URLS_FILE = path.resolve("scripts/download-urls.json");
const URLS = fs.existsSync(URLS_FILE) ? JSON.parse(fs.readFileSync(URLS_FILE, "utf8")) : {};

const only = (opt("ids", "") || "")
  .split(",")
  .map(s => s.trim())
  .filter(Boolean);
const urlOverride = opt("url", null);

const MEDIA = /\.(mp4|m4a|mp3|webm|jpe?g|png|webp|gif|aac|opus|ogg|wav|pdf|zip|apk)(\?|$)/i;

// kunci yang menandakan tautan unduhan meski alamatnya tanpa ekstensi (mis. ?token=…)
const DL_KEY = /^(download|downloads|dl|video|audio|music|url|link|src|mp3|mp4|file|result)$/i;

/** Cari tautan media di dalam jawaban JSON (rekursif, maks 6 tingkat). */
function mediaLinks(value, depth = 0, out = [], key = "") {
  if (depth > 6 || value == null) return out;
  if (typeof value === "string") {
    if (/^https?:\/\//i.test(value) && (MEDIA.test(value) || DL_KEY.test(key))) out.push(value);
    return out;
  }
  if (Array.isArray(value)) {
    for (const v of value) mediaLinks(v, depth + 1, out, key);
    return out;
  }
  if (typeof value === "object") {
    if (value.status === false || value.success === false || value.error) return out;
    for (const [k, v] of Object.entries(value)) mediaLinks(v, depth + 1, out, k);
  }
  return out;
}

/** Tautan video/audio "halaman" (bukan berkas) tetap dihitung bila kuncinya jelas. */
function weakHint(value, depth = 0) {
  if (depth > 4 || !value || typeof value !== "object") return false;
  if (Array.isArray(value)) return value.some(v => weakHint(v, depth + 1));
  for (const [k, v] of Object.entries(value)) {
    if (
      typeof v === "string" &&
      /^https?:\/\//i.test(v) &&
      /(download|dl|video|audio|url|link|src)/i.test(k)
    )
      return true;
    if (v && typeof v === "object" && weakHint(v, depth + 1)) return true;
  }
  return false;
}

async function hit(id, ver, url) {
  const q = new URLSearchParams({ url });
  const target = `${BASE}/api/${id}${ver ? `/v${ver}` : ""}?${q}`;
  const started = Date.now();
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), TIMEOUT);
  try {
    const res = await fetch(target, {
      signal: ctl.signal,
      redirect: "follow",
      headers: { accept: "application/json" }
    });
    const text = await res.text();
    const ms = Date.now() - started;
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      return { id, ver, ms, state: "bukan-json", note: text.slice(0, 60).replace(/\s+/g, " ") };
    }
    const links = mediaLinks(data);
    if (links.length)
      return { id, ver, ms, state: "ok", links: links.length, sample: links[0].slice(0, 70) };
    const bad = data?.status === false || data?.success === false || data?.error;
    if (bad)
      return {
        id,
        ver,
        ms,
        state: "eror",
        note: String(data?.message || data?.msg || data?.error || "").slice(0, 60)
      };
    if (weakHint(data))
      return { id, ver, ms, state: "tanpa-berkas", note: "ada tautan, bukan berkas media" };
    return { id, ver, ms, state: "kosong", note: JSON.stringify(data).slice(0, 60) };
  } catch (e) {
    return {
      id,
      ver,
      ms: Date.now() - started,
      state: e?.name === "AbortError" ? "timeout" : "gagal",
      note: String(e?.message || e).slice(0, 60)
    };
  } finally {
    clearTimeout(timer);
  }
}

async function pool(jobs, worker) {
  const out = [];
  let i = 0;
  const runners = Array.from({ length: Math.min(CONC, jobs.length) }, async () => {
    while (i < jobs.length) {
      const job = jobs[i++];
      out.push(await worker(job));
    }
  });
  await Promise.all(runners);
  return out;
}

const families = CATALOG.filter(f => f.cat === "download")
  .filter(f => (only.length ? only.includes(f.id) : Boolean(URLS[f.id])))
  .filter(f => (f.versions?.length ?? 0) > 0);

if (!families.length) {
  console.log("Tidak ada platform untuk diuji. Isi scripts/download-urls.json atau pakai --ids.");
  process.exit(0);
}

const jobs = [];
for (const f of families) {
  const url = urlOverride || URLS[f.id];
  if (!url) continue;
  for (const v of f.versions) jobs.push({ id: f.id, ver: v, url });
}

console.log(`Menguji ${jobs.length} versi dari ${families.length} platform di ${BASE}\n`);
const results = await pool(jobs, j => hit(j.id, j.ver, j.url));

const byFamily = new Map();
for (const r of results) {
  if (!byFamily.has(r.id)) byFamily.set(r.id, []);
  byFamily.get(r.id).push(r);
}

const working = {};
for (const [id, rows] of [...byFamily].sort((a, b) => a[0].localeCompare(b[0]))) {
  rows.sort((a, b) => a.ver - b.ver);
  const ok = rows.filter(r => r.state === "ok").map(r => r.ver);
  if (ok.length) working[id] = ok.sort((a, b) => b - a);
  const tally = rows.reduce((m, r) => ((m[r.state] = (m[r.state] ?? 0) + 1), m), {});
  const detail = Object.entries(tally)
    .map(([k, v]) => `${k} ${v}`)
    .join(" · ");
  console.log(`${id.padEnd(30)} ${detail}${ok.length ? `  →  v${ok.join(", v")}` : ""}`);
}

if (flag("write")) {
  const file = path.resolve("src/api/wudysoft.js");
  const src = fs.readFileSync(file, "utf8");
  const map = Object.entries(working)
    .map(([id, vers]) => `  ${JSON.stringify(id)}: [${vers.join(", ")}]`)
    .join(",\n");
  const next = src.replace(/const WORKING = \{[\s\S]*?\n\};/, `const WORKING = {\n${map}\n};`);
  if (next === src) throw new Error("peta WORKING tidak ditemukan di src/api/wudysoft.js");
  fs.writeFileSync(file, next);
  console.log(`\nWORKING diperbarui: ${Object.keys(working).length} platform.`);
}
