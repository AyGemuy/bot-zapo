// Handler API dashboard. Semua fungsi menerima ({ req, url, params, body, query }) dan mengembalikan objek JSON
// (atau melempar HttpError). Tidak ada rahasia (token, kunci sesi) yang dikembalikan.
import fs from "fs";
import os from "os";
import path from "path";
import QRCode from "qrcode";
import { app } from "../core/state.js";
import { getLogs, clearLogs, logBus } from "../core/logger.js";
import { getJadiBotsList, startJadiBot, stopJadiBot, deleteJadiBot } from "../core/jadibot.js";

export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
const bad = (m, s = 400) => { throw new HttpError(s, m); };
const sock = () => app.runtime.mainSock;
const digits = v => String(v ?? "").replace(/\D/g, "");

/* ---------- util ---------- */
let zapoVersion = null;
function getZapoVersion() {
  if (zapoVersion) return zapoVersion;
  try { zapoVersion = JSON.parse(fs.readFileSync(path.resolve("node_modules/zapo-js/package.json"), "utf-8")).version; } catch { zapoVersion = "?"; }
  return zapoVersion;
}
const uniqueCommands = () => {
  const map = app.runtime.loader?.commandMap;
  return map ? [...new Set(map.values())] : [];
};
const SETTINGS_FILE = path.resolve("data", "runtime-settings.json");
export const TOGGLES = {
  anticall: "Tolak panggilan masuk otomatis", anticallBlock: "Blokir penelepon (anticall)", voipAutoAnswer: "Jawab panggilan 1:1 otomatis (jika anticall mati)",
  autoRead: "Tandai pesan dibaca otomatis", autoTyping: "Indikator mengetik otomatis", autoBio: "Update bio otomatis",
  logMessages: "Catat semua jenis pesan masuk di log (stiker, audio, gambar, dll.)",
  self: "Mode self (hanya owner)", maintenance: "Mode maintenance", noprefix: "Perintah tanpa prefix", antiBot: "Anti bot"
};
export function loadRuntimeSettings() {
  try {
    const saved = JSON.parse(fs.readFileSync(SETTINGS_FILE, "utf-8"));
    for (const [k, v] of Object.entries(saved)) if (k in TOGGLES && typeof v === "boolean" && app.config) app.config[k] = v;
  } catch {}
}
function saveRuntimeSetting(key, value) {
  let saved = {};
  try { saved = JSON.parse(fs.readFileSync(SETTINGS_FILE, "utf-8")); } catch {}
  saved[key] = value;
  fs.mkdirSync(path.dirname(SETTINGS_FILE), { recursive: true });
  fs.writeFileSync(SETTINGS_FILE, JSON.stringify(saved, null, 2));
}

/* ---------- status ---------- */
export function status() {
  const s = sock();
  const jb = getJadiBotsList();
  const mem = process.memoryUsage();
  return {
    bot: { name: app.config?.name, version: app.config?.version, owner: (app.config?.owner || []).length },
    connection: app.runtime.connection,
    user: s?.user ? { id: s.user.jid || s.user.id, name: s.user.name } : null,
    registered: app.runtime.pairing.registered,
    uptimeSec: Math.floor(process.uptime()),
    botUptimeSec: Math.floor((Date.now() - app.runtime.startTime) / 1000),
    memory: { rss: mem.rss, heapUsed: mem.heapUsed, heapTotal: mem.heapTotal, systemTotal: os.totalmem(), systemFree: os.freemem() },
    load: os.loadavg(),
    system: { node: process.version, platform: `${os.platform()} ${os.arch()}`, pid: process.pid, cpus: os.cpus().length },
    counts: {
      commands: uniqueCommands().length,
      users: Object.keys(app.db?.user || {}).length,
      groups: Object.keys(app.db?.group || {}).length,
      jadibot: jb.length, jadibotOnline: jb.filter(b => b.status === "ONLINE").length
    },
    zapo: { version: getZapoVersion(), voip: Boolean(s?.client?.voip) },
    web: app.runtime.web
  };
}

/* ---------- statistik (riwayat 5 menit @5 dtk) ---------- */
const HIST_MAX = 60, history = [], logTotals = { info: 0, ok: 0, warn: 0, error: 0 };
let bucket = { info: 0, ok: 0, warn: 0, error: 0 }, sampler = null, lastCpu = process.cpuUsage(), lastT = Date.now();
const onStatLog = e => { const l = e?.level in logTotals ? e.level : "info"; logTotals[l]++; bucket[l]++; };
function sample() {
  const now = Date.now(), c = process.cpuUsage(), dt = Math.max(now - lastT, 1);
  const cpu = Math.min(100, ((c.user - lastCpu.user + c.system - lastCpu.system) / 1000) / dt * 100);
  lastCpu = c; lastT = now;
  const m = process.memoryUsage();
  history.push({ t: now, rss: m.rss, heap: m.heapUsed, cpu, load: os.loadavg()[0], logs: bucket });
  bucket = { info: 0, ok: 0, warn: 0, error: 0 };
  if (history.length > HIST_MAX) history.shift();
}
export function startStatsSampler() {
  if (sampler) return;
  logBus.on("log", onStatLog); sample();
  sampler = setInterval(sample, 5000); sampler.unref?.();
}
export function stopStatsSampler() { if (sampler) { clearInterval(sampler); sampler = null; logBus.off("log", onStatLog); } }
export function stats() { if (!history.length) sample(); return { status: status(), history: history.slice(), logTotals: { ...logTotals } }; }

/* ---------- logs ---------- */
export const logs = ({ query }) => ({ logs: getLogs({ since: +query.since || 0, limit: Math.min(+query.limit || 500, 2000), level: query.level, q: query.q }) });
export const logsClear = () => { clearLogs(); return { ok: true }; };

/* ---------- session / pairing ---------- */
function listBackups() {
  const out = [];
  const root = path.resolve(".");
  try {
    for (const f of fs.readdirSync(root)) if (/^session\.removed-\d+$/.test(f)) out.push({ name: f, at: +f.split("-")[1], kind: "sesi dipindah (logout/401)" });
  } catch {}
  return out.sort((a, b) => b.at - a.at);
}
const PAIR_FILE = path.resolve("data", "pairing-number.txt");
const savedNumber = () => { try { return digits(fs.readFileSync(PAIR_FILE, "utf-8")); } catch { return ""; } };
const maskNumber = n => (n.length > 6 ? `${n.slice(0, 4)}••••${n.slice(-3)}` : n);
export function session() {
  const p = app.runtime.pairing;
  const known = digits(process.env.PAIRING_NUMBER || app.config?.pairing?.number || app.config?.pairingNumber) || savedNumber();
  return {
    registered: p.registered, connection: app.runtime.connection,
    pairing: {
      required: p.required, mode: p.mode || "pair", hasQr: Boolean(p.qr), qrAgeSec: p.qr ? Math.floor((Date.now() - p.qrAt) / 1000) : null,
      code: p.code, codeAgeSec: p.code ? Math.floor((Date.now() - p.codeAt) / 1000) : null,
      knownNumber: known ? maskNumber(known) : null, auto: Boolean(known)
    },
    backups: listBackups()
  };
}
export async function sessionQr() {
  const qr = app.runtime.pairing.qr;
  if (!qr) bad("Belum ada QR (bot sudah terhubung atau belum siap).", 404);
  return { dataUrl: await QRCode.toDataURL(qr, { margin: 2, width: 360 }), ageSec: Math.floor((Date.now() - app.runtime.pairing.qrAt) / 1000) };
}
export async function sessionPair({ body }) {
  const s = sock();
  if (!s) bad("Socket belum siap.", 503);
  if (app.runtime.pairing.registered) bad("Bot sudah terhubung ke akun. Logout dulu untuk pairing ulang.");
  if (!app.runtime.pairing.required) bad("Belum siap menerima pairing code — tunggu sampai QR tampil, lalu coba lagi.", 409);
  let number = digits(body.number) || digits(process.env.PAIRING_NUMBER || app.config?.pairing?.number || app.config?.pairingNumber) || savedNumber();
  if (number.startsWith("0")) number = "62" + number.slice(1);
  if (number.length < 8 || number.length > 15) bad("Nomor tidak valid (format internasional tanpa +, mis. 62812xxxx).");
  const raw = await s.requestPairingCode(number);
  try { fs.mkdirSync(path.dirname(PAIR_FILE), { recursive: true }); fs.writeFileSync(PAIR_FILE, number + "\n", { mode: 0o600 }); } catch {}
  const code = raw?.match(/.{1,4}/g)?.join("-") || raw;
  app.runtime.pairing.code = code; app.runtime.pairing.codeAt = Date.now();
  return { code };
}
export function sessionAction({ params, body }) {
  const a = app.runtime.actions || {};
  const act = params.action;
  if (act === "reconnect") { if (!a.reconnect) bad("Belum siap.", 503); setTimeout(() => a.reconnect(), 200); return { ok: true, message: "Menghubungkan ulang..." }; }
  if (act === "logout") {
    if (body.confirm !== true) bad("Konfirmasi diperlukan (confirm: true).");
    if (!a.logout) bad("Belum siap.", 503);
    setTimeout(() => a.logout(), 200);
    return { ok: true, message: "Logout & pairing ulang dimulai. Sesi lama dipindah ke cadangan." };
  }
  if (act === "restart") {
    if (body.confirm !== true) bad("Konfirmasi diperlukan (confirm: true).");
    setTimeout(() => process.exit(0), 600);
    return { ok: true, message: "Proses berhenti. Jalankan ulang dari panel hosting bila tidak otomatis." };
  }
  bad("Aksi tidak dikenal.", 404);
}

/* ---------- jadibot ---------- */
const dataUrl = buf => `data:image/png;base64,${Buffer.from(buf).toString("base64")}`;
function jadiView(num) {
  const row = getJadiBotsList().find(b => b.number === num);
  const pending = app.jadibot.pending.get(num) || null;
  return { ...(row || { number: num, status: pending ? "PAIRING" : "OFFLINE" }), pending };
}
export const jadibotList = () => {
  const list = getJadiBotsList().map(b => ({ ...b, pending: app.jadibot.pending.get(b.number) || null }));
  for (const [num, pending] of app.jadibot.pending) if (!list.some(b => b.number === num)) list.push({ number: num, status: "PAIRING", pending });
  return { bots: list };
};
export const jadibotGet = ({ params }) => jadiView(digits(params.num));
export async function jadibotStart({ body }) {
  const s = sock();
  if (!s) bad("Bot utama belum siap.", 503);
  const num = digits(body.number);
  if (num.length < 8 || num.length > 15) bad("Nomor tidak valid.");
  const mode = body.mode === "qr" ? "qr" : "pair";
  app.jadibot.pending.set(num, { mode, at: Date.now() });
  const clear = () => setTimeout(() => app.jadibot.pending.delete(num), 5 * 60e3).unref();
  try {
    const inst = await startJadiBot(s, `${num}@s.whatsapp.net`, {
      mode,
      onQR: (buf, attempt, max) => app.jadibot.pending.set(num, { mode: "qr", qr: dataUrl(buf), attempt, max, at: Date.now() }),
      onPairingCode: (code, attempt, max) => app.jadibot.pending.set(num, { mode: "pair", code, attempt, max, at: Date.now() })
    });
    if (inst) app.jadibot.starting.set(num, inst);
  } catch (e) { app.jadibot.pending.delete(num); bad(`Gagal memulai jadibot: ${e?.message || e}`, 500); }
  clear();
  return jadiView(num);
}
export const jadibotStop = ({ params }) => ({ ok: stopJadiBot(digits(params.num)) });
export async function jadibotRestart({ params }) {
  const num = digits(params.num), s = sock();
  if (!s) bad("Bot utama belum siap.", 503);
  stopJadiBot(num);
  const inst = await startJadiBot(s, `${num}@s.whatsapp.net`, { mode: "pair" });
  if (inst) app.jadibot.starting.set(num, inst);
  return jadiView(num);
}
export async function jadibotDelete({ params }) {
  const num = digits(params.num);
  stopJadiBot(num);
  app.jadibot.pending.delete(num);
  return { ok: Boolean(await deleteJadiBot(num)) };
}

/* ---------- commands ---------- */
export function commands() {
  const list = uniqueCommands().map(c => ({
    name: c.name, aliases: c.aliases || [], category: c.category || "Lainnya", description: c.description || "",
    flags: ["owner", "premium", "limit", "group", "private", "admin", "botAdmin", "register"].filter(k => c[k])
  }));
  const categories = [...new Set(list.map(c => c.category))].sort();
  return { total: list.length, categories, commands: list.sort((a, b) => a.name.localeCompare(b.name)) };
}

/* ---------- groups ---------- */
let liveGroups = { at: 0, list: [] };
export async function groups({ query }) {
  const s = sock();
  const dbGroups = app.db?.group || {};
  let source = "db";
  if (s && (query.refresh === "1" || Date.now() - liveGroups.at > 5 * 60e3) && s.client?.getState?.().connected) {
    try {
      const all = await Promise.race([s.groupFetchAllParticipating(), new Promise((_, r) => setTimeout(() => r(new Error("timeout")), 15e3))]);
      liveGroups = { at: Date.now(), list: Object.values(all) };
    } catch {}
  }
  let list;
  if (liveGroups.list.length) {
    source = "live";
    list = liveGroups.list.map(g => ({ id: g.id, subject: g.subject, size: g.size, announce: g.announce, restrict: g.restrict, ephemeral: g.ephemeralDuration || 0, community: Boolean(g.isCommunity) }));
  } else list = Object.keys(dbGroups).map(id => ({ id, subject: dbGroups[id]?.name || dbGroups[id]?.subject || "", size: null }));
  list = list.map(g => ({ ...g, features: Object.entries(dbGroups[g.id] || {}).filter(([, v]) => v === true).map(([k]) => k).slice(0, 12) }));
  const q = String(query.q || "").toLowerCase();
  if (q) list = list.filter(g => `${g.subject} ${g.id}`.toLowerCase().includes(q));
  return { source, fetchedAt: liveGroups.at || null, total: list.length, groups: list.sort((a, b) => String(a.subject).localeCompare(String(b.subject))).slice(0, 500) };
}

/* ---------- users ---------- */
const userRow = (id, u) => ({ id, name: u?.name || u?.pushName || "", level: u?.level ?? null, exp: u?.exp ?? 0, limit: u?.limit ?? null, money: u?.money ?? null, premium: Boolean(u?.premium?.status), banned: u?.banned === true });
export function users({ query }) {
  const all = Object.entries(app.db?.user || {});
  const q = String(query.q || "").toLowerCase();
  let rows = all.map(([id, u]) => userRow(id, u));
  if (q) rows = rows.filter(r => `${r.id} ${r.name}`.toLowerCase().includes(q));
  if (query.filter === "banned") rows = rows.filter(r => r.banned);
  if (query.filter === "premium") rows = rows.filter(r => r.premium);
  rows.sort((a, b) => b.exp - a.exp);
  const limit = Math.min(+query.limit || 25, 100), page = Math.max(+query.page || 1, 1);
  return { total: rows.length, page, pages: Math.max(Math.ceil(rows.length / limit), 1), users: rows.slice((page - 1) * limit, page * limit), banned: all.filter(([, u]) => u?.banned === true).length, premium: all.filter(([, u]) => u?.premium?.status).length };
}
export function userAction({ params, body }) {
  const u = app.db?.user?.[params.id];
  if (!u) bad("User tidak ditemukan.", 404);
  if (params.action === "ban") { u.banned = body.value !== false; return userRow(params.id, u); }
  bad("Aksi tidak dikenal.", 404);
}

/* ---------- settings ---------- */
export function settings() {
  const c = app.config || {};
  return {
    toggles: Object.entries(TOGGLES).map(([key, label]) => ({ key, label, value: key === "logMessages" ? c[key] !== false : Boolean(c[key]) })),
    info: { name: c.name, version: c.version, footer: c.footer, owner: (c.owner || []).map(o => String(o).replace(/(\d{4})\d+(\d{3})/, "$1•••$2")), cooldown: c.cooldown, defaultLimit: c.defaultLimit },
    web: app.runtime.web, env: { node: process.version, tz: process.env.TZ || Intl.DateTimeFormat().resolvedOptions().timeZone }
  };
}
export function settingSet({ body }) {
  if (!(body.key in TOGGLES) || typeof body.value !== "boolean") bad("Pengaturan tidak valid.");
  if (!app.config) bad("Config belum siap.", 503);
  app.config[body.key] = body.value;
  saveRuntimeSetting(body.key, body.value);
  return settings();
}

/* ---------- kirim pesan: SEMUA jenis, tanpa filter ---------- */
// body: { to, type, text, caption, url | data(base64) | dataUrl, mimetype, fileName, ptt, viewOnce, gif,
//         latitude, longitude, name, address, contacts:[{name,number}], poll:{name,options,selectableCount},
//         react:{id, emoji, fromMe, participant}, raw:{…proto.IMessage}, quoted:{id,fromMe,participant,text}, mentions:[…] }
// type: auto | text | image | video | audio | voice | sticker | document | ptv | location | contact | poll | react | raw
const MIME_BY_EXT = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", gif: "image/gif", webp: "image/webp", mp4: "video/mp4", mkv: "video/x-matroska", webm: "video/webm", mov: "video/quicktime", mp3: "audio/mpeg", ogg: "audio/ogg; codecs=opus", opus: "audio/ogg; codecs=opus", m4a: "audio/mp4", wav: "audio/wav", pdf: "application/pdf" };
function parseSource(body) {
  let mime = body.mimetype || "", buf = null;
  if (body.dataUrl) { const m = /^data:([^;,]+)?(;base64)?,(.*)$/s.exec(String(body.dataUrl)); if (!m) bad("dataUrl tidak valid."); mime = mime || m[1] || ""; buf = Buffer.from(m[3], m[2] ? "base64" : "utf8"); }
  else if (body.data) buf = Buffer.from(String(body.data), "base64");
  if (buf) return { value: buf, mime };
  if (body.url) { const u = String(body.url).trim(); if (!/^https?:\/\//i.test(u)) bad("URL harus http(s)."); return { value: { url: u }, mime }; }
  return null;
}
function detectType(body, src) {
  const mime = String(src?.mime || "").toLowerCase(), name = String(body.fileName || body.url || "").toLowerCase().split("?")[0];
  const ext = name.split(".").pop();
  const m = mime || MIME_BY_EXT[ext] || "";
  if (m === "image/webp" && (body.sticker || ext === "webp")) return "sticker";
  if (m.startsWith("image/")) return "image";
  if (m.startsWith("video/")) return "video";
  if (m.startsWith("audio/")) return "audio";
  return "document";
}
export function buildSendContent(body) {
  let type = String(body.type || "auto").toLowerCase();
  const src = parseSource(body);
  const text = body.text != null ? String(body.text) : "";
  if (type === "auto") type = src ? detectType(body, src) : body.raw ? "raw" : body.poll ? "poll" : body.contacts ? "contact" : body.latitude != null ? "location" : body.react ? "react" : "text";
  const mimeOf = d => body.mimetype || src?.mime || MIME_BY_EXT[String(body.fileName || body.url || "").toLowerCase().split("?")[0].split(".").pop()] || d;
  let c;
  switch (type) {
    case "text": if (!text) bad("Teks wajib diisi."); c = { text }; break;
    case "image": case "video": case "sticker": case "document": {
      if (!src) bad("Sumber file (url / data) wajib untuk tipe " + type + ".");
      c = { [type]: src.value }; const mt = mimeOf(""); if (mt) c.mimetype = mt;
      if (text && type !== "sticker") c.caption = text;
      if (type === "document") c.fileName = body.fileName || String(body.url || "file").split("/").pop().split("?")[0] || "file";
      if (type === "video" && body.gif) c.gifPlayback = true;
      break;
    }
    case "ptv": if (!src) bad("Sumber file wajib."); c = { video: src.value, ptv: true, mimetype: mimeOf("video/mp4") }; break;
    case "audio": case "voice": {
      if (!src) bad("Sumber file wajib untuk audio.");
      c = { audio: src.value, mimetype: mimeOf("audio/mpeg") };
      if (type === "voice" || body.ptt) { c.ptt = true; if (!/opus|ogg/i.test(c.mimetype)) c.mimetype = "audio/ogg; codecs=opus"; }
      break;
    }
    case "location": {
      const lat = Number(body.latitude), lng = Number(body.longitude);
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) bad("latitude/longitude tidak valid.");
      c = { location: { degreesLatitude: lat, degreesLongitude: lng, name: body.name || undefined, address: body.address || undefined } }; break;
    }
    case "contact": {
      const list = (body.contacts || []).map(x => ({ displayName: String(x.name || x.number), vcard: `BEGIN:VCARD\nVERSION:3.0\nFN:${String(x.name || x.number).replace(/\n/g, " ")}\nTEL;type=CELL;waid=${digits(x.number)}:+${digits(x.number)}\nEND:VCARD` }));
      if (!list.length) bad("Kontak kosong."); c = { contacts: { displayName: list[0].displayName, contacts: list } }; break;
    }
    case "poll": {
      const p = body.poll || {}; const opts = (p.options || []).map(String).filter(Boolean);
      if (!p.name || opts.length < 2) bad("Poll butuh judul dan minimal 2 opsi.");
      c = { poll: { name: String(p.name), values: opts, selectableCount: Math.max(1, +p.selectableCount || 1) } }; break;
    }
    case "react": {
      const r = body.react || {}; if (!r.id) bad("react.id (ID pesan) wajib.");
      c = { react: { text: String(r.emoji ?? "👍"), key: { remoteJid: null, id: r.id, fromMe: !!r.fromMe, participant: r.participant } } }; break;
    }
    case "raw": if (!body.raw || typeof body.raw !== "object") bad("raw harus objek proto.IMessage."); c = body.raw; break;
    default: bad("Tipe pesan tidak dikenal: " + type);
  }
  if (body.viewOnce && c.react == null) c.viewOnce = true;
  if (Array.isArray(body.mentions) && body.mentions.length) c.mentions = body.mentions.map(m => (String(m).includes("@") ? m : `${digits(m)}@s.whatsapp.net`));
  return { type, content: c };
}
export async function send({ body }) {
  const s = sock();
  if (!s || !s.client?.getState?.().connected) bad("Bot belum terhubung.", 503);
  let to = String(body.to || "").trim();
  if (!to.includes("@")) { const n = digits(to); if (n.length < 8) bad("Tujuan tidak valid."); to = `${n}@s.whatsapp.net`; }
  const { type, content } = buildSendContent(body);
  if (content.react) content.react.key.remoteJid = to;
  const options = {};
  if (body.quoted?.id) options.quoted = { key: { remoteJid: to, id: String(body.quoted.id), fromMe: !!body.quoted.fromMe, participant: body.quoted.participant }, message: { conversation: String(body.quoted.text || " ") } };
  try {
    const r = await s.sendMessage(to, content, options);
    return { ok: true, id: r?.key?.id, to, type };
  } catch (e) { bad(`Gagal mengirim (${type}): ${e?.message || e}`, 502); }
}
