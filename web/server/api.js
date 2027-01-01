import fs from "node:fs";
import { PARTS as COMBO_PARTS, getCombo, applyCombo } from "@/ui/compose.js";
import { cleanLayout } from "@/ui/menu-layout.js";
import dbSvc from "@/db/index.js";
import * as apiDiscovery from "@/api/api-discovery.js";
import * as apiLearn from "@/api/api-learn.js";
import { similarityProvider } from "@/helper/similarity.js";
import { createRequire as _cr } from "node:module";
import {
  PACKS,
  SHAPES,
  SETS,
  allPacks,
  customPacks,
  deletePack,
  resolvePack,
  activePack,
  applyPack,
  packSummary,
  saveCurrentPack,
  savePack
} from "@/ui/template-pack.js";
import * as msglogSvc from "@/services/msglog.js";
import os from "node:os";
import path from "node:path";
import { Jimp } from "jimp";
import QRCode from "qrcode";
import * as jadibot from "@/client/jadibot.js";
import * as custom from "@/core/custom.js";
import { app } from "@/core/state.js";
import * as tools from "@/helper/utils/tools.js";
import * as antilink from "@/core/antilink.js";
import * as protect from "@/core/protect.js";
import { saveDB } from "@/helper/utils/util.js";
import dbStore from "@/db/index.js";
import * as vault from "@/db/vault.js";
import * as compress from "@/media/compress.js";
import * as logger from "@/ui/console.js";
import { previewMenu } from "@/ui/menu.js";
import {
  RAKIT_PARTS,
  getRakit,
  setRakit,
  rakitGroups,
  rakitText,
  getMenuText,
  setMenuText
} from "@/ui/rakit.js";
import {
  CARD_THEMES,
  CARD_FRAMES,
  CARD_STYLES,
  getGameCard,
  setGameCard,
  gameCardCss,
  gameCardSummary
} from "@/ui/game-card.js";
import { OFFER_PRESETS, getOffer, setOffer } from "@/ui/offer.js";
import * as style from "@/ui/style.js";
import { BAR_STYLES } from "@/ui/status.js";
import { DATA } from "@/core/paths.js";

const SETTINGS_FILE = path.join(DATA, "runtime-settings.json");

const BTN_MODES = ["split", "body", "footer"];

const TOGGLES = {
  anticall: "Tolak panggilan masuk otomatis",
  anticallBlock: "Blokir penelepon (anticall)",
  voipAutoAnswer: "Jawab panggilan 1:1 otomatis (jika anticall mati)",
  autoRead: "Tandai pesan dibaca otomatis",
  autoTyping: "Indikator mengetik otomatis",
  autoBio: "Update bio otomatis",
  logMessages: "Catat semua jenis pesan masuk di log (stiker, audio, gambar, dll.)",
  self: "Mode self (hanya owner & akun bot sendiri)",
  maintenance: "Mode maintenance",
  noprefix: "Perintah tanpa prefix",
  antiBot: "Anti bot"
};

const TOGGLE_HELP = {
  anticall: "Panggilan masuk langsung ditolak.",
  anticallBlock: "Penelepon juga diblokir. Berlaku jika tolak panggilan aktif.",
  voipAutoAnswer: "Bot mengangkat panggilan pribadi.",
  autoRead: "Pengirim melihat pesannya sudah dibaca.",
  autoTyping: "Tampil “sedang mengetik…” sebelum membalas.",
  autoBio: "Info/bio akun diperbarui berkala dengan lama bot aktif.",
  logMessages: "Matikan jika log terlalu ramai.",
  self: "Orang lain tidak dilayani.",
  maintenance: "Pengguna diberi tahu bot sedang diperbaiki.",
  noprefix: "Cukup ketik “menu” tanpa titik.",
  antiBot: "Pesan dari bot lain diabaikan."
};

/* ---------- statistik (riwayat 5 menit @5 dtk) ---------- */
const HIST_MAX = 60,
  history = [],
  logTotals = { info: 0, ok: 0, warn: 0, error: 0 };

const PAIR_FILE = path.join(DATA, "pairing-number.txt");

/* ---------- users ---------- */
const MAX_TS = Number.MAX_SAFE_INTEGER;

const USER_ID_RE = /^\d{5,20}@(s\.whatsapp\.net|lid)$/;

const KNOWN_USER_KEYS = new Set([
  "name",
  "pushName",
  "ownerAcces",
  "registered",
  "registeredAt",
  "banned",
  "banReason",
  "premium",
  "limit",
  "hits",
  "level",
  "exp",
  "hp",
  "hpMax",
  "mana",
  "manaMax",
  "atk",
  "def",
  "money",
  "mcoin",
  "equipped",
  "inventory",
  "cooldown",
  "createdAt"
]);

/* ---------- kirim pesan: SEMUA jenis, tanpa filter ---------- */
// body: { to, type, text, caption, url | data(base64) | dataUrl, mimetype, fileName, ptt, viewOnce, gif,
//         latitude, longitude, name, address, contacts:[{name,number}], poll:{name,options,selectableCount},
//         react:{id, emoji, fromMe, participant}, raw:{…proto.IMessage}, quoted:{id,fromMe,participant,text}, mentions:[…] }
// type: auto | text | image | video | audio | voice | sticker | document | ptv | location | contact | poll | react | raw
const MIME_BY_EXT = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  gif: "image/gif",
  webp: "image/webp",
  mp4: "video/mp4",
  mkv: "video/x-matroska",
  webm: "video/webm",
  mov: "video/quicktime",
  mp3: "audio/mpeg",
  ogg: "audio/ogg; codecs=opus",
  opus: "audio/ogg; codecs=opus",
  m4a: "audio/mp4",
  wav: "audio/wav",
  pdf: "application/pdf"
};

const PRIVACY_SPEC = {
  lastSeen: ["all", "contacts", "contact_blacklist", "none"],
  profilePicture: ["all", "contacts", "contact_blacklist", "none"],
  about: ["all", "contacts", "contact_blacklist", "none"],
  online: ["all", "match_last_seen"],
  readReceipts: ["all", "none"],
  groupAdd: ["all", "contacts", "contact_blacklist"],
  callAdd: ["all", "known", "contacts"],
  messages: ["all", "contacts"]
};

/* ---------- kelola grup: detail, anggota, edit, foto, kick ---------- */
const GROUP_ID_RE = /^[\d-]+@g\.us$/;

const ROLE_RANK = { superadmin: 0, admin: 1, member: 2 };

const MEMBER_ACTIONS = { kick: "remove", promote: "promote", demote: "demote" };

/* ---------- util ---------- */
let zapoVersion = null;

let bucket = { info: 0, ok: 0, warn: 0, error: 0 },
  sampler = null,
  lastCpu = process.cpuUsage(),
  lastT = Date.now();

/* ---------- groups ---------- */
let liveGroups = { at: 0, list: [] };

// Handler API dashboard. Semua fungsi menerima ({ req, url, params, body, query }) dan mengembalikan objek JSON
// (atau melempar HttpError). Tidak ada rahasia (token, kunci sesi) yang dikembalikan.

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function bad(m, s = 400) {
  throw new HttpError(s, m);
}

function sock() {
  return app.runtime.mainSock;
}

function digits(v) {
  return String(v ?? "").replaceAll(/\D/g, "");
}

function getZapoVersion() {
  if (zapoVersion) return zapoVersion;
  try {
    zapoVersion = JSON.parse(
      fs.readFileSync(path.resolve("node_modules/zapo-js/package.json"), "utf-8")
    ).version;
  } catch {
    zapoVersion = "?";
  }
  return zapoVersion;
}

function uniqueCommands() {
  const map = app.runtime.loader?.commandMap;
  return map ? [...new Set(map.values())] : [];
}

function loadSettings() {
  try {
    const saved = JSON.parse(fs.readFileSync(SETTINGS_FILE, "utf-8"));
    for (const [k, v] of Object.entries(saved))
      if (k in TOGGLES && typeof v === "boolean" && app.config) app.config[k] = v;
    if (app.config) {
      if (BTN_MODES.includes(saved.buttonText)) app.config.buttonText = saved.buttonText;
      if (saved.buttonTextCmd && typeof saved.buttonTextCmd === "object")
        app.config.buttonTextCmd = saved.buttonTextCmd;
    }
  } catch {}
}

function saveSetting(key, value) {
  let saved = {};
  try {
    saved = JSON.parse(fs.readFileSync(SETTINGS_FILE, "utf-8"));
  } catch {}
  saved[key] = value;
  fs.mkdirSync(path.dirname(SETTINGS_FILE), { recursive: true });
  fs.writeFileSync(SETTINGS_FILE, JSON.stringify(saved, null, 2));
}

/* ---------- status ---------- */
function status() {
  const s = sock();
  const jb = jadibot.subBots();
  const mem = process.memoryUsage();
  return {
    bot: {
      name: app.config?.name,
      version: app.config?.version,
      owner: (app.config?.owner ?? []).length
    },
    connection: app.runtime.connection,
    user: s?.user ? { id: s.user.jid || s.user.id, name: s.user.name } : null,
    registered: app.runtime.pairing.registered,
    uptimeSec: Math.floor(process.uptime()),
    botUptimeSec: Math.floor((Date.now() - app.runtime.startTime) / 1000),
    memory: {
      rss: mem.rss,
      heapUsed: mem.heapUsed,
      heapTotal: mem.heapTotal,
      systemTotal: os.totalmem(),
      systemFree: os.freemem()
    },
    load: os.loadavg(),
    system: {
      node: process.version,
      platform: `${os.platform()} ${os.arch()}`,
      pid: process.pid,
      cpus: os.cpus().length
    },
    counts: {
      commands: uniqueCommands().length,
      users: Object.keys(app.db?.user ?? {}).length,
      groups: Object.keys(app.db?.group ?? {}).length,
      jadibot: jb.length,
      jadibotOnline: jb.filter(b => b.status === "ONLINE").length
    },
    zapo: { version: getZapoVersion(), voip: Boolean(s?.client?.voip) },
    db: dbStore.status?.() || { mode: "off", pending: false },
    calls: {
      anticall: Boolean(app.config?.anticall),
      block: Boolean(app.config?.anticallBlock),
      lastCallAt: app.runtime.lastCallAt ?? null
    },
    login: {
      numberSet: botNumbers().size > 0,
      autoLogin: String(app.config?.web?.autoLogin ?? "local")
    },
    web: app.runtime.web
  };
}

function onStatLog(e) {
  const l = e?.level in logTotals ? e.level : "info";
  logTotals[l]++;
  bucket[l]++;
}

function sample() {
  const now = Date.now(),
    c = process.cpuUsage(),
    dt = Math.max(now - lastT, 1);
  const cpu = Math.min(
    100,
    ((c.user - lastCpu.user + c.system - lastCpu.system) / 1000 / dt) * 100
  );
  lastCpu = c;
  lastT = now;
  const m = process.memoryUsage();
  history.push({ t: now, rss: m.rss, heap: m.heapUsed, cpu, load: os.loadavg()[0], logs: bucket });
  bucket = { info: 0, ok: 0, warn: 0, error: 0 };
  if (history.length > HIST_MAX) history.shift();
}

function sampleStats() {
  if (sampler) return;
  logger.logBus.on("log", onStatLog);
  sample();
  sampler = setInterval(sample, 5000);
  sampler.unref?.();
}

function stats() {
  if (!history.length) sample();
  return { status: status(), history: [...history], logTotals: { ...logTotals } };
}

/* ---------- logs ---------- */
function logs({ query }) {
  return {
    logs: logger.getLogs({
      since: +query.since || 0,
      limit: Math.min(+query.limit || 500, 2000),
      level: query.level,
      q: query.q
    })
  };
}

function msglog() {
  return msglogSvc.tail({ lines: 500 });
}
function msglogQ({ query }) {
  return msglogSvc.tail({ lines: +query.limit || 300, q: query.q });
}
function msglogClear() {
  msglogSvc.clear();
  return { ok: true };
}

function logsClear() {
  logger.clearLogs();
  return { ok: true };
}

/* ---------- session / pairing ---------- */
function listBackups() {
  const out = [];
  const root = path.resolve(".");
  try {
    for (const f of fs.readdirSync(root))
      if (/^session\.removed-\d+$/.test(f))
        out.push({ name: f, at: +f.split("-")[1], kind: "sesi dipindah (logout/401)" });
  } catch {}
  return out.sort((a, b) => b.at - a.at);
}

function savedNumber() {
  try {
    return digits(fs.readFileSync(PAIR_FILE, "utf-8"));
  } catch {
    return "";
  }
}

function maskNumber(n) {
  return n.length > 6 ? `${n.slice(0, 4)}••••${n.slice(-3)}` : n;
}

/** Semua nomor bot yang dikenal: config.pairing.number, env, file tersimpan, dan nomor yang sedang terhubung. */
function botNumbers() {
  const set = new Set();
  function add(v) {
    const d = digits(
      String(v || "")
        .split(":")[0]
        .split("@")[0]
    );
    if (d.length >= 6) set.add(d);
  }
  add(app.config?.pairing?.number);
  add(app.config?.pairingNumber);
  add(savedNumber());
  const u = sock()?.user;
  if (u) add(u.jid || u.id);
  try {
    const c = app.stores?.zapo?.me;
    if (c) add(c);
  } catch {}
  return set;
}

/** Ada sesi tersimpan / nomor bot dikenal → dashboard boleh login otomatis. */
function hasIdentity() {
  return botNumbers().size > 0 || app.runtime.pairing.registered;
}

function session() {
  const p = app.runtime.pairing;
  const known = digits(app.config?.pairing?.number || app.config?.pairingNumber) || savedNumber();
  return {
    registered: p.registered,
    connection: app.runtime.connection,
    pairing: {
      required: p.required,
      mode: p.mode || "pair",
      hasQr: Boolean(p.qr),
      qrAgeSec: p.qr ? Math.floor((Date.now() - p.qrAt) / 1000) : null,
      code: p.code,
      codeAgeSec: p.code ? Math.floor((Date.now() - p.codeAt) / 1000) : null,
      knownNumber: known ? maskNumber(known) : null,
      auto: Boolean(known)
    },
    backups: listBackups()
  };
}

async function sessionQr() {
  const qr = app.runtime.pairing.qr;
  if (!qr) bad("Belum ada QR (bot sudah terhubung atau belum siap).", 404);
  return {
    dataUrl: await QRCode.toDataURL(qr, { margin: 2, width: 360 }),
    ageSec: Math.floor((Date.now() - app.runtime.pairing.qrAt) / 1000)
  };
}

async function sessionPair({ body }) {
  const s = sock();
  if (!s) bad("Socket belum siap.", 503);
  if (app.runtime.pairing.registered)
    bad("Bot sudah terhubung ke akun. Logout dulu untuk pairing ulang.");
  let number =
    digits(body.number) ||
    digits(app.config?.pairing?.number || app.config?.pairingNumber) ||
    savedNumber();
  if (number.startsWith("0")) number = "62" + number.slice(1);
  if (number.length < 8 || number.length > 15)
    bad("Nomor tidak valid (format internasional tanpa +, mis. 62812xxxx).");
  // socket bisa belum selesai tersambung: coba ulang sebentar (maks ±12 dtk) alih-alih menolak
  let raw;
  for (let i = 0; i < 24; i++) {
    try {
      raw = await s.requestPairingCode(number);
      break;
    } catch (e) {
      if (i === 23 || !/connect|credential|not ready|closed|socket/i.test(String(e?.message || e)))
        throw e;
      await new Promise(r => setTimeout(r, 500));
    }
  }
  try {
    fs.mkdirSync(path.dirname(PAIR_FILE), { recursive: true });
    fs.writeFileSync(PAIR_FILE, number + "\n", { mode: 0o600 });
  } catch {}
  const code = raw?.match(/.{1,4}/g)?.join("-") || raw;
  app.runtime.pairing.code = code;
  app.runtime.pairing.codeAt = Date.now();
  app.runtime.pairing.required = true;
  console.log(
    `[ PAIRING ] PAIRING CODE : ${code} (nomor ${number.slice(0, 4)}…${number.slice(-3)}, dari dashboard)`
  );
  return { code };
}

function sessionAction({ params, body }) {
  const a = app.runtime.actions ?? {};
  const act = params.action;
  if (act === "reconnect") {
    if (!a.reconnect) bad("Belum siap.", 503);
    setTimeout(() => a.reconnect(), 200);
    return { ok: true, message: "Menghubungkan ulang..." };
  }
  if (act === "logout") {
    if (body.confirm !== true) bad("Konfirmasi diperlukan (confirm: true).");
    if (!a.logout) bad("Belum siap.", 503);
    setTimeout(() => a.logout(), 200);
    return { ok: true, message: "Logout & pairing ulang dimulai. Sesi lama dipindah ke cadangan." };
  }
  if (act === "restart") {
    if (body.confirm !== true) bad("Konfirmasi diperlukan (confirm: true).");
    setTimeout(() => process.exit(0), 600);
    return {
      ok: true,
      message: "Proses berhenti. Jalankan ulang dari panel hosting bila tidak otomatis."
    };
  }
  bad("Aksi tidak dikenal.", 404);
}

/* ---------- jadibot ---------- */
function dataUrl(buf) {
  return `data:image/png;base64,${Buffer.from(buf).toString("base64")}`;
}

function jadiView(num) {
  const row = jadibot.subBots().find(b => b.number === num);
  const pending = app.jadibot.pending.get(num) || null;
  return {
    ...(row || {
      number: num,
      status: pending ? (pending.expired ? "EXPIRED" : "PAIRING") : "OFFLINE"
    }),
    pending,
    logs: jadibot.botLogs(num)
  };
}

function jadibotList() {
  const list = jadibot.subBots().map(b => ({
    ...b,
    pending: app.jadibot.pending.get(b.number) || null
  }));
  for (const [num, pending] of app.jadibot.pending)
    if (!list.some(b => b.number === num))
      list.push({
        number: num,
        status: pending.expired ? "EXPIRED" : "PAIRING",
        paused: false,
        pending
      });
  return { bots: list, stats: jadibot.jadibotStats() };
}

function jadibotGet({ params }) {
  return jadiView(digits(params.num));
}

/** Jeda sub-bot: dihentikan dan tidak dipulihkan otomatis sampai di-resume. */
function jadibotPause({ params }) {
  const num = digits(params.num);
  app.jadibot.pending.delete(num);
  return { ok: jadibot.pauseJadiBot(num), ...jadiView(num) };
}

/** Lanjutkan sub-bot yang dijeda. */
async function jadibotResume({ params }) {
  const num = digits(params.num),
    s = sock();
  if (!s) bad("Bot utama belum siap.", 503);
  try {
    const inst = await jadibot.resumeJadiBot(num, { parentSock: s, startedBy: "dashboard" });
    if (inst) app.jadibot.starting.set(num, inst);
  } catch (e) {
    bad(String(e?.message || e), 400);
  }
  return jadiView(num);
}

/** Label tampilan sub-bot (kosong = hapus). */
function jadibotLabel({ params, body }) {
  const num = digits(params.num);
  jadibot.setBotLabel(num, String(body?.label ?? "").slice(0, 40));
  return jadiView(num);
}

/** Log ringkas satu sub-bot. */
function jadibotLogs({ params }) {
  const num = digits(params.num);
  return { number: num, logs: jadibot.botLogs(num) };
}

async function jadibotStart({ body }) {
  const s = sock();
  if (!s) bad("Bot utama belum siap.", 503);
  const num = digits(body.number);
  if (num.length < 8 || num.length > 15) bad("Nomor tidak valid.");
  const mode = body.mode === "qr" ? "qr" : "pair";
  app.jadibot.pending.set(num, { mode, at: Date.now() });
  function clear() {
    return setTimeout(() => app.jadibot.pending.delete(num), 5 * 60e3).unref();
  }
  try {
    const inst = await jadibot.startJadiBot(s, `${num}@s.whatsapp.net`, {
      mode,
      startedBy: "dashboard",
      onQR(buf, attempt, max) {
        return app.jadibot.pending.set(num, {
          mode: "qr",
          qr: dataUrl(buf),
          attempt,
          max,
          at: Date.now()
        });
      },
      onPairingCode(code, attempt, max) {
        return app.jadibot.pending.set(num, {
          mode: "pair",
          code,
          attempt,
          max,
          at: Date.now(),
          expiresAt: Date.now() + 170e3
        });
      },
      onExpire(kind, max) {
        return app.jadibot.pending.set(num, { mode, expired: true, max, at: Date.now() });
      }
    });
    if (inst) app.jadibot.starting.set(num, inst);
  } catch (e) {
    app.jadibot.pending.delete(num);
    bad(`Gagal memulai jadibot: ${e?.message || e}`, 500);
  }
  clear();
  return jadiView(num);
}

function jadibotStop({ params }) {
  return { ok: jadibot.stopJadiBot(digits(params.num)) };
}

async function jadibotRestart({ params }) {
  const num = digits(params.num),
    s = sock();
  if (!s) bad("Bot utama belum siap.", 503);
  try {
    await jadibot.restartJadiBot(num, { parentSock: s, startedBy: "dashboard" });
  } catch (e) {
    bad(String(e?.message || e), 400);
  }
  return jadiView(num);
}

async function jadibotDelete({ params }) {
  const num = digits(params.num);
  jadibot.stopJadiBot(num);
  app.jadibot.pending.delete(num);
  return { ok: Boolean(await jadibot.deleteJadiBot(num)) };
}

/* ---------- commands ---------- */
function commands() {
  const list = uniqueCommands().map(c => ({
    name: c.name,
    aliases: c.aliases ?? [],
    category: c.category || "Lainnya",
    description: c.description ?? "",
    example: c.example ?? "",
    needs: [].concat(c.needs ?? []),
    cooldown: c.cooldown ?? 0,
    timeout: c.timeout ?? 0,
    select: Boolean(c.select),
    flags: [
      "owner",
      "premium",
      "limit",
      "group",
      "private",
      "admin",
      "botAdmin",
      "register",
      "nsfw"
    ].filter(k => c[k])
  }));
  const categories = [...new Set(list.map(c => c.category))].sort();
  return {
    total: list.length,
    categories,
    selects: list.filter(c => c.select).length,
    commands: list.sort((a, b) => a.name.localeCompare(b.name))
  };
}

async function groups({ query }) {
  const s = sock();
  const dbGroups = app.db?.group ?? {};
  let source = "db";
  if (
    s &&
    (query.refresh === "1" || Date.now() - liveGroups.at > 5 * 60e3) &&
    s.client?.getState?.().connected
  ) {
    try {
      const all = await Promise.race([
        s.groupFetchAllParticipating(),
        new Promise((_, r) => setTimeout(() => r(new Error("timeout")), 15e3))
      ]);
      liveGroups = { at: Date.now(), list: Object.values(all) };
    } catch {}
  }
  let list;
  if (liveGroups.list.length) {
    source = "live";
    list = liveGroups.list.map(g => ({
      id: g.id,
      subject: g.subject,
      size: g.size,
      announce: g.announce,
      restrict: g.restrict,
      ephemeral: g.ephemeralDuration ?? 0,
      community: Boolean(g.isCommunity)
    }));
  } else
    list = Object.keys(dbGroups).map(id => ({
      id,
      subject: dbGroups[id]?.name || dbGroups[id]?.subject || "",
      size: null
    }));
  list = list.map(g => ({
    ...g,
    features: Object.entries(dbGroups[g.id] || {})
      .filter(([, v]) => v === true)
      .map(([k]) => k)
      .slice(0, 12)
  }));
  const q = String(query.q ?? "").toLowerCase();
  if (q) list = list.filter(g => `${g.subject} ${g.id}`.toLowerCase().includes(q));
  return {
    source,
    fetchedAt: liveGroups.at ?? null,
    total: list.length,
    groups: list.sort((a, b) => String(a.subject).localeCompare(String(b.subject))).slice(0, 500)
  };
}

function saveDb() {
  try {
    dbStore.write?.(app.db);
  } catch {}
}

function mainAuthor() {
  return digits(app.config?.author?.number);
}

function numOf(id) {
  return digits(String(id).split("@")[0]);
}

function isOwnerUser(id, u) {
  return (
    u?.ownerAcces === true ||
    (app.config?.owner ?? []).some(o => digits(o) === numOf(id)) ||
    (mainAuthor() !== "" && mainAuthor() === numOf(id))
  );
}

function premiumView(u) {
  const p = u?.premium ?? {};
  const exp = p.expiredAt ?? null;
  return {
    status: Boolean(p.status),
    expiredAt: exp,
    permanent: Boolean(p.status) && exp === MAX_TS
  };
}

function userRow(id, u) {
  return {
    id,
    name: u?.name || u?.pushName || "",
    level: u?.level ?? null,
    exp: u?.exp ?? 0,
    limit: u?.limit ?? null,
    money: u?.money ?? null,
    premium: Boolean(u?.premium?.status),
    banned: u?.banned === true,
    owner: isOwnerUser(id, u)
  };
}

function users({ query }) {
  const all = Object.entries(app.db?.user ?? {});
  const q = String(query.q ?? "").toLowerCase();
  let rows = all.map(([id, u]) => userRow(id, u));
  if (q) rows = rows.filter(r => `${r.id} ${r.name}`.toLowerCase().includes(q));
  if (query.filter === "banned") rows = rows.filter(r => r.banned);
  if (query.filter === "premium") rows = rows.filter(r => r.premium);
  if (query.filter === "owner") rows = rows.filter(r => r.owner);
  rows.sort((a, b) => b.exp - a.exp);
  const limit = Math.min(+query.limit || 25, 100),
    page = Math.max(+query.page || 1, 1);
  return {
    total: rows.length,
    page,
    pages: Math.max(Math.ceil(rows.length / limit), 1),
    users: rows.slice((page - 1) * limit, page * limit),
    banned: all.filter(([, u]) => u?.banned === true).length,
    premium: all.filter(([, u]) => u?.premium?.status).length,
    owners: all.filter(([id, u]) => isOwnerUser(id, u)).length
  };
}

// Salin data ke bentuk JSON aman (hanya angka/teks/boolean, kedalaman & ukuran dibatasi).
function plain(v, depth = 0) {
  if (v == null) return null;
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  if (typeof v === "string") return v.slice(0, 300);
  if (typeof v === "boolean") return v;
  if (depth >= 3) return null;
  if (Array.isArray(v)) return v.slice(0, 100).map(x => plain(x, depth + 1));
  if (typeof v === "object") {
    const out = {};
    for (const [k, x] of Object.entries(v).slice(0, 200)) out[k] = plain(x, depth + 1);
    return out;
  }
  return null;
}

function userId(raw) {
  const id = String(raw || "");
  if (!USER_ID_RE.test(id)) bad("ID user tidak valid (contoh: 628123456789@s.whatsapp.net).", 400);
  return id;
}

function userGet({ params }) {
  const id = userId(params.id);
  const u = app.db?.user?.[id];
  const inv = plain(u?.inventory) || {};
  let itemsTotal = 0;
  for (const cat of Object.values(inv))
    if (cat && typeof cat === "object")
      for (const n of Object.values(cat)) if (typeof n === "number") itemsTotal += n;
  let expNeeded = null;
  try {
    expNeeded = u?.level != null ? tools.getExpNeeded(u.level) : null;
  } catch {}
  const extra = Object.entries(u ?? {})
    .filter(
      ([k, v]) => !KNOWN_USER_KEYS.has(k) && ["string", "number", "boolean"].includes(typeof v)
    )
    .slice(0, 40)
    .map(([k, v]) => [k, plain(v)]);
  return {
    id,
    number: numOf(id),
    exists: Boolean(u),
    name: u?.name || u?.pushName || "",
    registered: u?.registered === true,
    registeredAt: u?.registeredAt ?? null,
    createdAt: u?.createdAt ?? null,
    level: u?.level ?? null,
    exp: u?.exp ?? 0,
    expNeeded,
    limit: u?.limit ?? null,
    hits: u?.hits ?? null,
    money: u?.money ?? null,
    mcoin: u?.mcoin ?? null,
    hp: u?.hp ?? null,
    hpMax: u?.hpMax ?? null,
    mana: u?.mana ?? null,
    manaMax: u?.manaMax ?? null,
    atk: u?.atk ?? null,
    def: u?.def ?? null,
    premium: premiumView(u),
    banned: u?.banned === true,
    banReason: u?.banReason ?? "",
    owner: isOwnerUser(id, u),
    ownerPermanent: mainAuthor() !== "" && mainAuthor() === numOf(id),
    equipped: plain(u?.equipped) || {},
    inventory: inv,
    itemsTotal,
    extra
  };
}

// Durasi premium: "30hari", "12jam", "2minggu", "3bulan" atau "permanen" (satuan sama dengan perintah .setprem).
function parseDuration(input) {
  const d = String(input ?? "")
    .toLowerCase()
    .trim();
  if (["permanen", "permanent", "unlimited", "forever"].includes(d)) return { ms: MAX_TS };
  const m = d.match(
    /^(\d{1,5})\s*(j|jam|h|hari|d|day|days|m|minggu|w|week|weeks|b|bulan|month|months)$/
  );
  if (!m) return null;
  const unit = m[2];
  const mul = ["j", "jam"].includes(unit)
    ? 36e5
    : ["m", "minggu", "w", "week", "weeks"].includes(unit)
      ? 6048e5
      : ["b", "bulan", "month", "months"].includes(unit)
        ? 2592e6
        : 864e5;
  const ms = +m[1] * mul;
  return ms > 0 ? { ms } : null;
}

function userAction({ params, body }) {
  const id = userId(params.id);
  const act = params.action;
  if (!["ban", "premium", "owner"].includes(act)) bad("Aksi tidak dikenal.", 404);
  if (!app.db) bad("Database belum siap.", 503);
  app.db.user ||= {};
  // user yang belum pernah memakai bot tetap bisa di-ban / diberi premium / dijadikan owner
  if (!app.db.user[id]) tools.ensureUser(id, body?.name || numOf(id));
  const u = app.db.user[id];
  if (act === "ban") {
    const value = body.value !== false;
    if (value && isOwnerUser(id, u)) bad("Owner tidak bisa di-ban. Cabut akses owner dulu.", 409);
    u.banned = value;
    u.banReason = value ? String(body.reason ?? "").slice(0, 200) : "";
    if (!value) u.unbannedBotAt = Date.now();
  } else if (act === "premium") {
    u.premium ||= { status: false, expiredAt: null };
    if (body.remove === true) {
      u.premium.status = false;
      u.premium.expiredAt = 0;
    } else {
      const dur = parseDuration(body.duration);
      if (!dur) bad('Durasi tidak valid. Contoh: "7hari", "1bulan", "permanen".');
      const now = Date.now(),
        cur = u.premium.expiredAt;
      if (dur.ms === MAX_TS || (u.premium.status && cur === MAX_TS))
        u.premium.expiredAt = MAX_TS; // permanen tetap permanen
      else {
        // perpanjang dari sisa masa aktif bila masih aktif, kalau tidak mulai dari sekarang
        const base = u.premium.status && Number.isFinite(cur) && cur > now ? cur : now;
        u.premium.expiredAt = base + dur.ms;
      }
      u.premium.status = true;
    }
  } else {
    const value = body.value !== false;
    const num = numOf(id);
    if (!value && mainAuthor() === num) bad("Owner utama / developer tidak bisa dicabut.", 409);
    if (!Array.isArray(app.config?.owner)) app.config.owner = [];
    if (value) {
      u.ownerAcces = true;
      if (!app.config.owner.some(o => digits(o) === num)) app.config.owner.push(num);
    } else {
      u.ownerAcces = false;
      app.config.owner = app.config.owner.filter(o => digits(o) !== num && o !== id);
    }
  }
  saveDb();
  return { ...userRow(id, u), premiumInfo: premiumView(u), banReason: u.banReason ?? "" };
}

/* ---------- rakit menu ---------- */
const comboAll = () => ({
  parts: COMBO_PARTS,
  value: getCombo(),
  // Rakit dalam: semua bagian tampilan (tema, bingkai, huruf, daftar, offer, kartu) — satu sumber dengan .setmenu rakit
  rakit: { parts: RAKIT_PARTS, value: getRakit(), groups: rakitGroups(), text: rakitText() },
  menuText: getMenuText()
});
function comboSave({ body }) {
  const patch = {};
  for (const [k, part] of Object.entries(COMBO_PARTS))
    if (Object.hasOwn(part.options, body?.[k])) patch[k] = body[k];
  if (Object.keys(patch).length) applyCombo(patch);
  // bagian rakit dalam (bingkai, huruf, daftar, offer, kartu, …) ditangani satu pintu supaya sama dengan bot
  const deep = {};
  for (const [k, part] of Object.entries(RAKIT_PARTS))
    if (Object.hasOwn(part.options, String(body?.[k] ?? ""))) deep[k] = String(body[k]);
  if (Object.keys(deep).length) setRakit(deep);
  if (body?.menuTemplate !== undefined) setMenuText({ template: String(body.menuTemplate) });
  return comboAll();
}

/* ---------- kartu game/RPG: tema + bingkai + gaya ---------- */
const gameCardAll = () => ({
  card: getGameCard(),
  themes: Object.fromEntries(Object.entries(CARD_THEMES).map(([k, v]) => [k, v.label])),
  frames: CARD_FRAMES,
  styles: CARD_STYLES,
  fonts: { normal: "Normal", bold: "Tebal", mono: "Monospace", serif: "Serif", rounded: "Bulat" },
  scopes: { game: "Game & RPG saja", all: "Semua gambar HTML" },
  summary: gameCardSummary()
});

function gameCardSave({ body }) {
  const patch = {};
  if (body?.theme) patch.theme = String(body.theme);
  if (body?.frame) patch.frame = String(body.frame);
  if (body?.style) patch.style = String(body.style);
  if (body?.font) patch.font = String(body.font);
  if (body?.scope) patch.scope = String(body.scope);
  if (body?.brand !== undefined) patch.brand = Boolean(body.brand);
  setGameCard(patch);
  return gameCardAll();
}

/** Pratinjau kartu: CSS + HTML contoh, dipasang di iframe dashboard (tanpa memanggil layanan gambar). */
function gameCardPreview({ body }) {
  const card = {
    ...getGameCard(),
    ...(body?.theme ? { theme: String(body.theme) } : {}),
    ...(body?.frame ? { frame: String(body.frame) } : {}),
    ...(body?.style ? { style: String(body.style) } : {}),
    ...(body?.font ? { font: String(body.font) } : {})
  };
  return { css: gameCardCss(card), summary: gameCardSummary(card) };
}

/* ---------- template paket: satu pilihan, semua gaya ikut ---------- */
const packPreviewOf = p =>
  previewMenu(
    p.menuLayout
      ? {
          // paket berlayout (mis. GIF Ikon): pratinjau memakai layout aslinya, bukan susunan tombol paket
          compose: false,
          variant: "custom",
          header: p.header,
          showBanner: p.header !== "none",
          mode: p.mode,
          textIn: p.textIn,
          theme: p.theme,
          offerOn: p.offer === "on",
          gif: p.gif !== false,
          videoUrl: p.videoUrl || "",
          layout: { ...cleanLayout(p.menuLayout), enabled: true }
        }
      : {
          compose: true,
          variant: p.gaya,
          header: p.header,
          showBanner: p.header !== "none",
          mode: p.mode,
          textIn: p.textIn,
          theme: p.theme,
          offerOn: p.offer === "on",
          buttonSet: p.set,
          sheet: p.sheet === "on"
        }
  );
const themeName = id => custom.listThemes().find(t => t.id === id)?.name ?? id;
const packAll = () => ({
  active: activePack(),
  packs: Object.entries(allPacks()).map(([id, p]) => ({
    id,
    label: p.label,
    desc: p.desc,
    info: packSummary(p),
    theme: themeName(p.theme),
    custom: Boolean(p.custom)
  })),
  mine: Object.entries(customPacks()).map(([id, p]) => ({
    id,
    label: p.label,
    desc: p.desc,
    info: packSummary(p),
    theme: themeName(p.theme)
  })),
  shapes: Object.entries(SHAPES).map(([id, v]) => ({ id, label: v.label, group: v.group })),
  sets: Object.entries(SETS).map(([id, label]) => ({ id, label }))
});
/** pratinjau satu kombinasi tanpa menyimpannya */
function packPreview({ body }) {
  const p = resolvePack(String(body?.id ?? ""));
  if (!p) throw Object.assign(new Error("Template tidak ditemukan."), { status: 404 });
  return { id: p.id, label: p.label, preview: packPreviewOf(p) };
}
/* ---------- status modul modern (dipakai .modul & kartu dashboard) ---------- */
const _req = _cr(import.meta.url);
const pkgVer = name => {
  try {
    const main = _req.resolve(name);
    const idx = main.lastIndexOf("node_modules");
    if (idx < 0) return "";
    return (
      JSON.parse(
        fs.readFileSync(
          path.join(main.slice(0, idx + "node_modules".length), name, "package.json"),
          "utf-8"
        )
      ).version || ""
    );
  } catch {
    return "";
  }
};
/** Status sinkron API otomatis (spesifikasi dari server + hasil belajar), untuk kartu dasbor. */
async function apiSync() {
  const d = apiDiscovery.stats();
  const l = apiLearn.summary();
  const families = apiDiscovery.families();
  return {
    spec: { ...d, ageMinutes: d.age == null ? null : Math.round(d.age / 60000) },
    learn: l,
    families: families.length,
    sample: families
      .slice(0, 12)
      .map(f => ({ id: f.id, category: f.category, versions: f.versions.length })),
    detail: families.slice(0, 400).map(f => {
      const d2 = apiLearn.detail(f.id);
      return {
        id: f.id,
        category: f.category,
        versions: f.versions.length,
        ok: d2?.ok ?? [],
        dead: d2?.dead ?? [],
        chat: Boolean(d2?.chat)
      };
    })
  };
}

/** Ambil ulang spesifikasi dari server sekarang. */
async function apiSyncRefresh() {
  const r = await apiDiscovery.refresh({ force: true });
  return { ...r, stats: apiDiscovery.stats(), learn: apiLearn.summary() };
}

/** Hapus hasil belajar satu keluarga (atau semua bila id kosong). */
async function apiSyncForget(body) {
  apiLearn.forget(body?.id || "");
  return { ok: true, learn: apiLearn.summary() };
}

/** Daftar & isi tampilan HTML bot (data/html/) untuk dashboard. */
async function htmlList() {
  const store = await import("@data/html/index.js");
  const files = store
    .list(true)
    .map(n => store.info(n))
    .filter(Boolean);
  const folders = {};
  for (const f of files) {
    const [dir] = f.name.includes("/") ? f.name.split("/") : ["lain"];
    folders[dir] ??= { folder: dir, files: 0, bytes: 0 };
    folders[dir].files += 1;
    folders[dir].bytes += f.bytes;
  }
  return {
    total: files.length,
    bytes: files.reduce((a, f) => a + f.bytes, 0),
    folders: Object.values(folders).sort((a, b) => b.files - a.files),
    files
  };
}

async function htmlGet(name) {
  const store = await import("@data/html/index.js");
  if (!name || !store.has(name)) return { ok: false, error: "Template tidak ada" };
  return { ok: true, ...store.info(name), body: store.read(name) };
}

async function htmlSave({ name, body } = {}) {
  const store = await import("@data/html/index.js");
  if (!name) return { ok: false, error: "Nama wajib diisi" };
  try {
    const saved = store.save(name, String(body ?? ""));
    return { ok: true, ...saved };
  } catch (e) {
    return { ok: false, error: e.message };
  }
}

async function modulesStatus() {
  const st = await dbSvc.status().catch(() => null);
  const sim = pkgVer("similarity");
  const chok = pkgVer("chokidar");
  return {
    node: process.version,
    platform: `${process.platform}/${process.arch}`,
    similarity: { installed: Boolean(sim), version: sim, provider: similarityProvider() },
    chokidar: {
      installed: Boolean(chok),
      version: chok,
      watchMode: app.runtime?.loader?.watchMode || "fs.watch"
    },
    sqlite: {
      driver: st?.driver || "tidak diketahui",
      rows: st?.rows ?? 0,
      dirty: Boolean(st?.dirty),
      path: st?.sqlitePath || ""
    },
    turso: st?.turso || { configured: false, ok: false, url: "" },
    templates: {
      total: Object.keys(allPacks()).length,
      ready: Object.keys(allPacks()).filter(id => id.startsWith("siap-")).length
    }
  };
}

function packSave({ body }) {
  if (!applyPack(String(body?.id ?? "")))
    throw Object.assign(new Error("Template tidak ditemukan."), { status: 404 });
  return packAll();
}

/* ---------- offer (label penawaran) + template kustom ---------- */
function offerSave({ body }) {
  setOffer({
    ...(body?.preset !== undefined ? { preset: String(body.preset) } : {}),
    ...(body?.text !== undefined ? { text: String(body.text) } : {}),
    ...(body?.code !== undefined ? { code: String(body.code) } : {}),
    ...(body?.url !== undefined ? { url: String(body.url) } : {}),
    ...(body?.days !== undefined ? { days: Number(body.days) || 0 } : {}),
    ...(body?.on !== undefined ? { on: Boolean(body.on) } : {}),
    ...(body?.scope !== undefined ? { scope: body.scope === "semua" ? "semua" : "menu" } : {})
  });
  return customAll();
}

/** Simpan template kustom: dari setelan sekarang (current=true) atau dari setelan yang dikirim. */
function packCustomSave({ body }) {
  const id = String(body?.id ?? "").trim();
  if (!id) throw Object.assign(new Error("ID template wajib diisi."), { status: 400 });
  if (body?.current === true) saveCurrentPack({ id, label: body?.label, desc: body?.desc });
  else savePack({ ...body, id });
  return packAll();
}

function packCustomDelete({ params }) {
  deletePack(String(params?.id ?? ""));
  return packAll();
}

/* ---------- settings ---------- */
function settings() {
  const c = app.config ?? {};
  return {
    toggles: Object.entries(TOGGLES).map(([key, label]) => ({
      key,
      label,
      help: TOGGLE_HELP[key] ?? "",
      value: key === "logMessages" ? c[key] !== false : Boolean(c[key])
    })),
    buttonText: {
      mode: BTN_MODES.includes(c.buttonText) ? c.buttonText : "split",
      modes: BTN_MODES,
      commands: c.buttonTextCmd ?? {}
    },
    protect: {
      items: protect.ANTI.map(a => ({
        key: a.key,
        name: a.name,
        desc: a.desc,
        value: protect.globals(c)[a.key]
      })),
      tagallMax: protect.globals(c).tagallMax,
      tagallRatio: protect.globals(c).tagallRatio,
      antivirtexLevel: protect.globals(c).antivirtexLevel
    },
    info: {
      name: c.name,
      version: c.version,
      footer: c.footer,
      owner: (c.owner ?? []).map(o => String(o).replace(/(\d{4})\d+(\d{3})/, "$1•••$2")),
      cooldown: c.cooldown,
      defaultLimit: c.defaultLimit
    },
    web: app.runtime.web,
    env: {
      node: process.version,
      tz: Intl.DateTimeFormat().resolvedOptions().timeZone
    }
  };
}

function settingSet({ body }) {
  if (body.key === "protect") {
    if (!app.config) bad("Config belum siap.", 503);
    const v = body.value ?? {};
    if (v.reset === true) for (const a of protect.ANTI) protect.clearGlobal(app.config, a.key);
    const patch = {};
    for (const a of protect.ANTI) if (typeof v[a.key] === "boolean") patch[a.key] = v[a.key];
    if (v.tagallMax != null) patch.tagallMax = v.tagallMax;
    if (v.tagallRatio != null) patch.tagallRatio = v.tagallRatio;
    if (v.antivirtexLevel) patch.antivirtexLevel = v.antivirtexLevel;
    if (Object.keys(patch).length) protect.setGlobal(app.config, patch);
    saveSetting("protect", app.db?.bot?.protect ?? {});
    saveDB();
    return settings();
  }
  if (body.key === "buttonText") {
    if (!BTN_MODES.includes(body.value)) bad("Mode tidak valid.");
    if (!app.config) bad("Config belum siap.", 503);
    app.config.buttonText = body.value;
    saveSetting("buttonText", body.value);
    return settings();
  }
  if (body.key === "buttonTextCmd") {
    if (!app.config) bad("Config belum siap.", 503);
    const name = String(body.command ?? "")
      .toLowerCase()
      .replace(/[^a-z0-9_.-]/g, "")
      .slice(0, 40);
    if (!name) bad("Nama perintah wajib.");
    const map = { ...(app.config.buttonTextCmd ?? {}) };
    if (body.value === "" || body.value == null || body.value === "default") delete map[name];
    else if (BTN_MODES.includes(body.value)) map[name] = body.value;
    else bad("Mode tidak valid.");
    app.config.buttonTextCmd = map;
    saveSetting("buttonTextCmd", map);
    return settings();
  }
  if (!(body.key in TOGGLES) || typeof body.value !== "boolean") bad("Pengaturan tidak valid.");
  if (!app.config) bad("Config belum siap.", 503);
  app.config[body.key] = body.value;
  saveSetting(body.key, body.value);
  return settings();
}

function parseSource(body) {
  let mime = body.mimetype ?? "",
    buf = null;
  if (body.dataUrl) {
    const m = /^data:([^;,]+)?(;base64)?,(.*)$/s.exec(String(body.dataUrl));
    if (!m) bad("dataUrl tidak valid.");
    mime = mime || m[1] || "";
    buf = Buffer.from(m[3], m[2] ? "base64" : "utf8");
  } else if (body.data) buf = Buffer.from(String(body.data), "base64");
  if (buf) return { value: buf, mime };
  if (body.url) {
    const u = String(body.url).trim();
    if (!/^https?:\/\//i.test(u)) bad("URL harus http(s).");
    return { value: { url: u }, mime };
  }
  return null;
}

function detectType(body, src) {
  const mime = String(src?.mime ?? "").toLowerCase(),
    name = String(body.fileName || body.url || "")
      .toLowerCase()
      .split("?")[0];
  const ext = name.split(".").pop();
  const m = mime || MIME_BY_EXT[ext] || "";
  if (m === "image/webp" && (body.sticker || ext === "webp")) return "sticker";
  if (m.startsWith("image/")) return "image";
  if (m.startsWith("video/")) return "video";
  if (m.startsWith("audio/")) return "audio";
  return "document";
}

function sendContent(body) {
  let type = String(body.type || "auto").toLowerCase();
  const src = parseSource(body);
  const text = body.text != null ? String(body.text) : "";
  if (type === "auto")
    type = src
      ? detectType(body, src)
      : body.raw
        ? "raw"
        : body.poll
          ? "poll"
          : body.contacts
            ? "contact"
            : body.latitude != null
              ? "location"
              : body.react
                ? "react"
                : "text";
  function mimeOf(d) {
    return (
      body.mimetype ||
      src?.mime ||
      MIME_BY_EXT[
        String(body.fileName || body.url || "")
          .toLowerCase()
          .split("?")[0]
          .split(".")
          .pop()
      ] ||
      d
    );
  }
  let c;
  switch (type) {
    case "text":
      if (!text) bad("Teks wajib diisi.");
      c = { text };
      break;
    case "image":
    case "video":
    case "sticker":
    case "document": {
      if (!src) bad("Sumber file (url / data) wajib untuk tipe " + type + ".");
      c = { [type]: src.value };
      const mt = mimeOf("");
      if (mt) c.mimetype = mt;
      if (text && type !== "sticker") c.caption = text;
      if (type === "document")
        c.fileName =
          body.fileName ||
          String(body.url || "file")
            .split("/")
            .pop()
            .split("?")[0] ||
          "file";
      if (type === "video" && body.gif) c.gifPlayback = true;
      break;
    }
    case "ptv":
      if (!src) bad("Sumber file wajib.");
      c = { video: src.value, ptv: true, mimetype: mimeOf("video/mp4") };
      break;
    case "audio":
    case "voice": {
      if (!src) bad("Sumber file wajib untuk audio.");
      c = { audio: src.value, mimetype: mimeOf("audio/mpeg") };
      if (type === "voice" || body.ptt) {
        c.ptt = true;
        if (!/opus|ogg/i.test(c.mimetype)) c.mimetype = "audio/ogg; codecs=opus";
      }
      break;
    }
    case "location": {
      const lat = Number(body.latitude),
        lng = Number(body.longitude);
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) bad("latitude/longitude tidak valid.");
      c = {
        location: {
          degreesLatitude: lat,
          degreesLongitude: lng,
          name: body.name ?? undefined,
          address: body.address ?? undefined
        }
      };
      break;
    }
    case "contact": {
      const list = (body.contacts ?? []).map(x => ({
        displayName: String(x.name || x.number),
        vcard: `BEGIN:VCARD\nVERSION:3.0\nFN:${String(x.name || x.number).replaceAll("\n", " ")}\nTEL;type=CELL;waid=${digits(x.number)}:+${digits(x.number)}\nEND:VCARD`
      }));
      if (!list.length) bad("Kontak kosong.");
      c = { contacts: { displayName: list[0].displayName, contacts: list } };
      break;
    }
    case "poll": {
      const p = body.poll ?? {};
      const opts = (p.options ?? []).map(String).filter(Boolean);
      if (!p.name || opts.length < 2) bad("Poll butuh judul dan minimal 2 opsi.");
      c = {
        poll: {
          name: String(p.name),
          values: opts,
          selectableCount: Math.max(1, +p.selectableCount || 1)
        }
      };
      break;
    }
    case "react": {
      const r = body.react ?? {};
      if (!r.id) bad("react.id (ID pesan) wajib.");
      c = {
        react: {
          text: String(r.emoji ?? "👍"),
          key: { remoteJid: null, id: r.id, fromMe: !!r.fromMe, participant: r.participant }
        }
      };
      break;
    }
    case "raw":
      if (!body.raw || typeof body.raw !== "object") bad("raw harus objek proto.IMessage.");
      c = body.raw;
      break;
    default:
      bad("Tipe pesan tidak dikenal: " + type);
  }
  if (body.viewOnce && c.react == null) c.viewOnce = true;
  if (Array.isArray(body.mentions) && body.mentions.length)
    c.mentions = body.mentions.map(m =>
      String(m).includes("@") ? m : `${digits(m)}@s.whatsapp.net`
    );
  return { type, content: c };
}

async function send({ body }) {
  const s = sock();
  if (!s || !s.client?.getState?.().connected) bad("Bot belum terhubung.", 503);
  let to = String(body.to ?? "").trim();
  if (!to.includes("@")) {
    const n = digits(to);
    if (n.length < 8) bad("Tujuan tidak valid.");
    to = `${n}@s.whatsapp.net`;
  }
  const { type, content } = sendContent(body);
  if (content.react) content.react.key.remoteJid = to;
  const options = {};
  if (body.quoted?.id)
    options.quoted = {
      key: {
        remoteJid: to,
        id: String(body.quoted.id),
        fromMe: !!body.quoted.fromMe,
        participant: body.quoted.participant
      },
      message: { conversation: String(body.quoted.text || " ") }
    };
  try {
    const r = await s.sendMessage(to, content, options);
    return { ok: true, id: r?.key?.id, to, type };
  } catch (e) {
    bad(`Gagal mengirim (${type}): ${e?.message || e}`, 502);
  }
}

/* ---------- kustomisasi: tema, event, menu, profil, privasi, fitur ---------- */
function loader() {
  return app.runtime.loader || app.runtime.cmd || app.loader;
}

function categoryList() {
  try {
    const c = (loader() || {}).getCommandsByCategory?.() ?? {};
    return Object.entries(c).map(([name, cmds]) => ({
      name,
      commands: cmds.map(x => ({
        name: x.name,
        description: x.description ?? "",
        select: Boolean(x.select),
        file: x.filePath ? path.relative(process.cwd(), x.filePath).split(path.sep).join("/") : ""
      }))
    }));
  } catch {
    return [];
  }
}

function customAll() {
  return {
    themes: custom.listThemes(),
    activeTheme: custom.activeThemeId(),
    events: Object.keys(custom.EVENT_ACTIONS).map(a => custom.getEvent(a)),
    quote: custom.getQuote(),
    offer: getOffer(),
    offerPresets: OFFER_PRESETS,
    respond: custom.getRespond(),
    buttons: custom.getButtons(),
    connection: custom.getConnection(),
    reactions: {
      ...custom.getReactions(),
      defaults: custom.REACTION_DEFAULTS,
      barStyles: BAR_STYLES,
      barStyleIds: custom.BAR_STYLE_IDS
    },
    brand: { ...custom.getBrandOpts(), defaults: custom.BRAND_DEFAULTS },
    style: {
      ...custom.getStyle(),
      fonts: custom.FONT_LIST(),
      categories: categoryList().map(c => c.name),
      consoleThemes: custom.THEME_IDS()
    },
    menu: custom.getMenu(),
    gameCard: gameCardAll(),
    menuVariants: custom.MENU_VARIANTS,
    menuModes: custom.MENU_MODES,
    categories: categoryList().map(c => c.name),
    profileCfg: custom.getProfileCfg(),
    placeholders: {
      event: ["user", "name", "number", "group", "desc", "total", "admin", "date", "time", "bot"],
      menu: custom.MENU_VARS
    }
  };
}

function styleSave({ body }) {
  custom.setStyle(body);
  return customAll();
}

function brandSave({ body }) {
  custom.setBrandOpts(body);
  return customAll();
}

function reactionsSave({ body }) {
  custom.setReactions(body);
  return customAll();
}

function quoteSave({ body }) {
  custom.setQuote(body);
  return customAll();
}

function connectionSave({ body }) {
  custom.setConnection(body);
  return customAll();
}

function buttonsSave({ body }) {
  custom.setButtons(body);
  return customAll();
}

function respondSave({ body }) {
  custom.setRespond(body);
  return customAll();
}

function themeSave({ body }) {
  custom.upsertTheme(body);
  return customAll();
}

function themeDelete({ params }) {
  custom.deleteTheme(params.id);
  return customAll();
}

function themeActive({ body }) {
  custom.setActiveTheme(String(body.id ?? ""));
  return customAll();
}

function eventSave({ params, body }) {
  custom.setEvent(params.action, body);
  return customAll();
}

function eventReset({ params }) {
  custom.resetEvent(params.action);
  return customAll();
}

function menuPreview({ body }) {
  return previewMenu(body?.menu ?? {}, {
    kind: body?.kind === "all" ? "all" : "main",
    cat: String(body?.cat ?? "").slice(0, 40),
    theme: body?.theme
  });
}

/* ---------- pratinjau tampilan (teks / pohon / menu / log) mengikuti tema + font AKTIF ---------- */
const PREVIEW_TEXT = {
  text:
    "–  *H U R U F  B E R S P A S I*\n\n" +
    "┌  ◦  *Nama* : Budi\n│  ◦  *Level* : 7\n└  ◦  *Status* : Premium\n\n" +
    "_Contoh paragraf biasa untuk melihat font dan gaya judul._",
  tree:
    "–  *P O H O N  P E R I N T A H*\n\n" +
    "┌  ◦  *.sticker* : buat stiker\n│  └ Kirim / balas gambar.\n│  ├ `--crop` potong persegi\n" +
    "├  ◦  *.toimg* : stiker → gambar\n│  └ Balas stiker.\n└  ◦  *.ping* : cek kecepatan"
};

function preview({ query }) {
  const kind = ["text", "tree", "menu", "log"].includes(query?.kind) ? query.kind : "text";
  const st = custom.getStyle();
  const themeId = String(query?.theme || "");
  const th = (themeId && custom.listThemes().find(t => t.id === themeId)) || custom.activeTheme();
  const font = String(query?.font || st.font || "");
  const fx = text => style.styleText(text, { theme: th, font, tidy: false });
  const meta = { theme: th.id, themeName: th.name || th.id, font: font || "default" };
  if (kind === "log") {
    const ct =
      logger.CONSOLE_THEMES[query?.console] ||
      logger.CONSOLE_THEMES[st.consoleTheme] ||
      logger.conTheme();
    return {
      kind,
      ...meta,
      console: {
        name: ct.name,
        palette: ct.palette,
        grad: ct.grad,
        mono: Boolean(ct.mono),
        chip: ct.chip !== false
      },
      lines: [
        ["info", "BOT", "Plugin dimuat: 1718 perintah"],
        ["ok", "WA", "Terhubung ke WhatsApp (multi-device)"],
        ["warn", "RICH", "relay signed ditolak → coba tanpa signature"],
        ["error", "API", "media upload failed with status 400"]
      ]
    };
  }
  if (kind === "menu") {
    const m = previewMenu({}, { kind: "main", theme: th });
    return {
      kind,
      ...meta,
      text: fx(String(m?.text ?? "")),
      footer: m?.footer ?? "",
      buttons: m?.buttons ?? []
    };
  }
  return { kind, ...meta, text: fx(PREVIEW_TEXT[kind]) };
}

function menuSave({ body }) {
  custom.setMenu(body);
  return customAll();
}

function profileCfgSave({ body }) {
  custom.setProfileCfg(body);
  return customAll();
}

function needSock() {
  const s = sock();
  if (!s || app.runtime.connection?.status !== "open") bad("Bot belum terhubung ke WhatsApp.", 503);
  return s;
}

function meJid(s) {
  return String(s.user?.jid || s.user?.id || "").replace(/:\d+@/, "@");
}

async function profileGet() {
  const s = sock(),
    open = Boolean(s && app.runtime.connection?.status === "open");
  const out = {
    connected: open,
    jid: s?.user ? meJid(s) : null,
    name: s?.user?.name ?? null,
    about: null,
    picture: null,
    cfg: custom.getProfileCfg(),
    configName: app.config?.name,
    configFooter: app.config?.footer
  };
  if (open) {
    try {
      out.about = (await s.fetchStatus(meJid(s)))?.[0]?.status?.status ?? null;
    } catch {}
    try {
      const url = await s.profilePictureUrl(meJid(s), "image");
      if (url) {
        const r = await fetch(url, { signal: AbortSignal.timeout(6000) });
        if (r.ok)
          out.picture = `data:${r.headers.get("content-type") || "image/jpeg"};base64,${Buffer.from(await r.arrayBuffer()).toString("base64")}`;
      }
    } catch {}
  }
  return out;
}

async function profileSet({ body }) {
  const res = {};
  if (typeof body.cfgName === "string" || typeof body.cfgFooter === "string")
    custom.setProfileCfg({
      name: body.cfgName ?? custom.getProfileCfg().name,
      footer: body.cfgFooter ?? custom.getProfileCfg().footer
    });
  if (typeof body.name === "string" && body.name.trim()) {
    const s = needSock();
    await s.updateProfileName(body.name.trim().slice(0, 25));
    res.name = true;
  }
  if (typeof body.about === "string") {
    const s = needSock();
    await s.updateProfileStatus(body.about.slice(0, 139));
    res.about = true;
  }
  return { ok: true, ...res };
}

async function profilePicture({ body }) {
  const s = needSock();
  if (body.remove) {
    await s.removeProfilePicture();
    return { ok: true, removed: true };
  }
  const m = /^data:image\/(png|jpe?g|webp);base64,(.+)$/s.exec(String(body.dataUrl ?? ""));
  if (!m) bad("Kirim gambar png/jpg/webp sebagai dataUrl.");
  const buf = Buffer.from(m[2], "base64");
  if (buf.length > 8 * 1048576) bad("Gambar terlalu besar (maks 8 MB).", 413);
  await s.updateProfilePicture(meJid(s), buf);
  return { ok: true };
}

async function privacyGet() {
  const s = needSock();
  const p = await s.client.privacy.getPrivacySettings();
  let blocklist = [];
  try {
    blocklist = await s.fetchBlocklist();
  } catch {}
  return {
    spec: PRIVACY_SPEC,
    settings: Object.fromEntries(Object.keys(PRIVACY_SPEC).map(k => [k, p[k] ?? null])),
    blocklist
  };
}

async function privacySet({ body }) {
  const s = needSock();
  if (!(body.key in PRIVACY_SPEC) || !PRIVACY_SPEC[body.key].includes(body.value))
    bad("Pengaturan privasi tidak valid.");
  await s.client.privacy.setPrivacySetting(body.key, body.value);
  return privacyGet();
}

async function privacyUnblock({ body }) {
  const s = needSock();
  const jid = String(body.jid ?? "");
  if (!/@/.test(jid)) bad("jid tidak valid.");
  await s.updateBlockStatus(jid, "unblock");
  return privacyGet();
}

function featuresGet() {
  const f = custom.featureState();
  return {
    categories: categoryList().map(c => ({
      name: c.name,
      disabled: f.categories.includes(c.name.toLowerCase()),
      commands: c.commands.map(x => ({ ...x, disabled: f.commands.includes(x.name.toLowerCase()) }))
    })),
    disabledCommands: f.commands,
    disabledCategories: f.categories
  };
}

function featuresSet({ body }) {
  custom.setFeature(body.type, body.name, Boolean(body.disabled));
  return featuresGet();
}

function groupIdOf(raw) {
  const id = String(raw || "");
  if (!GROUP_ID_RE.test(id)) bad("ID grup tidak valid.", 400);
  return id;
}

function stripDevice(j) {
  return String(j || "").replace(/:\d+@/, "@");
}

// panggilan ke WhatsApp: pesan galat ditampilkan apa adanya (status 502) alih-alih "kesalahan internal"
async function wa(fn, ms = 20e3) {
  try {
    return await Promise.race([
      Promise.resolve().then(fn),
      new Promise((_, rej) =>
        setTimeout(() => rej(new Error("WhatsApp tidak merespons (timeout).")), ms)
      )
    ]);
  } catch (e) {
    if (e instanceof HttpError) throw e;
    bad(`WhatsApp menolak: ${e?.message || e}`, 502);
  }
}

async function groupMeta(id, fresh = false) {
  const s = needSock();
  if (!fresh) {
    const cached = await s.cachedGroupMetadata?.(id);
    if (cached?.participants) return cached;
  }
  return wa(() => s.groupMetadata(id), 15e3);
}

// perbarui ringkasan di cache daftar grup supaya halaman daftar langsung ikut berubah
function touchLive(id, patch) {
  const g = liveGroups.list.find(x => x.id === id);
  if (g) Object.assign(g, patch);
}

function botKeys(s) {
  return new Set([meJid(s), stripDevice(s.user?.lid), stripDevice(s.user?.id)].filter(Boolean));
}

function matchesAny(p, keys) {
  return [p.id, p.lid, p.phoneNumber].map(stripDevice).some(j => j && keys.has(j));
}

async function pictureDataUrl(s, jid) {
  try {
    const url = await s.profilePictureUrl(jid, "image");
    if (!url) return null;
    const r = await fetch(url, { signal: AbortSignal.timeout(6000) });
    if (!r.ok) return null;
    return `data:${r.headers.get("content-type") || "image/jpeg"};base64,${Buffer.from(await r.arrayBuffer()).toString("base64")}`;
  } catch {
    return null; // grup tanpa foto / tidak boleh dilihat
  }
}

function memberRow(p, me = new Set()) {
  const id = stripDevice(p.id);
  const isLid = id.endsWith("@lid");
  const pn = stripDevice(p.phoneNumber || (isLid ? "" : id));
  const key = pn || id;
  const u = app.db?.user?.[key] || app.db?.user?.[id];
  return {
    id,
    jid: key,
    lid: p.lid ? stripDevice(p.lid) : isLid ? id : null,
    number: numOf(key),
    numberKnown: Boolean(pn),
    role: p.admin === "superadmin" ? "superadmin" : p.admin ? "admin" : "member",
    self: matchesAny(p, me),
    name: u?.name || p.username || "",
    inDb: Boolean(u),
    premium: Boolean(u?.premium?.status),
    banned: u?.banned === true,
    owner: isOwnerUser(key, u)
  };
}

async function groupGet({ params }) {
  const id = groupIdOf(params.id);
  const s = needSock();
  const meta = await groupMeta(id, true);
  const parts = meta.participants ?? [];
  const me = botKeys(s);
  const botP = parts.find(p => matchesAny(p, me));
  const dbg = app.db?.group?.[id] ?? {};
  const ownerJid = stripDevice(meta.ownerPn || meta.owner || "");
  return {
    id,
    subject: meta.subject ?? "",
    desc: meta.desc ?? "",
    size: meta.size ?? parts.length,
    admins: parts.filter(p => p.admin).length,
    creation: meta.creation ?? null,
    ownerNumber: ownerJid ? numOf(ownerJid) : "",
    announce: Boolean(meta.announce),
    restrict: Boolean(meta.restrict),
    joinApprovalMode: Boolean(meta.joinApprovalMode),
    memberAddMode: Boolean(meta.memberAddMode),
    ephemeral: meta.ephemeralDuration ?? 0,
    community: Boolean(meta.isCommunity),
    botAdmin: Boolean(botP?.admin),
    botMember: Boolean(botP),
    protect: protectOf(id),
    features: Object.entries(dbg)
      .filter(([, v]) => v === true)
      .map(([k]) => k)
      .slice(0, 20),
    picture: await pictureDataUrl(s, id)
  };
}

/** Proteksi grup: nilai efektif (grup → bawaan global → kode) untuk semua anti. */
function protectOf(id) {
  const g = app.db?.group?.[id] ?? {};
  const pr = protect.settings(g, app.config);
  const anti = Object.fromEntries(protect.ANTI.map(a => [a.key, pr[a.key] === true]));
  return {
    ...anti,
    antitagall: pr.antitagall,
    tagallMax: pr.tagallMax,
    tagallRatio: pr.tagallRatio,
    antitagstory: pr.antitagstory,
    antivirtex: pr.antivirtex,
    antivirtexLevel: pr.antivirtexLevel,
    sumber: pr.sumber,
    items: protect.ANTI.map(a => ({
      key: a.key,
      name: a.name,
      desc: a.desc,
      on: pr[a.key] === true
    })),
    antilinkList: antilink.listOf(g),
    antilinkTypes: antilink.typesOf(g),
    antilinkTypeOptions: Object.entries(antilink.TYPES).map(([key, t]) => ({ key, label: t.label }))
  };
}

function groupProtectGet({ params }) {
  return protectOf(groupIdOf(params.id));
}

function groupProtectSet({ params, body }) {
  const id = groupIdOf(params.id);
  if (!app.db) bad("Database belum siap.", 503);
  app.db.group ||= {};
  const g = (app.db.group[id] ||= {});
  const patch = {};
  for (const a of protect.ANTI) if (typeof body?.[a.key] === "boolean") patch[a.key] = body[a.key];
  if (body?.tagallMax != null) patch.tagallMax = body.tagallMax;
  if (body?.tagallRatio != null) patch.tagallRatio = body.tagallRatio;
  if (body?.antivirtexLevel) patch.antivirtexLevel = body.antivirtexLevel;
  if (Object.keys(patch).length) protect.set(id, patch);
  if (body?.antilinkTypes !== undefined) antilink.setTypes(id, body.antilinkTypes);
  if (body?.antilinkList !== undefined) antilink.set(id, body.antilinkList); // string per baris atau array
  if (body?.reset === true) for (const a of protect.ANTI) delete g[a.key];
  saveDB();
  return protectOf(id);
}

async function groupMembers({ params, query }) {
  const id = groupIdOf(params.id);
  const meta = await groupMeta(id, query.refresh === "1");
  const me = botKeys(needSock());
  const all = (meta.participants ?? []).map(p => memberRow(p, me));
  const q = String(query.q ?? "")
    .toLowerCase()
    .trim();
  let rows = all;
  if (query.role === "admin") rows = rows.filter(r => r.role !== "member");
  if (q)
    rows = rows.filter(r =>
      `${r.number} ${r.name} ${r.id} ${r.lid ?? ""}`.toLowerCase().includes(q)
    );
  rows = [...rows].sort(
    (a, b) =>
      ROLE_RANK[a.role] - ROLE_RANK[b.role] ||
      String(a.name || a.number).localeCompare(String(b.name || b.number))
  );
  const limit = Math.min(Math.max(+query.limit || 25, 1), 100),
    page = Math.max(+query.page || 1, 1);
  return {
    id,
    total: rows.length,
    size: all.length,
    admins: all.filter(r => r.role !== "member").length,
    page,
    pages: Math.max(Math.ceil(rows.length / limit), 1),
    members: rows.slice((page - 1) * limit, page * limit)
  };
}

async function groupEdit({ params, body }) {
  const id = groupIdOf(params.id);
  const s = needSock();
  const done = {};
  if (body.subject !== undefined) {
    const v = String(body.subject).trim();
    if (!v) bad("Nama grup tidak boleh kosong.");
    if ([...v].length > 100) bad("Nama grup maksimal 100 karakter.");
    await wa(() => s.groupUpdateSubject(id, v));
    touchLive(id, { subject: v });
    done.subject = v;
  }
  if (body.desc !== undefined) {
    const v = String(body.desc).trim();
    if ([...v].length > 2048) bad("Deskripsi maksimal 2048 karakter.");
    await wa(() => s.groupUpdateDescription(id, v || null));
    done.desc = v;
  }
  if (!Object.keys(done).length) bad("Tidak ada yang diubah (isi subject dan/atau desc).");
  return { ok: true, ...done };
}

// WhatsApp menerima foto grup berbentuk persegi; potong tengah lalu kecilkan ke 640x640 JPEG.
async function squareJpeg(buf) {
  try {
    const img = await Jimp.read(buf);
    img.cover({ w: 640, h: 640 });
    return await img.getBuffer("image/jpeg", { quality: 85 });
  } catch {
    bad("Gambar tidak bisa diproses. Pakai PNG / JPG / WEBP yang valid.");
  }
}

async function groupPicture({ params, body }) {
  const id = groupIdOf(params.id);
  const s = needSock();
  if (body.remove === true) {
    await wa(() => s.removeProfilePicture(id));
    return { ok: true, removed: true };
  }
  const m = /^data:image\/(png|jpe?g|webp);base64,(.+)$/s.exec(String(body.dataUrl ?? ""));
  if (!m) bad("Kirim gambar png/jpg/webp sebagai dataUrl.");
  const buf = Buffer.from(m[2], "base64");
  if (buf.length > 8 * 1048576) bad("Gambar terlalu besar (maks 8 MB).", 413);
  const jpg = await squareJpeg(buf);
  await wa(() => s.updateProfilePicture(id, jpg));
  return { ok: true };
}

async function memberAction({ params, body }) {
  const id = groupIdOf(params.id);
  const act = MEMBER_ACTIONS[params.action];
  if (!act) bad("Aksi tidak dikenal.", 404);
  const s = needSock();
  const wanted = (Array.isArray(body.jids) ? body.jids : body.jid ? [body.jid] : [])
    .map(stripDevice)
    .filter(Boolean);
  if (!wanted.length) bad("Pilih minimal satu anggota (jids).");
  if (wanted.length > 50) bad("Maksimal 50 anggota per permintaan.");
  const meta = await groupMeta(id, true);
  const me = botKeys(s);
  const results = [],
    targets = [];
  for (const j of wanted) {
    const p = (meta.participants ?? []).find(x => matchesAny(x, new Set([j])));
    if (!p) results.push({ jid: j, ok: false, error: "Bukan anggota grup ini." });
    else if (matchesAny(p, me))
      results.push({ jid: j, ok: false, error: "Tidak bisa dilakukan pada bot sendiri." });
    else if (p.admin === "superadmin" && act !== "promote")
      results.push({ jid: j, ok: false, error: "Pembuat grup tidak bisa diubah/dikeluarkan." });
    else if (act === "promote" && p.admin)
      results.push({ jid: j, ok: false, error: "Sudah menjadi admin." });
    else if (act === "demote" && !p.admin)
      results.push({ jid: j, ok: false, error: "Bukan admin." });
    else targets.push({ ask: j, id: p.id });
  }
  if (targets.length) {
    const res = await wa(() =>
      s.groupParticipantsUpdate(
        id,
        targets.map(t => t.id),
        act
      )
    );
    for (const t of targets) {
      const r = (res ?? []).find(x => stripDevice(x.jid) === stripDevice(t.id));
      const status = String(r?.status ?? "200");
      results.push({
        jid: t.ask,
        ok: status === "200",
        ...(status === "200" ? {} : { error: `WhatsApp menolak (status ${status}).` })
      });
    }
    try {
      const fresh = await groupMeta(id, true);
      touchLive(id, { size: fresh.size ?? fresh.participants?.length });
    } catch {}
  }
  return { ok: results.length > 0 && results.every(r => r.ok), action: params.action, results };
}

/* ---------- vault View Once + store pesan ---------- */
const vaultList = () => ({ stats: vault.vaultStats(), items: vault.vaultList() });

function vaultFile({ params, query }) {
  const r = vault.vaultRead(params.id);
  if (!r) bad("Item vault tidak ditemukan.", 404);
  const mime =
    r.meta.mimetype?.split(";")[0] ||
    { image: "image/jpeg", video: "video/mp4", audio: "audio/ogg" }[r.meta.type] ||
    "application/octet-stream";
  return {
    __raw: {
      buffer: r.buffer,
      mime,
      filename: query.download ? `${r.meta.type}-${r.meta.id}.${r.meta.ext}` : null
    }
  };
}

function vaultDelete({ params }) {
  if (!vault.vaultRemove(params.id)) bad("Item vault tidak ditemukan.", 404);
  return vaultList();
}

function vaultClear() {
  return { removed: vault.vaultClear(), ...vaultList() };
}

/** Pesan mentah dari store (bagian biner dipotong; untuk inspeksi, bukan unduhan). */
function messageGet({ params }) {
  const m = app.getMessage?.(params.id) || vault.getMessage(params.id);
  if (!m) bad("Pesan tidak ada di store.", 404);
  const view = JSON.parse(
    JSON.stringify(m, (_k, v) =>
      v?.type === "Buffer" || v instanceof Uint8Array
        ? `<${v.length ?? v.data?.length ?? 0} byte>`
        : typeof v === "bigint"
          ? String(v)
          : v
    )
  );
  return { id: params.id, vault: vault.vaultGet(params.id), message: view };
}

/* ---------- kompres media ---------- */
const compressStatus = () => ({
  config: compress.compressCfg(),
  defaults: compress.DEFAULTS
});

function compressSet({ body }) {
  compress.setCompressCfg(body);
  return compressStatus();
}

/** Uji kompres dari unggahan dasbor: body { kind, data(base64) } → ukuran sebelum/sesudah. */
async function compressTest({ body }) {
  const buf = Buffer.from(String(body.data ?? "").replace(/^data:[^,]+,/, ""), "base64");
  if (!buf.length) bad("Data kosong.");
  const r = await compress.compressMedia(buf, { minBytes: 0 });
  return {
    method: r.method,
    original: r.original,
    size: r.size,
    savedPercent: +(r.ratio * 100).toFixed(1),
    psnr: r.psnr ?? null,
    kept: r.kept
  };
}

export {
  saveSetting,
  vaultList,
  vaultFile,
  vaultDelete,
  vaultClear,
  messageGet,
  compressStatus,
  compressSet,
  compressTest,
  HttpError,
  TOGGLES,
  loadSettings,
  status,
  sampleStats,
  stats,
  logs,
  logsClear,
  msglog,
  msglogQ,
  msglogClear,
  botNumbers,
  hasIdentity,
  session,
  sessionQr,
  sessionPair,
  sessionAction,
  jadibotList,
  jadibotGet,
  jadibotStart,
  jadibotStop,
  jadibotPause,
  jadibotResume,
  jadibotLabel,
  jadibotLogs,
  jadibotRestart,
  jadibotDelete,
  commands,
  groups,
  users,
  userGet,
  userAction,
  settings,
  comboAll,
  comboSave,
  modulesStatus,
  htmlList,
  htmlGet,
  htmlSave,
  apiSync,
  apiSyncRefresh,
  apiSyncForget,
  gameCardAll,
  gameCardSave,
  gameCardPreview,
  packAll,
  packSave,
  packPreview,
  packCustomSave,
  packCustomDelete,
  offerSave,
  settingSet,
  sendContent,
  send,
  customAll,
  styleSave,
  brandSave,
  reactionsSave,
  quoteSave,
  respondSave,
  buttonsSave,
  connectionSave,
  themeSave,
  themeDelete,
  themeActive,
  eventSave,
  eventReset,
  menuPreview,
  preview,
  menuSave,
  profileCfgSave,
  profileGet,
  profileSet,
  profilePicture,
  privacyGet,
  privacySet,
  privacyUnblock,
  featuresGet,
  featuresSet,
  groupGet,
  groupMembers,
  groupEdit,
  groupProtectGet,
  groupProtectSet,
  groupPicture,
  memberAction
};
