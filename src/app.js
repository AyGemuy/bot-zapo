import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import util from "node:util";

import Database from "@/db/sqlite.js";
import chalk from "chalk";
import qrcode from "qrcode";
import { ConsoleLogger, createNoopLogger, createPinoLogger } from "zapo-js";

import { setTextStyler } from "@/client/wa/index.js";
import { parseButton } from "@/ui/buttons.js";
import * as state from "@/core/state.js";
import { attachVoipUI } from "@/client/voip.js";
import { captureLogs } from "@/ui/console.js";
import { install as installCardFallback } from "@/render/fallback.js";
import { ui } from "@/ui/ui.js";
import { startWebServer } from "@web/server/index.js";
import * as wa from "@/client/wa/index.js";
import "@/core/config.js";
import * as serialize from "@/client/serialize.js";
import { attachServices } from "@/services/index.js";
import { attachRichExtras } from "@/client/rich-extra.js";
import { CommandLoader } from "@/core/loader.js";
import { onMsg } from "@/core/handler.js";
import * as jadibot from "@/client/jadibot.js";
import db from "@/db/index.js";
import * as vault from "@/db/vault.js";
import * as customCfg from "@/core/custom.js";
import * as groupNotif from "@/ui/group-notif.js";
import { lazyRequire, sleep, formatSize } from "@/helper/utils/util.js";
import { msgTypeLabel } from "@/helper/utils/util.js";
import { DATA, TMP, SESSION, PLUGINS } from "@/core/paths.js";

import { RT } from "@/core/runtime.js";
const JSZip = lazyRequire("jszip");
const _SUPPRESS_LOG_PREFIXES = [
  "Closing session",
  "Closing open session in favor of incoming prekey bundle",
  "Failed to decrypt message with any known session",
  "Session error:",
  "Bad MAC",
  "[LID] ",
  "Decrypted message with closed session"
];
function _matchesSuppress(s) {
  return _SUPPRESS_LOG_PREFIXES.some(p => s.startsWith(p));
}
const _nativeLog = console.log;
console.log = (...a) => {
  if (typeof a[0] === "string" && _matchesSuppress(a[0])) return;
  _nativeLog(...a);
};
const _nativeWarn = console.warn;
console.warn = (...a) => {
  if (typeof a[0] === "string" && _matchesSuppress(a[0])) return;
  _nativeWarn(...a);
};
const _nativeError = console.error;
console.error = (...a) => {
  if (typeof a[0] === "string" && _matchesSuppress(a[0])) return;
  _nativeError(...a);
};
const GROUP_NOTIF_MAX = 5;
state.app.caches.messages ||= new state.BoundedMap(1500, 6 * 3600e3);
try {
  const n = vault.hydrate();
  state.app.getMessage = vault.getMessage; // app.getMessage(id) → pesan mentah dari cache RAM / store disk
  if (n) console.log(`[STORE] ${n} pesan dimuat dari disk`);
} catch (e) {
  console.warn("[STORE] hydrate gagal:", e?.message || e);
}
state.app.caches.avatar ||= new state.BoundedMap(500);
state.app.caches.avatarTtlMs = 30 * 60 * 1e3;
state.app.caches.lidToPhone ||= new state.BoundedMap(5000);
state.app.caches.phoneToLid ||= new state.BoundedMap(5000);
state.app.caches.group ||= new state.BoundedMap(400, 30 * 60e3);
const GROUP_CACHE_FILE = path.join(DATA, "group-cache.json");
const GROUP_CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1e3;

// Bersihkan file sementara (media/audio/video) yang lebih tua dari 30 menit agar disk tidak membengkak.
function sweepTmp(maxAgeMs = 30 * 60 * 1e3) {
  const lim = Date.now() - maxAgeMs;
  function walk(dir) {
    let ents;
    try {
      ents = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of ents) {
      const p = path.join(dir, e.name);
      try {
        if (e.isDirectory()) {
          walk(p);
          continue;
        }
        if (fs.statSync(p).mtimeMs < lim) fs.rmSync(p, { force: true });
      } catch {}
    }
  }
  walk(TMP);
  walk(path.join(os.tmpdir(), "zapo-bot-media"));
}
// Buang cache metadata grup (admin/anggota) di semua lapisan agar pengecekan admin berikutnya mengambil data segar.
function dropGroups(...ids) {
  for (const raw of ids) {
    if (!raw) continue;
    for (const k of new Set([raw, serialize.decodeJid(raw), wa.jidNorm(raw)])) {
      state.app.caches.group?.delete(k);
      state.app.caches.groupMeta?.delete(k);
      try {
        delete state.app.runtime?.sock?.store?.groupMetadata?.[k];
      } catch {}
    }
  }
}
function loadDisk() {
  try {
    if (!fs.existsSync(GROUP_CACHE_FILE)) return;
    const arr = JSON.parse(fs.readFileSync(GROUP_CACHE_FILE, "utf-8"));
    if (!Array.isArray(arr)) return;
    const now = Date.now();
    let loaded = 0;
    for (const item of arr) {
      if (item?.jid && item?.data && now - (item.time ?? 0) < GROUP_CACHE_TTL_MS) {
        state.app.caches.group.set(item.jid, {
          data: item.data,
          time: item.time || now
        });
        loaded++;
      }
    }
    if (loaded > 0) {
      console.log(
        chalk.gray(`[ CACHE ]`) + chalk.cyan(` Pre-loaded ${loaded} grup dari disk ke memori.`)
      );
    }
  } catch {}
}
let _exiting = false;
async function safeExit(signal) {
  if (_exiting) return; // sinyal ganda (Ctrl+C dua kali) tidak menjalankan shutdown dua kali
  _exiting = true;
  setTimeout(() => process.exit(1), 10e3).unref(); // pagar: paksa keluar bila flush macet
  console.log(chalk.yellow(`\n[ SYSTEM ] Sinyal ${signal} diterima...`));
  try {
    flushDisk();
    try {
      jadibot.flushGroups();
    } catch {}
    if (state.app.db && typeof db?.write === "function") {
      await db.write(state.app.db);
    }
    if (currentSock) {
      currentSock.ev?.removeAllListeners();
      try {
        currentSock.ws?.close();
      } catch {}
      try {
        await currentSock.client?.disconnect();
      } catch {}
      try {
        await zapoStore?.destroy?.();
      } catch {}
    }
  } catch {}
  process.exit(0);
}
process.on("SIGINT", () => safeExit("SIGINT"));
process.on("SIGTERM", () => safeExit("SIGTERM"));
let _groupCacheSaveTimer = null;

function saveDisk() {
  if (_groupCacheSaveTimer) return;
  _groupCacheSaveTimer = setTimeout(() => {
    _groupCacheSaveTimer = null;
    flushDisk();
  }, 2e3);
}

function flushDisk() {
  try {
    const dir = path.dirname(GROUP_CACHE_FILE);
    if (!fs.existsSync(dir))
      fs.mkdirSync(dir, {
        recursive: true
      });
    const arr = [];
    for (const [jid, entry] of state.app.caches.group.entries()) {
      arr.push({
        jid,
        data: entry.data,
        time: entry.time
      });
    }
    fs.writeFileSync(GROUP_CACHE_FILE, JSON.stringify(arr));
  } catch {}
}
state.app.caches.presence ||= new state.BoundedMap(1000, 10 * 60e3);
state.app.runtime.startTime = Date.now();
state.app.runtime.jidPool ||= new Set();
state.app.runtime.eventLocks ||= new Set();
state.app.caches.authKeys ??= {};
state.app.runtime.lastActivity = Date.now();
let currentSock = null;
let mainSock = null;
let zapoStore = null;
let isRestarting = false;
let globalReconnect = null;
function withTimeout(promise, ms = 2500) {
  let timer;
  const timeout = new Promise(resolve => {
    timer = setTimeout(() => resolve(null), ms);
  });
  return Promise.race([promise.catch(() => null), timeout]).finally(() => clearTimeout(timer));
}

function cleanFiles(sessionDir = SESSION) {
  try {
    if (!fs.existsSync(sessionDir))
      return {
        deleted: 0
      };
    const files = fs.readdirSync(sessionDir);
    let deletedCount = 0;
    for (const file of files) {
      if (
        file === "creds.json" ||
        file.startsWith("app-state") ||
        file.startsWith("pre-key") ||
        file.startsWith("zapo.sqlite") ||
        file === "poll-options.json"
      )
        continue; // WAL/SHM SQLite sah berukuran 0
      const filePath = path.join(sessionDir, file);
      try {
        const stats = fs.statSync(filePath);
        if (stats.size === 0) {
          fs.unlinkSync(filePath);
          deletedCount++;
        }
      } catch {}
    }
    return {
      deleted: deletedCount
    };
  } catch {
    return {
      deleted: 0
    };
  }
}

function getLock(type, identifier, ttlMs = 5e3) {
  if (!type || !identifier) return false;
  const lockKey = `${type}:${identifier}`;
  if (state.app.runtime.eventLocks.has(lockKey)) return false;
  state.app.runtime.eventLocks.add(lockKey);
  setTimeout(() => state.app.runtime.eventLocks.delete(lockKey), ttlMs);
  return true;
}

function poolAdd(jid) {
  if (!jid) return;
  const clean = serialize.decodeJid(jid);
  if (state.app.runtime.jidPool.size > 2000)
    state.app.runtime.jidPool.delete(state.app.runtime.jidPool.values().next().value);
  state.app.runtime.jidPool.add(clean);
  const num = serialize.extractNum(clean);
  if (num) state.app.runtime.jidPool.add(`${num}@s.whatsapp.net`);
}
async function getAvatar(
  sock,
  id,
  fallback = "https://files.catbox.moe/8ugr9a.jpg",
  force = false
) {
  if (!id) return fallback;
  let clean = serialize.decodeJid(id);
  if (clean.endsWith("@lid")) {
    const rawNum = clean.split("@")[0].split(":")[0];
    const mapped = state.app.caches.lidToPhone.get(rawNum);
    if (mapped) clean = `${mapped}@s.whatsapp.net`;
  }
  const cached = state.app.caches.avatar.get(clean);
  if (!force && cached && Date.now() - cached.time < state.app.caches.avatarTtlMs) {
    return cached.url || fallback;
  }
  try {
    const pUrl = await Promise.race([
      sock.profilePictureUrl(clean, "image").catch(() => null),
      new Promise(r => setTimeout(() => r(null), 1500))
    ]);
    const finalUrl = pUrl || fallback;
    state.app.caches.avatar.set(clean, {
      url: finalUrl,
      time: Date.now()
    });
    return finalUrl;
  } catch {
    state.app.caches.avatar.set(clean, {
      url: fallback,
      time: Date.now()
    });
    return fallback;
  }
}

function getUserName(sock, jid, fallbackNum) {
  if (!jid) return fallbackNum || "User";
  const clean = serialize.decodeJid(jid);
  const fromDb = state.app.db?.user?.[clean]?.name;
  if (fromDb && fromDb !== fallbackNum) return fromDb;
  const contact = sock?.contacts?.[clean] || state.app.db?.contacts?.[clean];
  const fromContact = contact?.name || contact?.notify || contact?.verifiedName;
  if (fromContact) return fromContact;
  return fallbackNum || "User";
}

function logCrash(type, errorOrReason) {
  const timestamp = new Date().toLocaleTimeString("id-ID", {
    hour12: false
  });
  const divider = chalk.red("━".repeat(60));
  console.error(`\n${divider}`);
  console.error(
    chalk.bgRed.black.bold(` [ ANTI-CRASH ] `),
    chalk.yellow.bold(`» ${type.toUpperCase()} «`),
    chalk.gray(`[${timestamp}]`)
  );
  console.error(divider);
  if (errorOrReason instanceof Error) {
    console.error(chalk.red.bold("• Name    :"), errorOrReason.name || "Error");
    console.error(chalk.white.bold("• Message :"), errorOrReason.message || "(tanpa pesan)");
    if (errorOrReason.code) {
      console.error(chalk.cyan.bold("• Code    :"), errorOrReason.code);
    }
    if (errorOrReason.stack) {
      console.error(chalk.yellow.bold("• Stack Trace :"));
      console.error(chalk.gray(errorOrReason.stack));
    }
  } else {
    console.error(chalk.white.bold("• Raw Value / Object :"));
    console.error(
      util.inspect(errorOrReason, {
        showHidden: false,
        depth: 5,
        colors: true,
        compact: false
      })
    );
  }
  console.error(`${divider}\n`);
}
process.on("uncaughtException", (err, origin) => {
  logCrash(`Uncaught Exception (${origin || "Unknown Origin"})`, err);
});
process.on("unhandledRejection", (reason, promise) => {
  logCrash("Unhandled Promise Rejection", reason);
});
const PAIRING_NUMBER_FILE = path.join(DATA, "pairing-number.txt");
function normPairingNum(v) {
  let n = String(v ?? "").replaceAll(/\D/g, "");
  if (n.startsWith("0")) n = "62" + n.slice(1);
  return n.length >= 8 && n.length <= 15 ? n : "";
}
function pairNum() {
  const fromCfg = normPairingNum(
    state.app.config?.pairing?.number ||
      state.app.config?.pairingNumber
  );
  if (fromCfg) return fromCfg;
  try {
    return normPairingNum(fs.readFileSync(PAIRING_NUMBER_FILE, "utf-8"));
  } catch {
    return "";
  }
}
function savePairNum(n) {
  try {
    fs.mkdirSync(path.dirname(PAIRING_NUMBER_FILE), { recursive: true });
    fs.writeFileSync(PAIRING_NUMBER_FILE, n + "\n", { mode: 0o600 });
  } catch {}
}

captureLogs();
installCardFallback(); // API maker/canvas gagal (500, dll.) → kartu HTML modern via html2img

function formatRuntime(seconds) {
  seconds = Number(seconds);
  const d = Math.floor(seconds / (3600 * 24));
  const h = Math.floor((seconds % (3600 * 24)) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  return `${d > 0 ? d + "d " : ""}${h > 0 ? h + "h " : ""}${m > 0 ? m + "m " : ""}${s}s`;
}

function fillTags(text = "", data = {}) {
  return String(text)
    .replaceAll(/@user/gi, data.user ? `@${serialize.extractNum(data.user)}` : "")
    .replaceAll(/{user}/gi, data.user ? `@${serialize.extractNum(data.user)}` : "")
    .replaceAll(/{group}/gi, data.group ?? "")
    .replaceAll(/{desc}/gi, data.desc ?? "")
    .replaceAll(/{total}/gi, String(data.total ?? 0))
    .replaceAll(/{admin}/gi, data.admin ? `@${serialize.extractNum(data.admin)}` : "")
    .replaceAll(/{date}/gi, new Date().toLocaleDateString("id-ID"))
    .replaceAll(
      /{time}/gi,
      new Date().toLocaleTimeString("id-ID", {
        timeZone: "Asia/Jakarta"
      }) + " WIB"
    );
}
async function fastMeta(sock, jid, force = false) {
  const normId = serialize.decodeJid(jid);
  const cached = state.app.caches.group.get(normId);
  if (!force && cached && Date.now() - cached.time < 5 * 60 * 1e3) {
    return cached.data;
  }
  const meta = await withTimeout(
    sock.groupMetadata(normId).catch(() => null),
    3e3
  );
  if (meta) {
    state.app.caches.group.set(normId, {
      data: meta,
      time: Date.now()
    });
    saveDisk();
  }
  return meta;
}
function targetOwner(sock) {
  const rawOwner = Array.isArray(state.app.config?.owner)
    ? state.app.config.owner[0]
    : state.app.config?.owner;
  if (!rawOwner && sock.user?.jid) return sock.user.jid;
  if (!rawOwner) return null;
  let cleanNum = String(rawOwner).replaceAll(/\D/g, "");
  if (cleanNum.startsWith("0")) cleanNum = "62" + cleanNum.slice(1);
  return cleanNum ? `${cleanNum}@s.whatsapp.net` : sock.user?.jid;
}

async function zipSession(sessionDir) {
  try {
    const file = path.join(sessionDir, "zapo.sqlite");
    if (!fs.existsSync(file)) return null;
    const tmp = path.join(os.tmpdir(), `zapo-backup-${Date.now()}.sqlite`);
    const src = new Database(file, { readonly: true, fileMustExist: true });
    try {
      await src.backup(tmp);
    } finally {
      src.close();
    }
    const data = fs.readFileSync(tmp);
    fs.rmSync(tmp, { force: true });
    const zip = new JSZip();
    zip.file("zapo.sqlite", data);
    return await zip.generateAsync({
      type: "nodebuffer",
      compression: "DEFLATE",
      compressionOptions: { level: 6 }
    });
  } catch {
    return null;
  }
}
(async () => {
  const sessionDir = SESSION;
  cleanFiles(sessionDir);
  const loader = new CommandLoader({
    dir: PLUGINS,
    logger: {
      log: console.log,
      info: console.log,
      error: console.error,
      warn: console.warn
    }
  });
  state.app.runtime.loader = loader;
  await loader.loadAll();
  // sampah kompilasi 1700+ plugin dibuang sekarang agar RSS awal tidak membengkak
  global.gc?.();
  if (RT.pluginWatch) loader.watch();
  const total = Object.values(loader.getCommandsByCategory()).flat().length;
  console.log(
    `[ BOOT ] ${state.app.config?.name || "Wudysoft"} v${state.app.config?.versions || "3.0.1"} · zapo-js · ${total} perintah · ${os.platform()}/${os.arch()} · Node ${process.versions.node}`
  );
  if (!process.stdout.isTTY) process.stdout.write(ui.banner() + "\n\n"); // banner sambutan juga di pm2/docker
  ui.step("web", "run", "menjalankan dashboard…");
  try {
    await startWebServer();
    const w = state.app.runtime.web;
    ui.step("web", "ok", w ? `http://localhost:${w.port}` : "aktif");
  } catch (e) {
    console.log(chalk.red("[ WEB ] Gagal menjalankan server:"), e?.message || e);
  }
  ui.step("db", "run", "membaca database…");
  const saved = (await db.read()) || {};
  ui.step("db", "ok", `database siap (${db.status?.().mode || "lokal"})`);
  state.app.db = {
    user: saved?.user ?? {},
    group: saved?.group ?? {},
    cmd: saved?.cmd ?? {},
    stats: saved?.stats ?? {},
    contacts: saved?.contacts ?? {},
    domino: saved?.domino ?? {},
    mines: saved?.mines ?? {},
    arena: saved?.arena ?? {},
    stickerCmd: saved?.stickerCmd ?? {},
    jadibot: saved?.jadibot ?? {},
    auth: saved?.auth ?? {},
    custom: saved?.custom ?? {},
    totalHits: saved?.totalHits ?? 0
  };
  customCfg.applyProfile();
  wa.setQuoter(customCfg.resolveQuote);
  customCfg.warmFakeThumbs(); // thumbnail fake dokumen/gambar disiapkan di latar belakang
  customCfg.applyConnection?.(); // koneksi/perangkat dari web (dibaca saat membuat socket)
  customCfg.applyButtons?.(); // pengaturan tombol dari web diterapkan saat start
  ui.setTheme(customCfg.getStyle().consoleTheme); // tema konsol dari dashboard
  setTextStyler(customCfg.textStyler); // tema + font dashboard berlaku untuk semua balasan plugin // mode reply normal/fake/random untuk semua balasan
  let selectedPairing = null;
  let authFailCount = 0;
  let lastAuthFailAt = 0;
  async function start() {
    if (currentSock) {
      try {
        currentSock.ev.removeAllListeners();
        if (currentSock.ws) currentSock.ws.close();
        currentSock.end?.(undefined);
      } catch {}
      currentSock = null;
    }
    if (!mainSock) {
      let logger = createNoopLogger();
      if (state.app.config?.debug)
        // pino (+pino-pretty) bila terpasang (opsional); jika tidak, ConsoleLogger bawaan zapo
        logger = await createPinoLogger({ level: "info", pretty: true }).catch(() => new ConsoleLogger("info"));
      zapoStore ||= await wa.mkStore({ file: path.join(sessionDir, "zapo.sqlite") });
      state.app.stores.zapo = zapoStore;
      let mediaProcessor;
      try {
        // opsional: @zapo-js/media-utils butuh `sharp` (berat); tanpa itu bot memakai ffmpeg/jimp/file-type
        const { createMediaProcessor } = await import("@zapo-js/media-utils");
        mediaProcessor = createMediaProcessor();
        state.app.stores.mediaProcessor = mediaProcessor;
      } catch (e) {
        if (RT.mediaDebug) console.log(chalk.gray("[ MEDIA ] media-utils tidak aktif (pakai ffmpeg/jimp): " + (e?.message || e)));
      }
      mainSock = await wa.makeWASocket({
        store: zapoStore,
        sessionId: "main_session",
        logger,
        mediaProcessor,
        config: {}
      });
    }
    const sock = mainSock;
    state.app.runtime.conn = sock;
    state.app.runtime.mainSock = sock;
    attachVoipUI(sock);
    state.app.runtime.client = sock.client;
    const savedCreds = await zapoStore
      .session("main_session")
      .auth.load()
      .catch(() => null);
    const isRegistered = Boolean(savedCreds?.meJid);
    state.app.runtime.pairing.registered = isRegistered;
    if (!sock._sessionLogged) {
      sock._sessionLogged = true;
      console.log(
        isRegistered
          ? chalk.green(
              `[ SESSION ] Sesi ditemukan (${String(savedCreds.meJid).split("@")[0].split(":")[0]}) — langsung login, tanpa pairing/QR.`
            )
          : chalk.yellow(
              `[ SESSION ] Belum ada sesi — memulai ${pairNum() ? "pairing code otomatis" : "login baru (isi pairing.number di config atau lewat /start)"}.`
            )
      );
    }
    if (!sock._webHooks) {
      sock._webHooks = true;
      sock.client.on("auth_pairing_required", () => {
        state.app.runtime.pairing.required = true;
      });
      // Pairing berhasil: server selalu menutup koneksi (515) agar login ulang dgn kredensial baru → sambung ulang LANGSUNG, tanpa restart manual
      sock.client.on("auth_paired", () => {
        state.app.runtime.justPaired = Date.now();
        state.app.runtime.pairing.registered = true;
        console.log(chalk.green("[ PAIRING ] Perangkat tertaut — zapo-js menyambung ulang otomatis (tanpa restart)."));
      });
      sock.client.on("auth_pairing_code", ({ code }) => {
        state.app.runtime.pairing.code = code;
        state.app.runtime.pairing.codeAt = Date.now();
        console.log(`[ PAIRING ] PAIRING CODE : ${code} (dari server WhatsApp)`);
      });
    }
    // Prioritas login = PAIRING CODE (otomatis). QR hanya bila dipaksa: PAIRING_MODE=qr / config.pairing.mode="qr",
    // atau dipilih manual di dashboard (/start → tab QR).
    if (!isRegistered && selectedPairing === null) {
      const forceQr =
        String(state.app.config?.pairing?.mode || "").toLowerCase() ===
        "qr";
      selectedPairing = !forceQr;
      console.log(
        chalk.gray(`\n–  Konfigurasi Sambungan: `) +
          chalk.cyan(selectedPairing ? "pairing code (otomatis)" : "QR code")
      );
    }
    const pairing = !isRegistered && (selectedPairing ?? false);
    state.app.runtime.pairing.mode = isRegistered ? null : pairing ? "pair" : "qr";
    currentSock = sock;
    const _origChatModify = sock.chatModify?.bind(sock);
    if (_origChatModify) {
      sock.chatModify = async function (mod, jid) {
        try {
          return await _origChatModify(mod, jid);
        } catch (err) {
          if (String(err?.message ?? "").includes("myAppStateKey")) {
            if (sock.authState?.creds && !sock.authState.creds.myAppStateKeyId) {
              sock.authState.creds.myAppStateKeyId = "AAAAAIDq";
            }
            if (typeof sock.resyncAppState === "function") {
              await sock.resyncAppState(["critical_unblock_low"], true).catch(() => {});
            }
          }
          throw err;
        }
      };
    }
    if (sock.signalRepository?.lidMapping?.on) {
      sock.signalRepository.lidMapping.on("update", updates => {
        for (const update of updates) {
          if (update.lid && update.pn) {
            const lidNum = update.lid.split("@")[0].split(":")[0];
            const phoneNum = update.pn.split("@")[0].split(":")[0].replaceAll(/[^\d]/g, "");
            state.app.caches.lidToPhone.set(lidNum, phoneNum);
            state.app.caches.phoneToLid.set(phoneNum, lidNum);
          }
        }
      });
    }
    sock.ev.on("lid-mapping.update", map => {
      for (const [lid, phoneNumber] of Object.entries(map ?? {})) {
        const lidClean = lid.split("@")[0].split(":")[0];
        const phoneClean = String(phoneNumber).split("@")[0].split(":")[0].replaceAll(/[^\d]/g, "");
        state.app.caches.lidToPhone.set(lidClean, phoneClean);
        state.app.caches.phoneToLid.set(phoneClean, lidClean);
      }
    });
    function enrichSockUser() {
      if (!sock.user && sock.authState?.creds?.me)
        sock.user = {
          ...sock.authState.creds.me
        };
      if (sock.user) {
        const rawId = sock.user.id ?? "";
        const cleanJid = serialize.decodeJid(rawId);
        const cleanNum = serialize.extractNum(cleanJid);
        const cleanLid = sock.user.lid ? serialize.decodeJid(sock.user.lid) : null;
        const botName =
          sock.user.name || sock.authState?.creds?.me?.name || state.app.config?.name || "Wudysoft";
        sock.user.id = rawId;
        sock.user.jid = cleanJid;
        sock.user.phoneJid = cleanJid;
        sock.user.lid = cleanLid;
        sock.user.number = cleanNum;
        sock.user.phone = cleanNum;
        sock.user.name = botName;
        sock.user.pushname = botName;
        sock.user.pushName = botName;
        if (cleanLid && cleanJid) state.app.caches.lidToPhone.set(cleanLid, cleanJid);
        poolAdd(cleanJid);
        if (cleanLid) poolAdd(cleanLid);
      }
    }
    enrichSockUser();
    if (pairing && !sock._pairingHooked) {
      sock._pairingHooked = true;
      // nomor dari config.pairing.number (atau tersimpan dari dashboard) — tanpa input console
      async function askNumber() {
        return pairNum();
      }
      async function requestCode(number) {
        let code = await sock.requestPairingCode(number);
        code = code?.match(/.{1,4}/g)?.join("-") || code;
        state.app.runtime.pairing.code = code;
        state.app.runtime.pairing.codeAt = Date.now();
        savePairNum(number);
        state.app.runtime.pairing.required = true;
        // satu baris tegas (muncul di konsol, panel startup, dan log web); tidak lagi kotak multi-baris
        console.log(
          `[ PAIRING ] PAIRING CODE : ${code} — nomor ${number.slice(0, 4)}…${number.slice(-3)} · WhatsApp › Perangkat tertaut › Tautkan dengan nomor telepon`
        );
        return code;
      }
      let refreshTimer = null,
        refreshes = 0;
      // kode kedaluwarsa ±3 menit; selama belum login dan nomor diketahui, minta kode baru otomatis (maks 5x)
      function refreshLater(number) {
        clearTimeout(refreshTimer);
        refreshTimer = setTimeout(async () => {
          if (
            state.app.runtime.pairing.registered ||
            refreshes >= 5 ||
            state.app.runtime.connection?.status === "open"
          )
            return;
          refreshes++;
          try {
            await requestCode(number);
          } catch (e) {
            console.error(chalk.red(`[ PAIRING ERROR ]`), e.message);
          }
          refreshLater(number);
        }, 170e3);
        refreshTimer.unref?.();
      }
      // langsung minta kode begitu transport tersambung — tidak menunggu QR/pair-device dari server
      sock._pairNow = async () => {
        const number = pairNum();
        if (!number || sock._pairingAsked) return;
        sock._pairingAsked = true;
        const t0 = Date.now();
        while (
          Date.now() - t0 < 30e3 &&
          !state.app.runtime.pairing.registered &&
          sock === currentSock
        ) {
          try {
            await requestCode(number);
            refreshLater(number);
            return;
          } catch (e) {
            if (!/connect|credential|not ready|closed/i.test(String(e?.message || e))) {
              console.error(chalk.red(`[ PAIRING ERROR ]`), e?.message || e);
              if (/400|bad-request/i.test(String(e?.message || e))) {
                state.app.runtime.browserRotate = (state.app.runtime.browserRotate ?? 0) + 1;
                console.log(chalk.yellow(`[ PAIRING ] Ganti identitas browser otomatis, mencoba lagi...`));
                setTimeout(() => reconnect(1e3), 0);
              }
              break;
            }
            await sleep(250);
          }
        }
        sock._pairingAsked = false; // gagal/timeout → auth_pairing_required di bawah jadi cadangan
      };
      sock.client.on("auth_pairing_required", async () => {
        if (sock._pairingAsked) return;
        sock._pairingAsked = true;
        const number = await askNumber();
        if (!number) {
          sock._pairingAsked = false;
          console.log(
            chalk.yellow(
              `[ PAIRING ] Isi nomor di src/core/config.js → pairing.number, atau masukkan lewat dashboard web (/start).`
            )
          );
          return;
        }
        try {
          await requestCode(number);
          refreshLater(number);
        } catch (e) {
          sock._pairingAsked = false;
          console.error(chalk.red(`[ PAIRING ERROR ]`), e.message);
        }
      });
    }
    let reconnectAttempts = 0;
    async function reconnect(customDelay = null) {
      if (isRestarting) return;
      isRestarting = true;
      reconnectAttempts++;
      // docs zapo.to: backoff min(30s, 1s·2^attempt), direset saat 'open'
      const delayTime = customDelay || Math.min(3e4, 1e3 * 2 ** Math.min(reconnectAttempts - 1, 10));
      console.log(
        chalk.gray(`[ RECONNECT ]`) +
          chalk.yellow(` Menghubungkan ulang dalam ${(delayTime / 1e3).toFixed(1)} detik...`)
      );
      try {
        detachAll();
      } catch {}
      try {
        await sock.client.disconnect();
      } catch {}
      await sleep(delayTime);
      isRestarting = false;
      try {
        return await start();
      } catch (e) {
        console.error(chalk.red("[ RECONNECT ERROR ]"), e?.message || e);
        return reconnect(Math.min(5e3 * reconnectAttempts, 6e4)); // jangan pernah berhenti mencoba
      }
    }
    globalReconnect = reconnect;
    // Pindahkan sesi ke cadangan lalu mulai pairing baru di proses yang sama (dipakai 401 & tombol dashboard)
    async function repairSession({ unlink = false } = {}) {
      if (isRestarting) return;
      isRestarting = true;
      try {
        detachAll();
        if (unlink) await sock.client.logout().catch(() => {});
        await sock.client.disconnect().catch(() => {});
        await zapoStore?.destroy?.();
        const backup = `${sessionDir}.removed-${Date.now()}`;
        fs.renameSync(sessionDir, backup);
        // sesi jadibot tidak ikut dibuang: kembalikan session/jadibot ke direktori sesi yang baru
        const oldJadibot = path.join(backup, "jadibot");
        if (fs.existsSync(oldJadibot)) {
          fs.mkdirSync(sessionDir, { recursive: true });
          fs.renameSync(oldJadibot, path.join(sessionDir, "jadibot"));
        }
        console.log(
          chalk.green(
            `[ SESSION ] Sesi dipindah ke ${path.basename(backup)} (hapus manual bila sudah yakin).`
          )
        );
      } catch (e) {
        console.error(chalk.red(`[ SESSION ] Gagal memindahkan direktori sesi:`), e.message);
        process.exit(1);
      }
      console.log(chalk.cyan(`[ SESSION ] Memulai pairing baru...`));
      mainSock = null;
      zapoStore = null;
      state.app.stores.zapo = null;
      selectedPairing = null;
      authFailCount = 0;
      Object.assign(state.app.runtime.pairing, {
        registered: false,
        qr: null,
        required: false,
        code: null
      });
      isRestarting = false;
      return start();
    }
    state.app.runtime.actions = {
      reconnect() {
        return reconnect(500);
      },
      logout() {
        return repairSession({ unlink: true });
      },
      repair() {
        return repairSession(); // pairing ulang tanpa logout ke server (sesi lama dipindah, tidak dihapus)
      }
    };
    async function onCredsUpdate() {
      enrichSockUser();
    }
    let hasSentConnectNotice = false;
    async function onConn({ connection, lastDisconnect, qr }) {
      if (qr) {
        state.app.runtime.pairing.qr = qr;
        state.app.runtime.pairing.qrAt = Date.now();
      }
      if (connection) {
        if (connection === "open") state.app.runtime.lastOpenAt = Date.now();
        state.app.runtime.connection = {
          status: connection,
          since: Date.now(),
          reason: lastDisconnect?.error?.reason ?? null,
          code: lastDisconnect?.error?.output?.statusCode ?? null
        };
        if (connection === "open") {
          state.app.runtime.callAuthRetries = 0;
          Object.assign(state.app.runtime.pairing, {
            qr: null,
            required: false,
            registered: true,
            code: null
          });
        }
      }
      if (qr && !isRegistered && !pairing) {
        console.log(chalk.gray(`\n–  Pindai Kode QR:`));
        console.log(await qrcode.toString(qr, { type: "terminal", small: true }));
      }
      if (connection === "close") {
        const reason = lastDisconnect?.error?.output?.statusCode;
        const why = lastDisconnect?.error?.reason ?? "";
        const REASONS = {
          401: "sesi dikeluarkan/logout",
          408: "timeout koneksi",
          428: "koneksi ditutup server",
          440: "sesi dipakai perangkat lain",
          500: "sesi rusak",
          503: "server sibuk",
          515: "server minta restart",
          402: "akun dibatasi",
          403: "akun diblokir",
          406: "akun dibatasi"
        };
        console.log(
          chalk.gray(`[ CONNECTION ]`) +
            chalk.yellow(
              ` Ditutup — ${REASONS[reason] || "alasan tidak diketahui"} (kode ${reason ?? "-"}${why ? ", " + why : ""}); akan disambung ulang otomatis.`
            )
        );
        if (reason === wa.DisconnectReason.loggedOut || reason === 401) {
          const now = Date.now();
          // 401 tepat setelah panggilan dipakai/dihentikan = hampir pasti sementara; JANGAN pindahkan/hapus sesi
          if (
            now - (state.app.runtime.lastCallAt ?? 0) < 120e3 &&
            (state.app.runtime.callAuthRetries = (state.app.runtime.callAuthRetries ?? 0) + 1) <= 4
          ) {
            console.log(
              chalk.yellow(
                `[ SESSION ] ${why || "401"} setelah aktivitas panggilan — dianggap sementara, sesi dipertahankan (percobaan ${state.app.runtime.callAuthRetries}/4).`
              )
            );
            return reconnect(6e3);
          }
          if (now - lastAuthFailAt > 18e4) authFailCount = 0;
          lastAuthFailAt = now;
          authFailCount++;
          // docs zapo.to: failure_not_authorized / device_removed = server menolak kredensial. Bila config.session.autoRepair=false
          // (bawaan) kredensial TIDAK dibuang: dicoba lagi beberapa kali, lalu berhenti menunggu keputusan manual (dashboard).
          if (state.app.config?.session?.autoRepair !== true) {
            const autoMode = state.app.config?.session?.autoRepair === "auto";
            const max = Number(state.app.config?.session?.retries ?? 5);
            if (authFailCount <= max) {
              const wait = Math.min(15e3 * 2 ** (authFailCount - 1), 5 * 60e3);
              console.log(
                chalk.yellow(
                  `[ SESSION ] Server menolak kredensial (${why || "401"}), sesi TIDAK dihapus. Coba lagi ${authFailCount}/${max} dalam ${Math.round(wait / 1000)} dtk.`
                )
              );
              return reconnect(wait);
            }
            if (autoMode) {
              console.log(chalk.yellow(`[ SESSION ] Reconnect tidak berhasil ${authFailCount}x — auto repair: sesi dicadangkan lalu pairing ulang.`));
              authFailCount = 0;
              return repairSession();
            }
            console.log(
              chalk.red(
                `[ SESSION ] Ditolak ${authFailCount}x (${why || "401"}). Sesi dibiarkan utuh. Bila perangkat memang sudah dicabut dari HP, pairing ulang lewat dashboard (Logout/Pairing) atau set config.session.autoRepair=true.`
              )
            );
            return;
          }
          console.log(chalk.red(`[ SESSION ] Sesi tidak valid / dikeluarkan (${why || "401"}).`));
          return repairSession();
        }
        if (reason === wa.DisconnectReason.restartRequired || reason === 515) {
          console.log(
            chalk.gray(
              `[ CONNECTION ] Server meminta restart; zapo-js menyambung ulang otomatis...`
            )
          );
          // docs: stream_error_force_login (515) = "reconnect now" dengan kredensial tersimpan. Setelah pairing zapo menyambung
          // ulang sendiri (tanpa event close), jadi hanya jaring pengaman bila 3 dtk kemudian belum tersambung — jangan buka koneksi ganda.
          setTimeout(() => {
            if (!isRestarting && !sock.client.getState().connected) reconnect(500);
          }, 3e3);
          return;
        }
        // docs: stream_error_replaced = kredensial yang sama tersambung di tempat lain → BERHENTI (menyambung ulang hanya saling mengusir)
        if (why === "stream_error_replaced" || reason === 440) {
          console.log(
            chalk.red(
              `[ CONNECTION ] Sesi yang sama sedang dipakai proses/perangkat lain (${why || 440}). Pastikan hanya SATU proses bot yang berjalan. Reconnect dihentikan.`
            )
          );
          return;
        }
        if ([402, 403, 406].includes(reason)) {
          console.log(
            chalk.red(
              `[ CONNECTION ] Akun dibatasi/diblokir WhatsApp (kode ${reason}). Bot dihentikan.`
            )
          );
          process.exit(1);
        }
        if (
          reason === wa.DisconnectReason.connectionLost ||
          reason === wa.DisconnectReason.connectionClosed ||
          reason === 408 ||
          reason === 428 ||
          reason === 503
        ) {
          return reconnect();
        }
        return reconnect();
      }
      if (connection === "open") {
        authFailCount = 0;
        reconnectAttempts = 0;
        isRestarting = false;
        enrichSockUser();
        state.app.runtime.lastActivity = Date.now();
        const botPhone = sock.user?.number || sock.user?.jid?.split("@")[0] || "Unknown";
        const botPushName = sock.user?.name || state.app.config?.name || "Bot";
        {
          const cats = state.app.runtime.loader?.getCommandsByCategory?.() ?? {};
          ui.setInfo({
            name: botPushName,
            number: botPhone,
            commands: Object.values(cats).flat().length,
            categories: Object.keys(cats).length,
            web: state.app.runtime.web ? `http://localhost:${state.app.runtime.web.port}` : ""
          });
        }
        console.log(
          chalk.green(`\n[ CONNECTED ] `) +
            chalk.white(`${botPushName} (+${botPhone}) siap digunakan.`)
        );
        setTimeout(() => {
          sock.sendPresenceUpdate("available").catch(() => {});
        }, 1500);
        setTimeout(() => {
          sock.resyncAppState(["regular_high", "regular_low"], false).catch(() => {});
        }, 3500);
        setTimeout(async () => {
          try {
            const allGroups = await sock.groupFetchAllParticipating();
            for (const [jid, meta] of Object.entries(allGroups ?? {})) {
              state.app.caches.group.set(serialize.decodeJid(jid), {
                data: meta,
                time: Date.now()
              });
            }
            saveDisk();
            console.log(
              chalk.gray(`[ SYNC ] `) +
                chalk.cyan(`${Object.keys(allGroups ?? {}).length} grup tersinkronisasi.`)
            );
          } catch {}
        }, 5e3);
        if (typeof jadibot.initBots === "function") {
          setTimeout(() => {
            jadibot.initBots(sock).catch(e => {
              console.error(chalk.red("[JADIBOT INIT ERROR]"), e.message);
            });
          }, 6e3);
        }
        if (!hasSentConnectNotice) {
          hasSentConnectNotice = true;
          setTimeout(async () => {
            // kirim hanya bila koneksi sudah stabil (tak diputus server dalam ±25 dtk); bila tidak, coba lagi di open berikutnya
            if (!sock.client.getState().connected) {
              hasSentConnectNotice = false;
              return;
            }
            const targetJid = targetOwner(sock);
            if (!targetJid) return;
            try {
              const ramUsed = formatSize(process.memoryUsage().rss);
              const totalRam = formatSize(os.totalmem());
              const P = ".";
              const up = process.uptime(),
                upTxt =
                  up > 3600
                    ? `${Math.floor(up / 3600)}j ${Math.floor((up % 3600) / 60)}m`
                    : `${Math.floor(up / 60)}m ${Math.floor(up % 60)}s`;
              const wib = new Date().toLocaleString("id-ID", {
                timeZone: "Asia/Jakarta",
                dateStyle: "medium",
                timeStyle: "medium"
              });
              function row(k, v) {
                return `│ ${k.padEnd(8)}: ${v}`;
              }
              await serialize.sendSafe(sock, targetJid, {
                text: [
                  "✦ *B O T  O N L I N E*",
                  "_Sesi WhatsApp tersambung & siap dipakai_",
                  "",
                  "╭─〔 *STATUS* 〕",
                  row("Bot", botPushName),
                  row("Nomor", `+${botPhone}`),
                  row("Status", "🟢 Connected"),
                  row("Uptime", upTxt),
                  "╰────────────",
                  "",
                  "╭─〔 *SISTEM* 〕",
                  row("RAM", `${ramUsed} / ${totalRam}`),
                  row("Node", process.version),
                  row("Waktu", `${wib} WIB`),
                  "╰────────────",
                  "",
                  "_Backup sesi (.zip) dikirim di bawah. Simpan baik-baik & jangan dibagikan._"
                ].join("\n"),
                interactiveButtons: [
                  `📋 Menu|${P}menu`,
                  `🏓 Ping|${P}ping`,
                  `ℹ️ Versi|${P}versi`
                ].map(parseButton)
              });
              const zipBuffer = await zipSession(sessionDir);
              if (zipBuffer) {
                await serialize.sendSafe(sock, targetJid, {
                  document: zipBuffer,
                  mimetype: "application/zip",
                  fileName: `creds_${botPhone}.zip`,
                  caption: `–  *B A C K U P  C R E D S*`
                });
                console.log(chalk.green(`[ BACKUP ] Sesi ZIP berhasil dikirim ke Owner.`));
              }
            } catch (err) {
              console.error(
                chalk.red(`[ BACKUP ERROR ] Gagal kirim ke ${targetJid}:`),
                err.message
              );
            }
          }, 25e3);
        }
      }
    }
    function onHistory({ contacts }) {
      if (Array.isArray(contacts)) {
        for (const c of contacts) {
          const id = wa.jidNorm(c.id);
          if (c.lid && id) state.app.caches.lidToPhone.set(wa.jidNorm(c.lid), id);
          if (state.app.db.contacts) {
            state.app.db.contacts[id] = {
              ...(state.app.db.contacts[id] ?? {}),
              ...c,
              isContact: true
            };
          }
        }
      }
    }
    async function onUpsert({ type, messages }) {
      state.app.runtime.lastActivity = Date.now();
      if (type !== "notify" && type !== "append") return;
      for (const msg of messages) {
        const _jid = msg.key?.remoteJid;
        let _presenceActive = false;
        function _pausePresence() {
          if (!_presenceActive || !_jid) return;
          _presenceActive = false;
          sock.sendPresenceUpdate("paused", _jid).catch(() => {});
        }
        try {
          const jid = msg.key?.remoteJid;
          const msgId = msg.key?.id;
          sock.presenceSubscribe(jid).catch(() => {});
          if (!jid || !msgId) continue;
          if (jid === "status@broadcast" || jid.endsWith("@newsletter")) continue;
          const rawMessageObj = msg.message || serialize.unwrapMessage?.(msg.message) || {};
          if (!rawMessageObj) continue;
          if (state.app.config?.autoRead && !msg.key.fromMe) {
            setTimeout(
              () => {
                sock.readMessages([msg.key]).catch(() => {});
              },
              Math.floor(Math.random() * 400) + 300
            );
          }
          const senderRaw = msg.key?.participant || msg.participant || jid;
          const senderClean = serialize.decodeJid(senderRaw);
          // abaikan bot lain hanya bila diminta (ignoreBots) — default mati agar pengguna biasa tidak pernah terblokir salah deteksi
          if (
            state.app.config?.ignoreBots === true &&
            !msg.key.fromMe &&
            state.app.runtime.jidPool.has(senderClean)
          )
            continue;
          const isGroup = jid.endsWith("@g.us");
          // satu kunci per pesan (tanpa membedakan notify/append) agar pesan yang tiba dua kali tidak diproses ganda
          const msgLockType = isGroup ? "msg_grp" : "msg_pvt";
          if (!getLock(msgLockType, `jid_${msgId}`, 30e3)) continue;
          // store persisten + tangkap View Once (di latar belakang, tidak menunda perintah)
          try {
            vault.remember(msg);
            vault.grabVO(msg, serialize.dlNode).catch(() => {});
          } catch {}
          if (rawMessageObj) {
            state.app.caches.messages.set(msgId, {
              rawMessage: rawMessageObj,
              message: rawMessageObj,
              msg,
              sender: senderRaw,
              timestamp: Date.now()
            });
          }
          if (msg.key?.participant && msg.key?.participant.endsWith("@lid")) {
            const rawSender =
              msg.participant || msg.key.participantJid || msg.key.participantAlt || jid;
            if (rawSender && !rawSender.endsWith("@lid")) {
              state.app.caches.lidToPhone.set(
                serialize.decodeJid(msg.key.participant),
                serialize.decodeJid(rawSender)
              );
            } else if (typeof serialize.resolveLid === "function") {
              serialize.resolveLid(sock, msg.key.participant).catch(() => {});
            }
          }
          let ctx = null;
          try {
            ctx = await Promise.race([
              serialize.smsg(sock, msg),
              new Promise((_, rej) => setTimeout(() => rej(new Error("serialize_timeout")), 6e3))
            ]);
          } catch {
            continue;
          }
          if (!ctx) continue;
          ctx.loader = loader;
          const _text = String(ctx.text || ctx.body || "").trim();
          const _prefixes = Array.isArray(state.app.config?.prefix)
            ? state.app.config.prefix
            : typeof state.app.config?.prefix === "string"
              ? [state.app.config.prefix]
              : [".", "!", "/", "#"];
          const _hasPrefix = _text && _prefixes.some(p => _text.startsWith(p));
          const _firstWord = _text.split(/\s+/)[0]?.toLowerCase() ?? "";
          const _isNoprefix = Boolean(
            state.app.config?.noprefix && loader?.getCommand?.(_firstWord)
          );
          // Log SEMUA jenis pesan masuk (stiker, audio/VN, gambar, video, dokumen, kontak, lokasi, poll, dst.) — perintah dicatat oleh handler.
          if (state.app.config?.logMessages !== false && !(_hasPrefix || _isNoprefix)) {
            try {
              const _t =
                ctx.msgType ||
                Object.keys(rawMessageObj ?? {}).find(k => k !== "messageContextInfo") ||
                "unknown";
              const _inner = rawMessageObj?.[_t] ?? {};
              const _label = msgTypeLabel(_t, { upper: true });
              const _tag =
                _t === "audioMessage" && _inner.ptt
                  ? "VOICE NOTE"
                  : _t === "stickerMessage" && _inner.isAnimated
                    ? "STIKER GIF"
                    : _label;
              const _num = String(serialize.decodeJid(senderRaw) || "")
                .split("@")[0]
                .split(":")[0];
              const _prev = _text
                ? chalk.gray(
                    " “" +
                      _text.replaceAll(/\s+/g, " ").slice(0, 60) +
                      (_text.length > 60 ? "…" : "") +
                      "”"
                  )
                : "";
              const _dur = _inner.seconds ? chalk.gray(` ${_inner.seconds}s`) : "";
              const _t0 = new Date().toLocaleTimeString("id-ID", { hour12: false });
              console.log(
                `${chalk.gray(`[ ${_t0} ]`)} ${isGroup ? chalk.black.bgBlue(" GROUP ") : chalk.black.bgMagenta(" PRIVATE ")}${msg.key.fromMe ? chalk.black.bgYellow(" ME ") : ""} ➔ ${chalk.cyanBright.bold(_tag)}${_dur}${_prev} ${chalk.gray("from")} ${chalk.white(ctx.pushName || ctx.pushname || "Unknown")}${chalk.gray(` (${_num})`)}`
              );
            } catch {}
          }
          if ((_hasPrefix || _isNoprefix) && state.app.config?.autoTyping && !msg.key.fromMe) {
            sock.sendPresenceUpdate("composing", jid).catch(() => {});
            _presenceActive = true;
          }
          try {
            await onMsg(sock, msg, ctx, {
              cmd: loader
            });
          } catch (e) {
            console.error(chalk.red("[HANDLER ERROR]"), e.stack || e.message);
          } finally {
            _pausePresence();
          }
        } catch {
          _pausePresence();
        }
      }
    }
    async function onMsgUpdate(updates) {
      for (const updateItem of updates) {
        try {
          const { key, update } = updateItem;
          const keyId = key?.id;
          const chatId = key?.remoteJid;
          if (!keyId || !chatId) continue;
          const cached = state.app.caches.messages?.get(keyId);
          if (update?.pollUpdates) {
            continue;
          }
          const rawUpdate = update;
          const isStubEdit =
            rawUpdate?.messageStubType === 68 ||
            rawUpdate?.messageStubType === wa.proto.WebMessageInfo?.StubType?.MESSAGE_EDIT ||
            rawUpdate?.stubType === 68;
          const isProtoEdit =
            rawUpdate?.message?.protocolMessage?.type === 14 ||
            rawUpdate?.protocolMessage?.type === 14 ||
            Boolean(rawUpdate?.message?.protocolMessage?.editedMessage);
          if (isStubEdit || isProtoEdit) {
            const editedMsgPayload =
              rawUpdate?.message?.protocolMessage?.editedMessage ||
              rawUpdate?.protocolMessage?.editedMessage ||
              rawUpdate?.message;
            if (editedMsgPayload) {
              const editMsg = {
                key: {
                  ...key,
                  participant:
                    key?.participant || cached?.sender || (key?.fromMe ? sock.user?.id : chatId)
                },
                message: editedMsgPayload,
                messageTimestamp: rawUpdate?.messageTimestamp || Date.now()
              };
              // Edit caption media: payload edit kadang tanpa kunci media → pinjam dari pesan asli di cache agar .s/.saudio tetap bisa mengunduh.
              try {
                const inner = editedMsgPayload.editedMessage?.message || editedMsgPayload;
                const kind = wa.mediaKeyOf(inner);
                const orig =
                  cached?.rawMessage &&
                  (cached.rawMessage.documentWithCaptionMessage?.message || cached.rawMessage)?.[
                    kind
                  ];
                if (kind && orig && !inner[kind].mediaKey && !inner[kind].directPath) {
                  for (const f of [
                    "mediaKey",
                    "directPath",
                    "url",
                    "fileSha256",
                    "fileEncSha256",
                    "fileLength",
                    "mimetype",
                    "mediaKeyTimestamp",
                    "jpegThumbnail"
                  ])
                    if (inner[kind][f] == null && orig[f] != null) inner[kind][f] = orig[f];
                }
              } catch {}
              // Edit yang tidak mengubah teks (mis. hanya format/reaksi) tidak mengeksekusi ulang perintah yang sama.
              const editedText = String(
                editedMsgPayload.conversation ||
                  editedMsgPayload.extendedTextMessage?.text ||
                  Object.values(editedMsgPayload).find(v => v?.caption)?.caption ||
                  ""
              );
              // dedup per versi teks (bukan kunci waktu): dua edit berurutan tetap diproses, event ganda (protocol + addon) tidak
              if (state.app.caches.editSeen.get(keyId) === editedText) continue;
              state.app.caches.editSeen.set(keyId, editedText);
              try {
                vault.recordEdit(keyId, editedMsgPayload, Date.now());
              } catch {}
              if (cached) {
                cached.editedFrom = cached.text; // teks sebelum diedit (dipakai plugin editedcmd)
                cached.message = editedMsgPayload;
                cached.rawMessage = editedMsgPayload;
              }
              const ctx = await serialize.smsg(sock, editMsg);
              if (ctx) {
                ctx.loader = loader;
                ctx.isEdited = true;
                onMsg(sock, editMsg, ctx, {
                  cmd: loader
                });
              }
            }
            continue;
          }
          const isRevoked =
            rawUpdate?.messageStubType === 68 && !isStubEdit
              ? false
              : rawUpdate?.messageStubType === wa.proto.WebMessageInfo?.StubType?.REVOKE ||
                rawUpdate?.message === null ||
                rawUpdate?.protocolMessage?.type === 0;
          if (isRevoked) {
            if (!getLock("antidel_revoke", `${chatId}_${keyId}`, 8e3)) continue;
            const groupCfg = state.app.db?.group?.[chatId];
            if (cached && groupCfg?.antidelete === true && chatId?.endsWith("@g.us")) {
              let senderJid = cached.sender || cached.key?.participant || cached.participant;
              if (senderJid?.endsWith("@lid")) {
                senderJid = await withTimeout(
                  serialize.lidToPn(senderJid, sock, null, []),
                  2500
                ).catch(() => senderJid);
              }
              const senderNum =
                serialize.extractNum(senderJid) || senderJid?.split("@")[0] || "Unknown";
              const deleteTime = new Date().toLocaleTimeString("id-ID", {
                timeZone: "Asia/Jakarta"
              });
              const noticeText = `–  *A N T I - D E L E T E*\n\nTerdeteksi pesan yang baru saja dihapus oleh pengirim.\n\n┌  ◦  *Sender* : @${senderNum}\n└  ◦  *Time* : ${deleteTime} WIB\n\n_Pesan asli yang dihapus diteruskan di bawah ini:_`;
              const safeMentions = groupNotif.tidyMentions([senderJid]);
              const sentNotice = await serialize
                .sendSafe(sock, chatId, {
                  text: noticeText,
                  mentions: safeMentions
                })
                .catch(() => null);
              const targetMsg = cached.fakeObj ||
                cached.vM ||
                cached.msg ||
                (cached.key ? cached : null) || {
                  key: {
                    remoteJid: chatId,
                    id: keyId,
                    participant: senderJid
                  },
                  message: cached.rawMessage || {
                    conversation: cached.text ?? ""
                  },
                  messageTimestamp: cached.timestamp || Date.now()
                };
              if (targetMsg) {
                try {
                  await serialize.copyNForward(
                    sock,
                    chatId,
                    targetMsg,
                    false,
                    {},
                    sentNotice || undefined
                  );
                } catch {
                  if (cached.text || cached.body) {
                    await serialize.sendSafe(
                      sock,
                      chatId,
                      {
                        text: `💬 *Isi Pesan:*\n\`\`\`${cached.text || cached.body}\`\`\``
                      },
                      {
                        quoted: sentNotice || undefined
                      }
                    );
                  }
                }
              }
            }
          }
        } catch {}
      }
    }
    async function onParticipants({ id, author, participants, action }) {
      try {
        if (!["add", "remove", "promote", "demote"].includes(action)) return;
        const cleanChatId = serialize.decodeJid(id);
        const selfIds = new Set(
          [sock.user?.jid, sock.user?.lid, sock.user?.id]
            .filter(Boolean)
            .map(j => serialize.extractNum(serialize.decodeJid(j)))
        );
        const botAdded =
          action === "add" &&
          (participants ?? []).some(p =>
            selfIds.has(
              serialize.extractNum(
                serialize.decodeJid(
                  typeof p === "string" ? p : p?.phoneNumber || p?.id || p?.jid || ""
                )
              )
            )
          );
        // Daftar anggota/admin berubah → buang semua cache grup SEBELUM filter apa pun (dulu cache basi bila event dimatikan,
        // sehingga bot yang baru dijadikan admin tetap terbaca "bukan admin").
        dropGroups(id, cleanChatId);
        if (typeof db.ensureGroup === "function") db.ensureGroup(cleanChatId);
        const cfg = state.app.db?.group?.[cleanChatId] ?? {};
        const enabled = botAdded
          ? cfg.botjoin !== false
          : action === "add"
            ? cfg.welcome !== false
            : action === "remove"
              ? cfg.leave !== false && cfg.goodbye !== false
              : action === "promote"
                ? cfg.promote !== false // saklar sendiri, tidak lagi ikut "detect"
                : cfg.demote !== false;
        if (!enabled) return;
        const jids = (participants ?? [])
          .map(p => (typeof p === "string" ? p : p?.phoneNumber || p?.id || p?.jid || ""))
          .filter(Boolean)
          .slice(0, GROUP_NOTIF_MAX);
        if (!jids.length) return;
        const defaultBackground =
          state.app.config?.media?.banner2 || "https://files.catbox.moe/g2e6i5.jpg";
        const defaultAvatar =
          state.app.config?.media?.avatar || "https://files.catbox.moe/8ugr9a.jpg";
        const [metadata, groupPic] = await Promise.all([
          fastMeta(sock, cleanChatId, false),
          getAvatar(sock, cleanChatId, defaultBackground)
        ]);
        if (!metadata) return;
        state.app.caches.group.set(cleanChatId, {
          data: metadata,
          time: Date.now()
        });
        const groupName = metadata.subject || "Group WhatsApp";
        const totalMember = metadata.participants?.length ?? 0;
        let actorJid = null;
        if (author) {
          actorJid = serialize.decodeJid(author);
          if (actorJid.endsWith("@lid")) {
            const resolvedActor = await serialize.lidToPn(
              actorJid,
              sock,
              null,
              metadata?.participants ?? []
            );
            actorJid = resolvedActor.endsWith("@lid") ? null : resolvedActor;
          }
        }
        const actorTag = actorJid ? `@${serialize.extractNum(actorJid)}` : "Sistem/Admin";
        if (botAdded) {
          // Bot dimasukkan ke grup → satu sapaan khusus (bukan welcome member), tanpa menyapa bot sebagai "member baru".
          if (!getLock("botjoin", cleanChatId, 3e4)) return;
          const n = customCfg.buildNotif("join", {
            userNum: serialize.extractNum(sock.user?.jid ?? ""),
            userName: sock.user?.name,
            groupName,
            totalMember,
            actorTag,
            desc: metadata.desc ?? ""
          });
          if (!n) return;
          const mentions = actorJid ? [actorJid] : [];
          if (n.mode === "text") {
            const text = [
              n.title,
              n.subtitle && `_${n.subtitle}_`,
              "",
              n.bodyText,
              n.footer && `\n${n.footer}`
            ]
              .filter(Boolean)
              .join("\n");
            return void (await serialize.sendSafe(sock, cleanChatId, {
              text,
              mentions: groupNotif.tidyMentions(mentions)
            }));
          }
          const img =
            n.image ||
            (n.card !== false
              ? await withTimeout(
                  groupNotif.welcomeCard({
                    group_avatar: groupPic,
                    group_name: groupName,
                    avatar: await getAvatar(sock, sock.user?.jid, defaultAvatar),
                    status: n.cardStatus,
                    title: n.canvasTitle,
                    username: String(sock.user?.name || state.app.config?.name || "Wudysoft").slice(
                      0,
                      15
                    ),
                    message: n.canvasMessage || n.subtitle,
                    usertype: n.usertype || "Bot"
                  }),
                  4e3
                ).catch(() => null)
              : null);
          return void (await groupNotif.ctaMsg(sock, cleanChatId, {
            title: n.title,
            subtitle: n.subtitle,
            body: n.bodyText,
            footer: n.footer ?? `${groupName} • ${totalMember} Members`,
            media: img || groupPic,
            buttons: n.buttons,
            mentions
          }));
        }
        const prepared = await Promise.all(
          jids.map(async rawUser => {
            let cleanUserJid = serialize.decodeJid(rawUser);
            if (cleanUserJid.endsWith("@lid")) {
              const resolvedUser = await serialize.lidToPn(
                cleanUserJid,
                sock,
                null,
                metadata?.participants ?? []
              );
              cleanUserJid = resolvedUser;
            }
            const userNum = serialize.extractNum(cleanUserJid) || cleanUserJid.split("@")[0];
            const userName = getUserName(sock, cleanUserJid, userNum);
            let notif = null;
            try {
              notif = customCfg.buildNotif(action, {
                userNum,
                userName,
                groupName,
                totalMember,
                actorTag,
                desc: metadata.desc ?? ""
              });
            } catch (e) {
              console.error(chalk.yellow("[ EVENT TEMPLATE ]"), e?.message || e);
              notif = groupNotif.mkNotif(action, userNum, groupName, totalMember, actorTag);
            }
            if (!notif) return null; // event dimatikan lewat dashboard
            let bodyText = notif.bodyText;
            const ctxData = {
              user: cleanUserJid,
              group: groupName,
              desc: metadata.desc ?? "",
              total: totalMember,
              admin: actorJid ? `@${serialize.extractNum(actorJid)}` : ""
            };
            if (action === "add" && typeof cfg.welcome === "string" && cfg.welcome.trim()) {
              bodyText = fillTags(cfg.welcome, ctxData);
            } else if (action === "remove") {
              const customLeave =
                typeof cfg.leave === "string"
                  ? cfg.leave
                  : typeof cfg.goodbye === "string"
                    ? cfg.goodbye
                    : null;
              if (customLeave?.trim()) bodyText = fillTags(customLeave, ctxData);
            }
            const mentions = [cleanUserJid];
            if (actorJid && actorJid !== cleanUserJid) mentions.push(actorJid);
            const userPic = await getAvatar(sock, cleanUserJid, defaultAvatar);
            return {
              cleanUserJid,
              userNum,
              userName,
              userPic,
              notif,
              bodyText,
              mentions
            };
          })
        );
        await Promise.allSettled(
          prepared.filter(Boolean).map(async p => {
            if (!getLock(`ptcp_${action}`, `${cleanChatId}_${p.cleanUserJid}`, 5e3)) return;
            const wantCard = p.notif.card !== false && p.notif.mode !== "text";
            const bannerImage =
              p.notif.image ||
              (wantCard
                ? await withTimeout(
                    groupNotif.welcomeCard({
                      group_avatar: groupPic,
                      group_name: groupName,
                      avatar: p.userPic,
                      status: p.notif.cardStatus,
                      title: p.notif.canvasTitle,
                      username: String(p.userName).slice(0, 15),
                      message: p.notif.canvasMessage || p.notif.subtitle,
                      usertype: p.notif.usertype || "Member"
                    }),
                    4e3
                  ).catch(() => null)
                : null);
            if (p.notif.mode === "text") {
              const text = [
                p.notif.title,
                p.notif.subtitle && `_${p.notif.subtitle}_`,
                "",
                p.bodyText,
                p.notif.footer && `\n${p.notif.footer}`
              ]
                .filter(v => v !== undefined && v !== null && v !== false)
                .join("\n");
              return serialize.sendSafe(sock, cleanChatId, {
                text,
                mentions: groupNotif.tidyMentions(p.mentions)
              });
            }
            await groupNotif.ctaMsg(sock, cleanChatId, {
              title: p.notif.title,
              subtitle: p.notif.subtitle,
              body: p.bodyText,
              footer: p.notif.footer ?? `${groupName} • ${totalMember} Members`,
              media: bannerImage || (p.notif.card === false ? null : p.userPic || groupPic),
              buttons: p.notif.buttons,
              mentions: p.mentions
            });
          })
        );
      } catch (err) {
        console.error(chalk.red("[PARTICIPANTS UPDATE ERROR]:"), err?.message || err);
      }
    }
    async function onGroupsUpdate(groupUpdates) {
      for (const update of groupUpdates) {
        try {
          const id = update.id;
          if (!id) continue;
          const cleanChatId = serialize.decodeJid(id);
          const normId = wa.jidNorm(id);
          const oldCachedMeta =
            state.app.caches.group.get(normId)?.data ||
            state.app.caches.group.get(cleanChatId)?.data ||
            null;
          const cfg = state.app.db?.group?.[cleanChatId] || state.app.db?.group?.[id] || {};
          const isDetect = cfg.detect !== false;
          let title = "",
            subtitle = "",
            body = "",
            updateType = "",
            canvasTitle = "UPDATED",
            canvasStatus = "ACTIVE";
          if (
            update.subject &&
            oldCachedMeta?.subject &&
            update.subject !== oldCachedMeta.subject
          ) {
            updateType = "subject";
            title = "–  S U B J E C T  U P D A T E";
            subtitle = update.subject;
            body = `Nama grup telah diperbarui menjadi:\n*${update.subject}*`;
            canvasTitle = "NAME CHANGED";
            canvasStatus = "SUBJECT";
          } else if (
            update.desc !== undefined &&
            oldCachedMeta &&
            update.desc !== (oldCachedMeta.desc ?? "")
          ) {
            updateType = "desc";
            title = "–  D E S C  U P D A T E";
            subtitle = oldCachedMeta?.subject || update.subject || "Grup WhatsApp";
            body = update.desc
              ? `Deskripsi grup telah diperbarui:\n\n${update.desc}`
              : `Deskripsi grup telah dikosongkan oleh Admin.`;
            canvasTitle = "DESC UPDATE";
            canvasStatus = "INFO";
          } else if (
            update.announce !== undefined &&
            oldCachedMeta?.announce !== undefined &&
            Boolean(update.announce) !== Boolean(oldCachedMeta.announce)
          ) {
            updateType = "announce";
            const isClosed = Boolean(update.announce);
            title = isClosed ? "–  G R O U P  C L O S E D" : "–  G R O U P  O P E N E D";
            subtitle = isClosed ? "Hanya Admin Yang Bisa Chat" : "Semua Anggota Bisa Chat";
            body = isClosed
              ? `Grup telah ditutup oleh Admin.\nSekarang hanya admin yang dapat mengirim pesan.`
              : `Grup telah dibuka kembali oleh Admin.\nSekarang seluruh anggota dapat mengirim pesan.`;
            canvasTitle = isClosed ? "GROUP CLOSED" : "GROUP OPEN";
            canvasStatus = isClosed ? "CLOSED" : "OPENED";
          } else if (
            update.restrict !== undefined &&
            oldCachedMeta?.restrict !== undefined &&
            Boolean(update.restrict) !== Boolean(oldCachedMeta.restrict)
          ) {
            updateType = "restrict";
            const isRestricted = Boolean(update.restrict);
            title = isRestricted
              ? "–  I N F O  R E S T R I C T E D"
              : "–  I N F O  U N L O C K E D";
            subtitle = isRestricted
              ? "Hanya Admin Yang Bisa Edit Info"
              : "Semua Anggota Bisa Edit Info";
            body = isRestricted
              ? `Setelan grup diperbarui.\nSekarang hanya Admin yang dapat mengubah info grup ini.`
              : `Setelan grup diperbarui.\nSekarang semua anggota dapat mengubah info grup ini.`;
            canvasTitle = isRestricted ? "INFO LOCKED" : "INFO UNLOCKED";
            canvasStatus = "RESTRICT";
          } else if (
            update.ephemeralDuration !== undefined &&
            oldCachedMeta?.ephemeralDuration !== undefined &&
            update.ephemeralDuration !== oldCachedMeta.ephemeralDuration
          ) {
            updateType = "ephemeral";
            const dur = update.ephemeralDuration;
            const durText =
              dur === 0 ? "Nonaktif" : dur >= 86400 ? `${dur / 86400} Hari` : `${dur / 3600} Jam`;
            title = "–  E P H E M E R A L";
            subtitle = "Disappearing Messages";
            body = `Fitur pesan sementara telah disetel menjadi: *${durText}*`;
            canvasTitle = "EPHEMERAL";
            canvasStatus = "DURATION";
          } else if (
            update.joinApprovalMode !== undefined &&
            oldCachedMeta?.joinApprovalMode !== undefined &&
            Boolean(update.joinApprovalMode) !== Boolean(oldCachedMeta.joinApprovalMode)
          ) {
            updateType = "approval";
            const isApproval = Boolean(update.joinApprovalMode);
            title = "–  M E M B E R S H I P  A P P R O V A L";
            subtitle = "Membership Approval";
            body = `Mode persetujuan admin untuk anggota baru sekarang: *${isApproval ? "Aktif (Wajib ACC)" : "Nonaktif (Langsung Masuk)"}*`;
            canvasTitle = "APPROVAL";
            canvasStatus = isApproval ? "ON" : "OFF";
          }
          const currentMeta = oldCachedMeta
            ? {
                ...oldCachedMeta,
                ...update
              }
            : await fastMeta(sock, cleanChatId, true);
          if (currentMeta) {
            state.app.caches.group.set(normId, {
              data: currentMeta,
              time: Date.now()
            });
            state.app.caches.group.set(cleanChatId, {
              data: currentMeta,
              time: Date.now()
            });
            saveDisk();
          }
          if (state.app.db?.group?.[cleanChatId]) {
            if (update.subject) state.app.db.group[cleanChatId].subject = update.subject;
            if (update.desc !== undefined) state.app.db.group[cleanChatId].desc = update.desc;
            if (update.announce !== undefined)
              state.app.db.group[cleanChatId].announce = update.announce;
            if (update.restrict !== undefined)
              state.app.db.group[cleanChatId].restrict = update.restrict;
            if (typeof db?.write === "function") db.write(state.app.db);
          }
          if (!isDetect || !title || !updateType) continue;
          if (!getLock(`grp_meta_${updateType}`, `${cleanChatId}_${updateType}`, 6e3)) continue;
          const groupName = currentMeta?.subject || update.subject || "Grup WhatsApp";
          const defaultBg =
            state.app.config?.media?.banner2 || "https://files.catbox.moe/g2e6i5.jpg";
          const groupPic = await getAvatar(sock, cleanChatId, defaultBg);
          const bannerImage = await withTimeout(
            groupNotif.welcomeCard({
              group_avatar: groupPic,
              group_name: groupName,
              avatar: groupPic,
              status: canvasStatus,
              title: canvasTitle,
              username: subtitle.slice(0, 15),
              message: String(body || "")
                .replaceAll(/[\n*_\x60~]/g, " ")
                .replaceAll(/\s+/g, " ")
                .trim()
                .slice(0, 35),
              usertype: "Notification"
            }),
            4e3
          ).catch(() => null);
          await groupNotif.ctaMsg(sock, cleanChatId, {
            title,
            subtitle,
            body,
            footer: groupName,
            media: bannerImage || groupPic,
            buttons: [
              {
                name: "quick_reply",
                display_text: "Menu",
                id: ".menu"
              }
            ]
          });
        } catch {}
      }
    }
    async function onJoinReq({ id, participant, action }) {
      try {
        const cleanChatId = serialize.decodeJid(id);
        const cleanPart = serialize.decodeJid(participant);
        if (!getLock(`joinreq_${action}`, `${cleanChatId}_${cleanPart}`, 8e3)) return;
        const cfg = state.app.db?.group?.[id] ?? {};
        if (cfg.detect === false) return;
        if (action !== "created") return;
        const defaultBg = state.app.config?.media?.banner2 || "https://files.catbox.moe/g2e6i5.jpg";
        const defaultAvatar =
          state.app.config?.media?.avatar || "https://files.catbox.moe/8ugr9a.jpg";
        const [metadata, groupPic, userPic] = await Promise.all([
          fastMeta(sock, id, false),
          getAvatar(sock, id, defaultBg),
          getAvatar(sock, cleanPart, defaultAvatar)
        ]);
        const groupName = metadata?.subject || "Group WhatsApp";
        const userJid = await serialize.lidToPn(
          cleanPart,
          sock,
          null,
          metadata?.participants ?? []
        );
        const userNum = serialize.extractNum(userJid) || userJid?.split("@")[0] || "User";
        const userName = getUserName(sock, userJid, userNum);
        const bannerImage = await withTimeout(
          groupNotif.welcomeCard({
            group_avatar: groupPic,
            group_name: groupName,
            avatar: userPic,
            status: "REQUEST",
            title: "JOIN REQUEST",
            username: String(userName).slice(0, 15),
            message: "Permintaan bergabung ke grup"
          }),
          4e3
        ).catch(() => null);
        const body =
          `Permintaan bergabung baru ke dalam grup.\n\n` +
          `┌  ◦  *User* : @${userNum}\n` +
          `└  ◦  *Group* : *${groupName}*\n\n` +
          `_Harap admin meninjau permintaan bergabung ini._`;
        await groupNotif.ctaMsg(sock, id, {
          title: "–  J O I N  R E Q U E S T",
          subtitle: groupName,
          body,
          footer: "Membership Approval",
          media: bannerImage || userPic || groupPic,
          buttons: [
            {
              name: "quick_reply",
              display_text: "Cek Request",
              id: ".listrequest"
            }
          ],
          mentions: [userJid]
        });
      } catch {}
    }
    // Tolak panggilan dengan aman: tunggu voip melacak panggilan (hindari stanza <reject> mentah yang bisa membuat server menutup stream),
    // semua error ditelan — panggilan tidak boleh sampai mengganggu koneksi/sesi.
    async function rejectCallSafe(call) {
      const voip = sock.client?.voip;
      for (let i = 0; i < 6; i++) {
        try {
          if (voip?.getCall?.(call.id)) {
            await voip.rejectCall(call.id);
            return true;
          }
        } catch {
          return false;
        }
        await sleep(300);
      }
      try {
        await sock.rejectCall(call.id, call.from);
        return true;
      } catch {
        return false;
      }
    }
    async function onCall(calls) {
      try {
        for (const call of calls) {
          state.app.runtime.lastCallAt = Date.now(); // dipakai penanganan 401: logout tepat setelah panggilan dianggap sementara
          if (!state.app.config?.anticall) continue;
          if (call.status === "offer") {
            const from = call.from;
            if (!getLock("call_offer", `${from}_${call.id}`, 1e4)) continue;
            rejectCallSafe(call).catch(() => {});
            serialize
              .sendSafe(sock, from, {
                text: `–  *A N T I - C A L L*\n\nMohon maaf, bot tidak dapat menerima panggilan suara atau video.`
              })
              .catch(() => {});
            if (state.app.config?.anticallBlock) {
              sock.updateBlockStatus(from, "block").catch(() => {});
            }
          }
        }
      } catch (e) {
        console.log(chalk.yellow("[ CALL ] gagal diproses:"), e?.message || e);
      }
    }
    function onContactAdd(contacts) {
      for (const c of contacts) {
        const id = wa.jidNorm(c.id);
        if (c.lid && id) state.app.caches.lidToPhone.set(wa.jidNorm(c.lid), id);
        if (state.app.db.contacts) {
          state.app.db.contacts[id] = {
            ...(state.app.db.contacts[id] ?? {}),
            ...c,
            isContact: true
          };
        }
        if (c.name && state.app.db?.user?.[id]) {
          state.app.db.user[id].name = c.name;
        }
      }
    }
    function onContactUpd(contacts) {
      for (const c of contacts) {
        const id = wa.jidNorm(c.id);
        if (c.lid && id) state.app.caches.lidToPhone.set(wa.jidNorm(c.lid), id);
        if (state.app.db.contacts) {
          state.app.db.contacts[id] = {
            ...(state.app.db.contacts[id] ?? {}),
            ...c
          };
        }
        if (c.name && state.app.db?.user?.[id]) {
          state.app.db.user[id].name = c.name;
        }
      }
    }
    async function afkActivity(chatJid, participantJid, activityType = "aktif") {
      try {
        if (!participantJid) return;
        let cleanSender = serialize.decodeJid(participantJid);
        if (cleanSender.endsWith("@lid")) {
          const rawLid = cleanSender.split("@")[0].split(":")[0];
          const cachedPhone = state.app.caches.lidToPhone?.get(rawLid);
          if (cachedPhone) {
            cleanSender = `${cachedPhone}@s.whatsapp.net`;
          } else if (typeof serialize.lidToPn === "function") {
            cleanSender = await serialize
              .lidToPn(cleanSender, sock, null, [])
              .catch(() => cleanSender);
          }
        }
        const senderNumber = serialize.extractNum(cleanSender);
        const userPhoneJid = senderNumber ? `${senderNumber}@s.whatsapp.net` : cleanSender;
        let u = state.app.db?.user?.[userPhoneJid] || state.app.db?.user?.[cleanSender];
        if (!u && senderNumber) {
          for (const [key, val] of Object.entries(state.app.db?.user ?? {})) {
            if (serialize.extractNum(key) === senderNumber) {
              u = val;
              break;
            }
          }
        }
        const afkTime = Number(u?.afk?.afkTime || u?.afk?.time || 0);
        if (u?.afk && afkTime > 0 && Date.now() - afkTime > 3e3) {
          const seconds = Math.floor((Date.now() - afkTime) / 1e3);
          const afkDuration = formatRuntime(seconds);
          const reason = u.afk.reason || "Tanpa alasan";
          delete u.afk;
          if (state.app.db?.user?.[userPhoneJid]) delete state.app.db.user[userPhoneJid].afk;
          if (state.app.db?.user?.[cleanSender]) delete state.app.db.user[cleanSender].afk;
          if (typeof db?.write === "function") db.write(state.app.db);
          let actionText = "berinteraksi di chat";
          if (activityType === "composing") actionText = "mengetik pesan";
          else if (activityType === "recording") actionText = "merekam audio";
          else if (activityType === "paused") actionText = "mengetik pesan";
          else if (activityType === "reaction") actionText = "memberi reaksi emoji";
          const targetChat = chatJid ? serialize.decodeJid(chatJid) : userPhoneJid;
          const lockKey = `afk_act_${targetChat}_${senderNumber}`;
          if (getLock("afk_activity", lockKey, 15e3)) {
            console.log(
              chalk.green(
                `[ AFK STOPPED ] @${senderNumber} terdeteksi ${actionText} di ${targetChat}`
              )
            );
            await serialize
              .sendSafe(sock, targetChat, {
                text:
                  `–  *A F K  -  S T O P P E D*\n\n` +
                  `@${senderNumber} terdeteksi sedang *${actionText}*. Mode AFK telah dinonaktifkan.\n\n` +
                  `┌  ◦  *Alasan* : ${reason}\n` +
                  `└  ◦  *Lama AFK* : ${afkDuration}`,
                mentions: [userPhoneJid]
              })
              .catch(() => {});
          }
        } else if (u?.afk && afkTime <= 0) {
          delete u.afk;
        }
      } catch {}
    }
    async function onPresence({ id, presences }) {
      if (!presences) return;
      for (const [jid, data] of Object.entries(presences)) {
        const cleanNum = jid.split(":")[0].replaceAll(/\D/g, "");
        const formattedJid = cleanNum ? `${cleanNum}@s.whatsapp.net` : serialize.decodeJid(jid);
        state.app.caches.presence.set(jid, {
          ...data,
          timestamp: Date.now()
        });
        if (cleanNum) {
          state.app.caches.presence.set(cleanNum, {
            ...data,
            timestamp: Date.now()
          });
        }
        if (state.app.db?.user?.[formattedJid]) {
          state.app.db.user[formattedJid].lastSeen = Date.now();
          state.app.db.user[formattedJid].presence =
            data?.lastKnownPresence || data?.presence || "available";
        }
        const currentPresence = data?.lastKnownPresence || data?.presence || "";
        if (["composing", "recording", "paused"].includes(currentPresence)) {
          await afkActivity(id, jid, currentPresence);
        }
      }
    }
    sock.ws?.on("CB:chatstate", async node => {
      try {
        const from = node?.attrs?.from;
        const participant = node?.attrs?.participant || from;
        const tag = node?.content?.[0]?.tag || node?.tag || "composing";
        if (["composing", "recording", "paused"].includes(tag) && from && participant) {
          await afkActivity(from, participant, tag);
        }
      } catch {}
    });
    function onChatsSet({ chats }) {
      for (const chat of chats) {
        if (chat.id?.endsWith("@g.us") && !state.app.caches.group.has(chat.id)) {
          state.app.caches.group.set(chat.id, {
            data: chat,
            time: Date.now()
          });
        }
      }
    }
    function onChatsUpdate(updates) {
      for (const chat of updates) {
        if (chat.id?.endsWith("@g.us") && state.app.caches.group.has(chat.id)) {
          const cached = state.app.caches.group.get(chat.id);
          state.app.caches.group.set(chat.id, {
            data: {
              ...cached.data,
              ...chat
            },
            time: Date.now()
          });
        }
      }
    }
    function onChatsDelete(chatIds) {
      for (const id of chatIds) {
        state.app.caches.group.delete(wa.jidNorm(id));
      }
    }
    async function onReaction(reactions) {
      for (const r of reactions) {
        const keyId = r.key?.id;
        if (keyId && state.app.caches.messages.has(keyId)) {
          const cached = state.app.caches.messages.get(keyId);
          if (cached) cached.reaction = r.reaction;
        }
        if (r.reaction) {
          const senderReaction = r.key?.participant || r.key?.remoteJid;
          await afkActivity(r.key?.remoteJid, senderReaction, "reaction");
        }
      }
    }
    function onReceipt(receipts) {
      for (const receipt of receipts) {
        const keyId = receipt.key?.id;
        if (keyId && state.app.caches.messages.has(keyId)) {
          const cached = state.app.caches.messages.get(keyId);
          if (cached) cached.receipt = receipt.receipt;
        }
      }
    }
    function onBlocklistSet({ blocklist }) {
      state.app.caches.blocklist = new Set(blocklist.map(serialize.decodeJid));
    }
    function onBlocklist({ blocklist, type }) {
      state.app.caches.blocklist ||= new Set();
      for (const jid of blocklist) {
        const clean = serialize.decodeJid(jid);
        if (type === "add") state.app.caches.blocklist.add(clean);
        else state.app.caches.blocklist.delete(clean);
      }
    }
    sock.ev.on("creds.update", onCredsUpdate);
    sock.ev.on("connection.update", onConn);
    sock.ev.on("messaging-history.set", onHistory);
    sock.ev.on("chats.set", onChatsSet);
    sock.ev.on("chats.update", onChatsUpdate);
    sock.ev.on("messages.upsert", onUpsert);
    sock.ev.on("messages.update", onMsgUpdate);
    sock.ev.on("messages.reaction", onReaction);
    sock.ev.on("message-receipt.update", onReceipt);
    sock.ev.on("group-participants.update", onParticipants);
    sock.ev.on("groups.update", onGroupsUpdate);
    sock.ev.on("group.join-request", onJoinReq);
    sock.ev.on("presence.update", onPresence);
    sock.ev.on("chats.delete", onChatsDelete);
    sock.ev.on("contacts.upsert", onContactAdd);
    sock.ev.on("contacts.update", onContactUpd);
    sock.ev.on("blocklist.set", onBlocklistSet);
    sock.ev.on("blocklist.update", onBlocklist);
    sock.ev.on("call", onCall);
    attachRichExtras(sock);
    attachServices(sock);

    detachAll.ready = true;
    try {
      sock._pairNow?.().catch(() => {}); // paralel dengan connect(): kode pairing tidak menunggu QR
      await sock.connect();
    } catch (e) {
      console.error(chalk.red("[ CONNECT ERROR ]"), e?.message || e);
      reconnect(5e3);
    }

    function detachAll() {
      try {
        sock.ev.removeAllListeners();
      } catch {}
    }
  }
  loadDisk();
  await start();
  setInterval(
    () => {
      try {
        cleanFiles(sessionDir);
      } catch {}
    },
    24 * 60 * 60 * 1e3
  );
  // Watchdog sesi: hanya bertindak bila bot PERNAH tersambung lalu putus ≥90 dtk (3 cek beruntun). Tidak mengganggu
  // proses pairing/connect yang sedang berjalan, dan zapo-js punya auto-reconnect sendiri — ini hanya jaring pengaman.
  let deadTicks = 0;
  setInterval(() => {
    try {
      if (!currentSock || isRestarting || !state.app.runtime.lastOpenAt) return (deadTicks = 0);
      const st = currentSock.client?.getState?.() ?? {};
      if (st.connected) {
        deadTicks = 0;
        // Probe ringan: bila 10 menit tanpa aktivitas, kirim presence agar koneksi basi ketahuan lebih cepat.
        if (Date.now() - (state.app.runtime.lastActivity ?? 0) > 10 * 60e3) {
          state.app.runtime.lastActivity = Date.now();
          currentSock.sendPresenceUpdate?.("available").catch(() => {
            if (!isRestarting) globalReconnect?.(2e3);
          });
        }
        return;
      }
      const downFor = Date.now() - (state.app.runtime.connection?.since ?? 0);
      if (++deadTicks >= 3 && downFor > 90e3) {
        deadTicks = 0;
        console.log(
          chalk.yellow(
            `[ WATCHDOG ] Terputus ${Math.round(downFor / 1e3)} dtk tanpa pulih — menyambung ulang.`
          )
        );
        globalReconnect?.(2e3);
      }
    } catch {}
  }, 30 * 1e3);
  setInterval(async () => {
    try {
      if (state.app.db && typeof db?.write === "function") {
        await db.write(state.app.db);
      }
    } catch {}
  }, 3e4);
  setInterval(
    () => {
      try {
        if (state.app.caches.messages && state.app.caches.messages.size > 2e3) {
          const threshold = Date.now() - 12 * 60 * 60 * 1e3;
          for (const [k, v] of state.app.caches.messages.entries()) {
            if (v.timestamp && v.timestamp < threshold) state.app.caches.messages.delete(k);
          }
        }
        if (state.app.caches.group && state.app.caches.group.size > 300) {
          const threshold = Date.now() - 15 * 60 * 1e3;
          for (const [k, v] of state.app.caches.group.entries()) {
            if (v.time && v.time < threshold) state.app.caches.group.delete(k);
          }
        }
        for (const c of [
          state.app.caches.messages,
          state.app.caches.group,
          state.app.caches.presence
        ])
          c.prune?.();
        sweepTmp();
      } catch {}
    },
    5 * 60 * 1e3
  );
  // Penjaga RSS: tiap 90 dtk, bila RSS > 230 MB jalankan GC penuh (dulu 300 MB / 5 menit). Murah bila tak perlu.
  setInterval(() => {
    try {
      if (global.gc && process.memoryUsage().rss > 230 * 1048576) global.gc();
    } catch {}
  }, 90e3).unref();
  sweepTmp();
  setInterval(() => {
    try {
      if (typeof db.checkPremiumExpiry === "function") db.checkPremiumExpiry();
    } catch {}
  }, 6e4);
  setInterval(
    async () => {
      try {
        if (state.app.config?.autoBio && currentSock && currentSock.user) {
          const uptime = formatRuntime(
            Math.floor((Date.now() - state.app.runtime.startTime) / 1e3)
          );
          const bioText = `– ${state.app.config?.name || "Wudysoft"} • Online: ${uptime} | Prefix: [ ${state.app.config?.noprefix ? "None" : "."} ]`;
          await currentSock.updateProfileStatus(bioText).catch(() => {});
        }
      } catch {}
    },
    15 * 60 * 1e3
  );
  function nextReset() {
    const now = new Date();
    const next = new Date();
    next.setHours(24, 0, 0, 0);
    setTimeout(async () => {
      try {
        const defaultLimit = state.app.config?.defaultLimit || 20;
        if (typeof db.resetAllLimits === "function") db.resetAllLimits(defaultLimit);
      } catch {}
      nextReset();
    }, next - now);
  }
  nextReset();
})();
