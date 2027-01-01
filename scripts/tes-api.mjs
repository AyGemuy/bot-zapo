// Tes endpoint wudysoft yang dipakai plugin, memakai curl. Jalankan di server bot: npm run tes:api
//   npm run tes:api                 tes semua (±30 menit, bisa dihentikan & dilanjutkan)
//   npm run tes:api -- --cari=game  hanya id yang memuat "game"
//   npm run tes:api -- --ulang      abaikan hasil lama
//   npm run tes:api -- --hapus      pindahkan plugin yang endpoint-nya MATI ke scripts/_plugin-mati/
// Hasil + contoh balasan tersimpan di scripts/tes-api-hasil.json (kirim berkas itu untuk perbaikan plugin).
// MATI = semua versinya "route tidak ada" (404 halaman / 410). Error 5xx/timeout hanya dicatat (bisa sementara).
import { execFile } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PLUGINS = path.join(ROOT, "src/plugins");
const REPORT = path.join(ROOT, "scripts/tes-api-hasil.json");
const BACKUP = path.join(ROOT, "scripts/_plugin-mati");
const args = process.argv.slice(2);
const has = n => args.includes(`--${n}`);
const opt = n => args.find(a => a.startsWith(`--${n}=`))?.split("=")[1];
const norm = v => v.replace(/\/+$/, "").replace(/\/api$/, "").replace(/^(?!https?:)/, "https://");
const BASES = (process.env.WUDYSOFT_API ? [process.env.WUDYSOFT_API] : ["wudysoft.my.id", "wudysoft.dpdns.org"]).map(norm);
let BASE = BASES[0];
// jangan pernah memanggil endpoint yang bisa mengirim/menghapus/membayar sesuatu
const SKIP = /(otp|spam|sms|bomb|call|send|pay|top-?up|order|delete|remove|register|login|claim|webhook|mails?|report)/i;
const SAMPLE = { url: "https://example.com", link: "https://example.com", imageurl: "https://picsum.photos/200", image: "https://picsum.photos/200", q: "halo", query: "halo", text: "halo", prompt: "halo" };

// Spesifikasi diambil dari server (GET /api/routes) — tidak ada berkas api-spec.json manual.
const spec = await (async () => {
  const base = norm(process.env.WUDYSOFT_API || BASES[0]);
  try {
    const res = await fetch(`${base}/api/routes`);
    const routes = await res.json();
    const out = {};
    for (const r of routes) {
      const segs = String(r?.path ?? "").replace(/^\/api\/?/, "").split("/").filter(Boolean);
      const m = /^v(\d+)$/i.exec(segs[segs.length - 1] ?? "");
      const id = (m ? segs.slice(0, -1) : segs).join("/");
      if (!id) continue;
      const params = (r.params ?? []).map(x => x.name);
      (out[id] ??= {})[m ? Number(m[1]) : 0] = { p: params, r: (r.params ?? []).filter(x => x.required).map(x => x.name) };
    }
    return out;
  } catch (e) {
    console.log(`spesifikasi tidak terbaca dari ${base}: ${e.message}`);
    return {};
  }
})();
const files = dir => fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? files(path.join(dir, e.name)) : e.name.endsWith(".js") ? [path.join(dir, e.name)] : []));
const used = new Map(); // id -> { files, versions }
for (const f of files(PLUGINS)) {
  const src = fs.readFileSync(f, "utf8");
  let id, versions;
  // blok API bisa berupa JSON atau objek literal satu baris
  const gen = /^const API = (\{.*\});$/m.exec(src)?.[1];
  if (gen) {
    id = /"?\bid"?\s*:\s*"([^"]+)"/.exec(gen)?.[1];
    versions = /"?\bversions"?\s*:\s*\[([\d,\s]*)\]/.exec(gen)?.[1].split(",").map(Number).filter(Boolean);
  } else id = /quizGame\(\{[^}]*api: "([^"]+)"/.exec(src)?.[1];
  if (!id) continue; // plugin tulisan tangan tidak pernah dipindah otomatis
  const u = used.get(id) ?? used.set(id, { files: [], versions: new Set() }).get(id);
  u.files.push(f);
  for (const v of versions?.length ? versions : [0]) u.versions.add(v);
}

const curl = url =>
  new Promise(resolve => {
    execFile(
      "curl",
      ["-sS", "-L", "--max-time", "25", "-A", "Mozilla/5.0 (compatible; ZapoClient/1.0)", "-o", "-", "-w", "\n%{http_code} %{content_type}", url],
      { encoding: "buffer", maxBuffer: 64 * 1048576 },
      (err, stdout) => {
        const out = stdout?.toString("latin1") ?? "";
        const cut = out.lastIndexOf("\n");
        const [code, ...type] = out.slice(cut + 1).split(" ");
        resolve({ code: Number(code) || 0, type: type.join(" "), body: Buffer.from(out.slice(0, Math.min(cut, 800)), "latin1").toString("utf8"), error: err && !Number(code) ? err.message.split("\n")[0] : "" });
      }
    );
  });
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function test(id, v) {
  const info = spec[id]?.[String(v)];
  const q = new URLSearchParams();
  for (const name of info?.r ?? []) q.set(name, SAMPLE[name.toLowerCase()] ?? "halo");
  const url = `${BASE}/api/${id}${v ? `/v${v}` : ""}${q.size ? `?${q}` : ""}`;
  for (let i = 0; ; i++) {
    const r = await curl(url);
    if (r.code === 429 && i < 3) { await sleep(60e3); continue; }
    const html = /text\/html/i.test(r.type);
    const gagal = /^\s*\{[^]{0,200}?"(status|success|ok)"\s*:\s*(false|5\d\d)/.test(r.body);
    const status =
      r.code === 410 || (r.code === 404 && (html || r.body.includes("ROUTE_NOT_FOUND"))) ? "mati"
      : r.code === 0 || r.code >= 500 || (r.code === 200 && gagal) ? "eror"
      : r.code === 200 && html ? "html"
      : r.code < 300 ? "hidup"
      : "hidup-butuh-parameter";
    // contoh balasan disimpan agar plugin bisa dicocokkan dengan bentuk asli API (biner: cukup jenisnya)
    const binary = /^(image|video|audio)\/|octet-stream|zip|pdf/i.test(r.type);
    return { status, code: r.code, type: r.type, url: url.slice(BASE.length), contoh: r.error || (binary ? "(berkas biner)" : r.body) };
  }
}

const report = !has("ulang") && fs.existsSync(REPORT) ? JSON.parse(fs.readFileSync(REPORT, "utf8")) : {};
const list = [...used.keys()].filter(id => !SKIP.test(id) && (!opt("cari") || id.includes(opt("cari")))).sort();

// pastikan server terjangkau sebelum menilai apa pun; domain utama rusak → cadangan
let reachable = false;
for (const base of BASES) {
  const probe = await curl(`${base}/api/health`);
  if (probe.code === 200 && !/text\/html/i.test(probe.type)) {
    BASE = base;
    reachable = true;
    break;
  }
  console.error(`${base} tidak bisa dipakai (${probe.code || probe.error}).`);
}
if (!reachable) {
  console.error("Tidak ada domain API yang sehat. Tidak ada yang dinilai atau dipindah.");
  process.exit(1);
}
console.log(`Menguji ${BASE}`);

let done = 0;
for (const id of list) {
  done++;
  if (report[id]) continue;
  const results = {};
  for (const v of used.get(id).versions) {
    results[v] = await test(id, v);
    await sleep(700); // di bawah batas 120 permintaan/menit
  }
  const all = Object.values(results).map(r => r.status);
  const status = all.every(s => s === "mati") ? "mati" : all.some(s => s.startsWith("hidup")) ? "hidup" : "eror";
  report[id] = { status, versi: results };
  fs.writeFileSync(REPORT, JSON.stringify(report, null, 1));
  console.log(`[${done}/${list.length}] ${status.padEnd(5)} ${id}`);
}

const by = s => list.filter(id => report[id]?.status === s);
console.log(`\nHidup ${by("hidup").length} · Eror ${by("eror").length} · Mati ${by("mati").length} · Dilewati (berisiko) ${used.size - list.length}`);
for (const id of by("eror")) console.log(`  eror  ${id}`);
for (const id of by("mati")) console.log(`  mati  ${id}`);

if (has("hapus")) {
  // bila hampir semuanya "mati", yang salah server/domainnya, bukan plugin-nya
  if (by("mati").length > list.length / 2 && !opt("cari")) {
    console.error("Lebih dari separuh terbaca mati — kemungkinan API_DOMAIN salah. Tidak ada yang dipindah.");
    process.exit(1);
  }
  let moved = 0;
  for (const id of by("mati"))
    for (const f of used.get(id).files) {
      const to = path.join(BACKUP, path.relative(PLUGINS, f));
      fs.mkdirSync(path.dirname(to), { recursive: true });
      fs.renameSync(f, to);
      if (!fs.readdirSync(path.dirname(f)).length) fs.rmdirSync(path.dirname(f));
      moved++;
    }
  console.log(`${moved} plugin dipindah ke scripts/_plugin-mati/`);
}
