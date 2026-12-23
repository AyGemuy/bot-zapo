import { exec } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { performance } from "node:perf_hooks";
import util from "node:util";

import axios from "axios";

import { runtime } from "@/helper/utils/tools.js";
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
  const numSeconds = Number(seconds);
  if (isNaN(numSeconds) || numSeconds <= 0) return "0s";
  if (typeof runtime === "function") {
    try {
      return runtime(numSeconds);
    } catch {}
  }
  const d = Math.floor(numSeconds / (3600 * 24));
  const h = Math.floor((numSeconds % (3600 * 24)) / 3600);
  const m = Math.floor((numSeconds % 3600) / 60);
  const s = Math.floor(numSeconds % 60);
  return (
    [d ? `${d}d` : "", h ? `${h}h` : "", m ? `${m}m` : "", s ? `${s}s` : ""]
      .filter(Boolean)
      .join(" ") || "0s"
  );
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
async function getDiskUsage() {
  try {
    if (os.platform() === "win32") {
      const { stdout } = await execPromise("wmic logicaldisk get size,freespace,caption");
      const lines = stdout.trim().split("\n").slice(1);
      let total = 0,
        free = 0;
      for (const line of lines) {
        const parts = line.trim().split(/\s+/);
        if (parts.length >= 3) {
          free += parseInt(parts[1], 10) || 0;
          total += parseInt(parts[2], 10) || 0;
        }
      }
      const used = total - free;
      const numPercent = total > 0 ? Math.round((used / total) * 100) : 0;
      return {
        total: formatBytes(total),
        used: formatBytes(used),
        percent: `${numPercent}%`,
        numPercent
      };
    } else {
      const { stdout } = await execPromise("df -k / | tail -1");
      const parts = stdout.trim().split(/\s+/);
      const total = Number(parts[1]) * 1024;
      const used = Number(parts[2]) * 1024;
      const rawPct = parts[4] || "0%";
      const numPercent = parseInt(rawPct, 10) || 0;
      return {
        total: formatBytes(total),
        used: formatBytes(used),
        percent: rawPct,
        numPercent
      };
    }
  } catch {
    return {
      total: "N/A",
      used: "N/A",
      percent: "0%",
      numPercent: 0
    };
  }
}
export default {
  name: "ping",
  aliases: ["speed", "p", "botinfo", "system", "benchmark"],
  description: "Cek kecepatan bot, speedtest, dan pemakaian server",
  category: "Main",
  async execute({ sock, ctx, msg, app }) {
    try {
      await ctx.react("⏳");
      const prefix = typeof ctx.prefix === "string" ? ctx.prefix : ".";
      const botName = app.config?.name || "Wudysoft";
      const botFooter = app.config?.footer || "Wudysoft • System Monitor";
      const oldTime = performance.now();
      const [{ data: speedData, imageB64: speedImgB64 }, diskInfo] = await Promise.all([
        runAutoSpeedtest(),
        getDiskUsage()
      ]);
      const newTime = performance.now();
      const latency = Number(newTime - oldTime).toFixed(2);
      const memUsage = process.memoryUsage();
      const totalRam = Number(os.totalmem());
      const freeRam = Number(os.freemem());
      const usedRam = totalRam - freeRam;
      const ramPercentNum = totalRam > 0 ? Math.round((usedRam / totalRam) * 100) : 0;
      const rss = formatBytes(memUsage.rss);
      const heapUsedNum = Number(memUsage.heapUsed) / (1024 * 1024);
      const heapTotalNum = Number(memUsage.heapTotal) / (1024 * 1024);
      const heapPercent = heapTotalNum > 0 ? Math.round((heapUsedNum / heapTotalNum) * 100) : 0;
      const rawCpus = os.cpus() || [];
      const totalCpuTimes = {
        user: 0,
        nice: 0,
        sys: 0,
        idle: 0,
        irq: 0
      };
      rawCpus.forEach(cpu => {
        for (const [type, val] of Object.entries(cpu.times)) {
          totalCpuTimes[type] = (totalCpuTimes[type] || 0) + Number(val);
        }
      });
      const overallCpuTime = Object.values(totalCpuTimes).reduce((a, b) => a + b, 0);
      const cpuUsageNum =
        overallCpuTime > 0
          ? Math.round(((overallCpuTime - totalCpuTimes.idle) / overallCpuTime) * 100)
          : 0;
      const times =
        new Intl.DateTimeFormat("id-ID", {
          timeZone: "Asia/Jakarta",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false
        })
          .format(new Date())
          .replaceAll(".", ":") + " WIB";
      const serverUptime = formatTime(os.uptime());
      const totalDbUsers = Object.keys(app.db?.user || {}).length;
      const dlSpeed = speedData ? formatSpeed(speedData.download) : "0.00 Mbps";
      const upSpeed = speedData ? formatSpeed(speedData.upload) : "0.00 Mbps";
      const stPing = speedData?.ping ? `${Number(speedData.ping).toFixed(1)} ms` : `${latency} ms`;
      const barColor = n => (n >= 85 ? "#c0392b" : n >= 65 ? "#d68910" : "#2e7d5b");
      const row = (label, value) =>
        `<tr><td class="k">${label}</td><td class="v">${value}</td></tr>`;
      const bar = (label, value, pct) => `
      <div class="bar">
        <div class="bar-top"><span>${label}</span><b>${value}</b></div>
        <div class="rail"><div class="fill" style="width:${Math.min(Math.max(pct, 0), 100)}%;background:${barColor(pct)}"></div></div>
      </div>`;
      const richHtml = `
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      padding: 4px;
      background: transparent;
      font-family: -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
      font-size: 14px;
      line-height: 1.4;
    }
    .card {
      max-width: 420px;
      margin: 0 auto;
      padding: 16px 18px;
      background: #f4f5f7;
      color: #1f2328;
      border: 1px solid #d0d4da;
      border-radius: 8px;
    }
    h1 { font-size: 17px; font-weight: 700; }
    .sub { color: #5c6570; font-size: 12px; margin: 2px 0 12px; }
    h2 {
      font-size: 12px;
      font-weight: 700;
      color: #5c6570;
      text-transform: uppercase;
      letter-spacing: .04em;
      margin: 14px 0 4px;
      padding-top: 10px;
      border-top: 1px solid #d0d4da;
    }
    table { width: 100%; border-collapse: collapse; }
    td { padding: 3px 0; vertical-align: top; }
    td.k { color: #4a525c; width: 52%; }
    td.v { text-align: right; font-weight: 600; }
    .bar { margin: 6px 0 8px; }
    .bar-top { display: flex; justify-content: space-between; margin-bottom: 3px; }
    .rail { height: 6px; background: #dde1e6; border-radius: 3px; overflow: hidden; }
    .fill { height: 100%; }
    .shot { margin: 8px 0 0; }
    .shot img { width: 100%; border-radius: 6px; display: block; }
    .foot { margin-top: 12px; color: #5c6570; font-size: 12px; }
  </style>
</head>
<body>
  <div class="card">
    <h1>${botName}</h1>
    <div class="sub">Status server · ${times}</div>

    <h2>Kecepatan</h2>
    <table>
      ${row("Respon bot", `${latency} ms`)}
      ${speedData?.ping ? row("Ping internet", stPing) : ""}
      ${row("Unduh", dlSpeed)}
      ${row("Unggah", upSpeed)}
    </table>
    ${speedImgB64 ? `<div class="shot"><img src="${speedImgB64}" alt="Hasil speedtest"></div>` : ""}

    <h2>Pemakaian</h2>
    ${bar("CPU", `${cpuUsageNum}%`, cpuUsageNum)}
    ${bar("RAM", `${ramPercentNum}% (${formatBytes(usedRam)} dari ${formatBytes(totalRam)})`, ramPercentNum)}
    ${bar("Disk", `${diskInfo.percent} (${diskInfo.used} dari ${diskInfo.total})`, diskInfo.numPercent)}

    <h2>Server</h2>
    <table>
      ${row("Sistem", `${os.platform()} ${os.arch()}`)}
      ${row("Node.js", process.version)}
      ${row("Server menyala", serverUptime)}
      ${row("Memori bot", rss)}
      ${row("Pengguna terdaftar", String(totalDbUsers))}
    </table>

    <div class="foot">${botFooter}</div>
  </div>
</body>
</html>
`.trim();
      const targetJid = ctx.id;
      if (typeof ctx.send.html === "function") {
        return await ctx.send.html({
          title: `${botName} • Status Server`,
          html: richHtml,
          quoted: msg,
          card: {
            title: `${botName} • Status Server`,
            fields: [
              ["Latensi", `${latency} ms`],
              ["Speedtest", `${stPing} · ↓ ${dlSpeed} · ↑ ${upSpeed}`],
              ["CPU", `${cpuUsageNum}%`],
              ["RAM", `${formatBytes(usedRam)} / ${formatBytes(totalRam)} (${ramPercentNum}%)`],
              ["Uptime server", serverUptime],
              ["Platform", `${os.platform()} (${os.arch()}) · Node ${process.version}`],
              ["Pengguna DB", String(totalDbUsers)],
              ["Waktu", times]
            ],
            footer: botFooter
          }
        });
      }
      const fallbackText = `–  *S Y S T E M  I N F O*

┌  ◦  *Bot Name* : ${botName}
│  ◦  *Latency* : ${latency} ms
│  ◦  *Platform* : ${os.platform()} (${os.arch()})
│  ◦  *Node.js* : ${process.version}
│  ◦  *CPU Load* : ${cpuUsageNum}%
│  ◦  *RAM* : ${formatBytes(usedRam)} / ${formatBytes(totalRam)} (${ramPercentNum}%)
└  ◦  *Time* : ${times}

–  ${botFooter}`;
      const buttons = [
        {
          name: "",
          params: {}
        },
        {
          name: "quick_reply",
          params: {
            display_text: "⚡ Tes Ulang",
            id: `${prefix}ping`
          }
        },
        {
          name: "quick_reply",
          params: {
            display_text: "📜 Menu Utama",
            id: `${prefix}menu`
          }
        }
      ];
      if (typeof ctx.send.cta === "function") {
        await ctx.send.cta(fallbackText, botFooter, buttons, {
          title: `✦ ${botName} • Performance Monitor ✦`,
          contextInfo: {
            mentionedJid: [ctx.sender],
            forwardingScore: 999,
            isForwarded: true
          },
          quoted: msg
        });
      } else {
        await ctx.send.to(
          ctx.id,
          {
            text: fallbackText
          },
          {
            quoted: msg
          }
        );
      }
      await ctx.react("✅");
    } catch (e) {
      console.error("[PING ERROR]:", e);
      await ctx.react("❌");
      ctx.reply(app.config?.msg?.error || `❌ Terjadi kesalahan pada sistem: ${e.message}`);
    }
  }
};
