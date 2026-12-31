import { exec } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { performance } from "node:perf_hooks";
import util from "node:util";

import axios from "axios";

import { fetchSource } from "@/api/github-source.js";
import { TEMPORARY } from "@/core/paths.js";
import { richReport } from "@/ui/rich-info.js";

const execPromise = util.promisify(exec);

// speedtest.py diambil LANGSUNG dari sumber GitHub (raw), dengan mirror CDN bila raw gagal.
const SPEEDTEST_REPO = "sivel/speedtest-cli";
const SPEEDTEST_FILE = "speedtest.py";
const SPEEDTEST_PATH = path.join(TEMPORARY, "speedtest.py");
const SPEEDTEST_META = path.join(TEMPORARY, "speedtest_meta.json");
const SPEEDTEST_RESULT = path.join(TEMPORARY, "speedtest_cache.json");
const SCRIPT_TTL = 7 * 864e5; // perbarui skrip seminggu sekali
const RESULT_TTL = 10 * 60e3; // hasil speedtest dipakai ulang 10 menit

if (!fs.existsSync(TEMPORARY)) fs.mkdirSync(TEMPORARY, { recursive: true });

let scriptMeta = readJson(SPEEDTEST_META);
let cachedResult = readJson(SPEEDTEST_RESULT);

function readJson(file) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return null;
  }
}
function writeJson(file, data) {
  try {
    fs.writeFileSync(file, JSON.stringify(data));
  } catch {}
}

function formatBytes(bytes) {
  const n = Number(bytes);
  if (!Number.isFinite(n) || n <= 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.min(sizes.length - 1, Math.floor(Math.log(n) / Math.log(k)));
  return `${Number((n / k ** i).toFixed(2))} ${sizes[i]}`;
}

function formatSpeed(bits) {
  const n = Number(bits);
  if (!Number.isFinite(n) || n <= 0) return "0 Mbps";
  const mbps = n / 1e6;
  return mbps >= 1e3 ? `${(mbps / 1e3).toFixed(2)} Gbps` : `${mbps.toFixed(2)} Mbps`;
}

function formatTime(seconds) {
  const n = Math.max(0, Math.floor(Number(seconds) || 0));
  const d = Math.floor(n / 86400);
  const h = Math.floor((n % 86400) / 3600);
  const m = Math.floor((n % 3600) / 60);
  return [d && `${d}h`, (d || h) && `${h}j`, (d || h || m) && `${m}m`, `${n % 60}s`].filter(Boolean).join(" ");
}

/** Versi skrip speedtest dibaca dari isi berkas GitHub (`__version__ = "..."`). */
function scriptVersion(text) {
  return /__version__\s*=\s*['"]([^'"]+)['"]/.exec(String(text ?? ""))?.[1] ?? null;
}

/** Pastikan speedtest.py asli dari GitHub tersedia (cache 7 hari, tetap dipakai bila unduhan gagal). */
async function ensureSpeedtestScript(force = false) {
  const cached = fs.existsSync(SPEEDTEST_PATH) ? fs.readFileSync(SPEEDTEST_PATH, "utf8") : null;
  const fresh = cached && scriptMeta?.at && Date.now() - scriptMeta.at < SCRIPT_TTL;
  if (cached && fresh && !force) return { ok: true, cached: true, ...scriptMeta };
  try {
    const src = await fetchSource({
      repo: SPEEDTEST_REPO,
      file: SPEEDTEST_FILE,
      refs: ["master", "main"],
      validate: t => /class\s+Speedtest\b/.test(t) && /speedtest\.net/i.test(t)
    });
    fs.writeFileSync(SPEEDTEST_PATH, src.text, { mode: 0o755 });
    scriptMeta = {
      at: Date.now(),
      url: src.url,
      ref: src.ref,
      sha256: src.sha256,
      bytes: src.bytes,
      version: scriptVersion(src.text),
      host: src.source
    };
    writeJson(SPEEDTEST_META, scriptMeta);
    return { ok: true, cached: false, ...scriptMeta };
  } catch (e) {
    console.warn("[Speedtest] gagal ambil speed.py dari GitHub:", e?.message || e);
    if (cached)
      return {
        ok: true,
        cached: true,
        stale: true,
        ...(scriptMeta ?? { bytes: Buffer.byteLength(cached), version: scriptVersion(cached) }),
        error: e?.message
      };
    return { ok: false, error: e?.message, tried: e?.tried ?? [] };
  }
}

/** Python yang tersedia di server (python3 dulu, lalu python). */
async function pythonBin() {
  for (const bin of ["python3", "python"]) {
    try {
      await execPromise(`${bin} --version`, { timeout: 5000 });
      return bin;
    } catch {}
  }
  return null;
}

/** Hasil dianggap sah bila ada unduhan dan ping wajar (menyaring hasil palsu server tak terjangkau). */
const resultValid = r =>
  Boolean(r?.data) && Number(r.data.download) > 0 && Number(r.data.ping) < 60000;

async function runSpeedtest(force = false) {
  if (!force && resultValid(cachedResult) && Date.now() - cachedResult.at < RESULT_TTL)
    return { ...cachedResult, reused: true };
  const script = await ensureSpeedtestScript();
  if (!script.ok) return { error: script.error, script };
  const bin = await pythonBin();
  if (!bin) return { error: "python3 tidak tersedia di server", script };
  const runOnce = extra =>
    execPromise(`${bin} "${SPEEDTEST_PATH}" --secure ${extra} --json`.replace(/\s+/g, " "), { timeout: 9e4 });
  try {
    // --share memberi tautan + gambar hasil; bila server menolak unggah hasil, ulangi tanpa --share
    let stdout;
    try {
      ({ stdout } = await runOnce("--share"));
    } catch (e) {
      console.warn("[Speedtest] --share gagal, ulangi tanpa share:", e?.message?.split("\n")[0]);
      ({ stdout } = await runOnce(""));
    }
    const parsed = JSON.parse(stdout);
    // hasil palsu (server tidak terjangkau) biasanya 0 Mbps dengan ping ekstrem → anggap gagal
    if (!(Number(parsed?.download) > 0) || Number(parsed?.ping) >= 60000)
      throw new Error("server speedtest tidak terjangkau dari host ini");
    let imageB64 = null;
    if (parsed?.share) {
      const img = await axios
        .get(parsed.share.replace("http://", "https://"), { responseType: "arraybuffer", timeout: 1e4 })
        .catch(() => null);
      if (img?.data) imageB64 = `data:image/png;base64,${Buffer.from(img.data).toString("base64")}`;
    }
    cachedResult = { at: Date.now(), data: parsed, imageB64 };
    writeJson(SPEEDTEST_RESULT, cachedResult);
    return { ...cachedResult, script };
  } catch (e) {
    console.warn("[Speedtest] gagal dijalankan:", e?.message || e);
    if (resultValid(cachedResult)) return { ...cachedResult, reused: true, error: e?.message, script };
    return { error: e?.message || String(e), script };
  }
}

export default {
  name: "ping",
  aliases: ["speed", "p", "botinfo", "system", "benchmark"],
  description: "Status bot & server (--speed untuk speedtest, --src untuk sumber skrip GitHub)",
  category: "Main",
  example: ".ping  |  .ping --speed  |  .ping --src",
  async execute({ ctx, app }) {
    try {
      const botName = app.config?.name || "bot-zapo";
      const flags = String(ctx.query || "");
      const wantSpeed = /(^|\s)--speed(test)?\b/i.test(flags);
      const wantSrc = /(^|\s)--(src|source|script)\b/i.test(flags);
      const start = performance.now();
      await ctx.react("🏓");
      const latency = Math.round(performance.now() - start);
      const mem = process.memoryUsage();
      const groups = [
        [
          "Bot",
          [
            ["Latensi", `${latency} ms`],
            ["Uptime", formatTime(process.uptime())],
            ["Node.js", process.version]
          ]
        ],
        [
          "Sistem",
          [
            ["OS", `${os.platform()} ${os.release()}`],
            ["Arsitektur", os.arch()],
            ["CPU core", String(os.cpus().length)],
            ["Heap", formatBytes(mem.heapUsed)],
            ["RAM proses", formatBytes(mem.rss)],
            ["Uptime sistem", formatTime(os.uptime())]
          ]
        ]
      ];
      if (wantSpeed || wantSrc) {
        await ctx.react("⏳");
        const run = wantSpeed ? await runSpeedtest() : null;
        const script = run?.script ?? (await ensureSpeedtestScript());
        const srcRows = [
          ["Sumber", `GitHub · ${SPEEDTEST_REPO}`],
          ["Berkas", `${SPEEDTEST_FILE}${script?.bytes ? ` · ${formatBytes(script.bytes)}` : ""}`],
          ["Cabang", script?.ref || "-"],
          ["Versi", script?.version || "-"],
          ["Server", script?.host || (script?.cached ? "cache lokal" : "-")]
        ];
        if (script?.stale) srcRows.push(["Catatan", "cache dipakai, unduhan gagal"]);
        if (script?.ok === false) srcRows.push(["Galat", String(script.error || "gagal unduh").slice(0, 80)]);
        groups.push(["Skrip speedtest", srcRows]);
        if (wantSpeed) {
          const d = run?.data;
          groups.push([
            "Internet",
            d
              ? [
                  ["Ping", `${Number(d.ping ?? 0).toFixed(1)} ms`],
                  ["Unduh", formatSpeed(d.download)],
                  ["Unggah", formatSpeed(d.upload)],
                  ["Hasil", run?.reused ? "cache 10 menit" : "baru dijalankan"]
                ]
              : [["Speedtest", `gagal dijalankan · ${String(run?.error || "").split("\n")[0].slice(0, 60) || "cek koneksi server"}`]]
          ]);
        }
      }
      const sent = await richReport(
        ctx,
        {
          title: `🏓 Pong! — status server`,
          tables: groups.map(([name, rows]) => [[name, "Nilai"], ...rows]),
          tip: `© ${botName} · .ping --speed untuk uji kecepatan`,
          footer: app.config?.footer || ""
        },
        { quoted: ctx.msg }
      );
      if (!sent) {
        const text = groups
          .map(([name, rows]) => `*${name}*\n${rows.map(([k, v]) => `▸ ${k}: \`${v}\``).join("\n")}`)
          .join("\n\n");
        await ctx.reply(`🏓 Pong!\n\n${text}\n\n© ${botName}`, { noButtons: true });
      }
      await ctx.react("✅");
    } catch (e) {
      console.error("[PING ERROR]:", e);
      await ctx.react("❌");
      ctx.reply(app.config?.msg?.error || `❌ Terjadi kesalahan pada sistem: ${e.message}`);
    }
  }
};
