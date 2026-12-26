import { exec } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { performance } from "node:perf_hooks";
import util from "node:util";

import axios from "axios";

import { TEMPORARY } from "@/core/paths.js";

const execPromise = util.promisify(exec);
const SPEEDTEST_SCRIPT_URL =
  "https://raw.githubusercontent.com/sivel/speedtest-cli/master/speedtest.py";
const SPEEDTEST_PATH = path.join(TEMPORARY, "speedtest.py");
const CACHE_SPEEDTEST_FILE = path.join(TEMPORARY, "speedtest_cache.json");
if (!fs.existsSync(TEMPORARY)) {
  fs.mkdirSync(TEMPORARY, {
    recursive: true
  });
}
let cachedSpeedtestData = null;
let cachedSpeedtestImageB64 = null;
try {
  if (fs.existsSync(CACHE_SPEEDTEST_FILE)) {
    const raw = JSON.parse(fs.readFileSync(CACHE_SPEEDTEST_FILE, "utf-8"));
    cachedSpeedtestData = raw.data || null;
    cachedSpeedtestImageB64 = raw.imageB64 || null;
  }
} catch {}

function formatBytes(bytes) {
  const numBytes = Number(bytes);
  if (isNaN(numBytes) || numBytes <= 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(numBytes) / Math.log(k));
  return `${parseFloat((numBytes / k ** i).toFixed(2))} ${sizes[Math.min(i, sizes.length - 1)]}`;
}

function formatSpeed(bits) {
  const numBits = Number(bits);
  if (isNaN(numBits) || numBits <= 0) return "0 Mbps";
  const mbps = numBits / 1e6;
  if (mbps >= 1e3) {
    return `${(mbps / 1e3).toFixed(2)} Gbps`;
  }
  return `${mbps.toFixed(2)} Mbps`;
}

function formatTime(seconds) {
  const n = Math.max(0, Math.floor(Number(seconds) || 0));
  const d = Math.floor(n / 86400);
  const h = Math.floor((n % 86400) / 3600);
  const m = Math.floor((n % 3600) / 60);
  return [d && `${d}d`, (d || h) && `${h}h`, (d || h || m) && `${m}m`, `${n % 60}s`].filter(Boolean).join(" ");
}

async function ensureSpeedtestScript() {
  if (fs.existsSync(SPEEDTEST_PATH)) return true;
  try {
    const res = await axios.get(SPEEDTEST_SCRIPT_URL, {
      responseType: "text",
      timeout: 2e4
    });
    if (res.status === 200 && res.data) {
      fs.writeFileSync(SPEEDTEST_PATH, res.data, {
        mode: 493
      });
      return true;
    }
  } catch (err) {
    console.warn("[Speedtest Script Download Error]:", err?.message || err);
  }
  return false;
}
async function runAutoSpeedtest() {
  const scriptReady = await ensureSpeedtestScript();
  if (!scriptReady) {
    return {
      data: cachedSpeedtestData,
      imageB64: cachedSpeedtestImageB64
    };
  }
  try {
    const { stdout } = await execPromise(`python3 "${SPEEDTEST_PATH}" --share --json`, {
      timeout: 8e4
    });
    const parsed = JSON.parse(stdout);
    let imageBase64 = null;
    if (parsed?.share) {
      const imgRes = await axios
        .get(parsed.share.replace("http://", "https://"), {
          responseType: "arraybuffer",
          timeout: 1e4
        })
        .catch(() => null);
      if (imgRes?.data) {
        imageBase64 = `data:image/png;base64,${Buffer.from(imgRes.data).toString("base64")}`;
      }
    }
    cachedSpeedtestData = parsed;
    cachedSpeedtestImageB64 = imageBase64;
    try {
      fs.writeFileSync(
        CACHE_SPEEDTEST_FILE,
        JSON.stringify({
          data: cachedSpeedtestData,
          imageB64: cachedSpeedtestImageB64,
          updatedAt: Date.now()
        })
      );
    } catch {}
    return {
      data: cachedSpeedtestData,
      imageB64: cachedSpeedtestImageB64
    };
  } catch (err) {
    console.warn("[Speedtest Auto Execution Warning]:", err?.message || err);
    return {
      data: cachedSpeedtestData,
      imageB64: cachedSpeedtestImageB64
    };
  }
}
const SMALL = "ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ";
const sc = t => String(t).toLowerCase().replaceAll(/[a-z]/g, c => SMALL[c.charCodeAt(0) - 97]);

export default {
  name: "ping",
  aliases: ["speed", "p", "botinfo", "system", "benchmark"],
  description: "Status bot & server (tambah --speed untuk speedtest)",
  category: "Main",
  async execute({ sock, ctx, msg, app }) {
    try {
      const botName = app.config?.name || "Wudysoft";
      const start = performance.now();
      await ctx.react("🏓");
      const latency = Math.round(performance.now() - start);
      const mem = process.memoryUsage();
      const groups = [
        ["Bot", [
          ["Latency", `${latency} ms`],
          ["Uptime", formatTime(process.uptime())],
          ["Node.js", process.version]
        ]],
        ["Sistem", [
          ["OS", `${os.platform()} ${os.release()}`],
          ["Arsitektur", os.arch()],
          ["CPU core", String(os.cpus().length)],
          ["Heap", formatBytes(mem.heapUsed)],
          ["RAM proses", formatBytes(mem.rss)],
          ["Uptime sistem", formatTime(os.uptime())]
        ]]
      ];
      if (/(^|\s)--speed(test)?\b/i.test(ctx.query || "")) {
        await ctx.react("⏳");
        const { data } = await runAutoSpeedtest();
        groups.push([
          "Internet",
          data
            ? [
                ["Ping", `${Number(data.ping).toFixed(1)} ms`],
                ["Unduh", formatSpeed(data.download)],
                ["Unggah", formatSpeed(data.upload)]
              ]
            : [["Speedtest", "gagal dijalankan"]]
        ]);
      }
      const P = ctx.prefix || ".";
      try {
        await sock.sendRichFromObject(
          ctx.chat || ctx.id,
          {
            title: `🏓 ${sc("pong")}! — ${sc("server monitor")}`,
            parts: [
              ...groups.map(([name, rows]) => ({ type: "table", table: [[name, "Nilai"], ...rows] })),
              { type: "tip", content: `© ${botName}` }
            ]
          },
          { quoted: msg }
        );
      } catch (e) {
        console.warn("[PING] rich gagal, pakai teks:", e?.message || e);
        const text = groups
          .map(([name, rows]) => `*${sc(name)}*\n${rows.map(([k, v]) => `• ${sc(k)}: \`${v}\``).join("\n")}`)
          .join("\n\n");
        await ctx.reply(`🏓 ${sc("pong")}!\n\n${text}\n\n© ${sc(botName)}`, { noButtons: true });
      }
    } catch (e) {
      console.error("[PING ERROR]:", e);
      await ctx.react("❌");
      ctx.reply(app.config?.msg?.error || `❌ Terjadi kesalahan pada sistem: ${e.message}`);
    }
  }
};
