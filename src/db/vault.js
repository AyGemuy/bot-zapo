// Penyimpanan persisten di disk (data/store) — tahan restart:
//   1) Store pesan  : pesan mentah terbaru (termasuk mediaKey) → getMessage(id) untuk quote/reply bertingkat setelah restart
//   2) Vault        : media View Once ditangkap otomatis saat pesan masuk (diunduh & disimpan, jadi tetap bisa dibuka
//                     walau di server WhatsApp sudah kedaluwarsa / sudah dibuka)
// Konfigurasi (config.vault): { enabled, store, maxMessages, maxItems, maxMB, ttlDays, maxFileMB }
import fs from "node:fs";
import path from "node:path";

import { app } from "@/core/state.js";

const DIR = path.join(process.cwd(), "data", "store");
const MEDIA_DIR = path.join(DIR, "vault");
const MSG_FILE = path.join(DIR, "messages.json");
const IDX_FILE = path.join(DIR, "vault.json");

const DEFAULTS = {
  enabled: true,
  store: true,
  maxMessages: 2500,
  maxItems: 300,
  maxMB: 500,
  ttlDays: 30,
  maxFileMB: 64
};
const cfg = () => ({ ...DEFAULTS, ...(app.config?.vault || {}) });

/* ---------- serialisasi aman (Buffer/bigint/Long) ---------- */
const replacer = (_k, v) => {
  if (typeof v === "bigint") return Number(v);
  if (v instanceof Uint8Array) return { $b64: Buffer.from(v).toString("base64") };
  if (v?.type === "Buffer" && Array.isArray(v.data))
    return { $b64: Buffer.from(v.data).toString("base64") };
  return v;
};
const reviver = (_k, v) =>
  v && typeof v === "object" && typeof v.$b64 === "string" ? Buffer.from(v.$b64, "base64") : v;
const clone = o => JSON.parse(JSON.stringify(o, replacer), reviver);

function readJson(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"), reviver);
  } catch {
    return fallback;
  }
}
function writeJsonAtomic(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, replacer));
  fs.renameSync(tmp, file);
}
const debounced = (fn, ms) => {
  let t = null;
  return () => {
    clearTimeout(t);
    t = setTimeout(fn, ms);
    t.unref?.();
  };
};

/* ---------- 1) Store pesan ---------- */
let messages = null; // Map id → { key, message, sender, pushName, timestamp }
function loadMessages() {
  if (messages) return messages;
  messages = new Map(Object.entries(readJson(MSG_FILE, {})));
  return messages;
}
const flushMessages = debounced(() => {
  try {
    writeJsonAtomic(MSG_FILE, Object.fromEntries(loadMessages()));
  } catch (e) {
    console.warn("[STORE] gagal menyimpan pesan:", e?.message || e);
  }
}, 4000);

const unwrap = m => {
  for (let i = 0; i < 5 && m; i++) {
    const n =
      m.ephemeralMessage?.message ||
      m.viewOnceMessage?.message ||
      m.viewOnceMessageV2?.message ||
      m.viewOnceMessageV2Extension?.message ||
      m.viewOnceMessageV3?.message ||
      m.documentWithCaptionMessage?.message;
    if (!n) break;
    m = n;
  }
  return m;
};
const MEDIA_KEYS = ["imageMessage", "videoMessage", "audioMessage"];
/** Info View Once dari pesan mentah → { type, node } atau null. */
function viewOnceOf(message) {
  if (!message) return null;
  const wrapped = Boolean(
    message.viewOnceMessage ||
    message.viewOnceMessageV2 ||
    message.viewOnceMessageV2Extension ||
    message.viewOnceMessageV3
  );
  const inner = unwrap(message);
  for (const k of MEDIA_KEYS) {
    const n = inner?.[k];
    if (n && (wrapped || n.viewOnce === true)) return { type: k.replace("Message", ""), node: n };
  }
  return null;
}

/** Simpan pesan ke store persisten (dipanggil untuk setiap pesan masuk). */
function remember(msg) {
  const c = cfg();
  if (!c.enabled || !c.store || !msg?.key?.id || !msg.message) return;
  const store = loadMessages();
  if (msg.message.protocolMessage || msg.message.reactionMessage || msg.message.pollUpdateMessage)
    return;
  store.delete(msg.key.id);
  store.set(msg.key.id, {
    key: clone(msg.key),
    message: clone(msg.message),
    sender: msg.key.participant || msg.key.remoteJid,
    pushName: msg.pushName || null,
    timestamp: Date.now()
  });
  while (store.size > c.maxMessages) store.delete(store.keys().next().value);
  flushMessages();
}
/** Ambil pesan (cache RAM → store disk). Mengembalikan { key, message, sender, ... } atau null. */
function getMessage(id) {
  if (!id) return null;
  const c = app.caches?.messages?.get(id);
  const raw = c?.message || c?.rawMessage;
  if (raw && c?.msg?.key)
    return { key: c.msg.key, message: raw, sender: c.sender, timestamp: c.timestamp };
  return loadMessages().get(id) || null;
}
/** Muat store ke cache RAM saat start (supaya semua lookup `caches.messages` lama ikut bekerja setelah restart). */
function hydrate(limit = 800) {
  const map = app.caches?.messages;
  if (!map || !cfg().store) return 0;
  let n = 0;
  const entries = [...loadMessages().entries()].slice(-limit);
  for (const [id, v] of entries) {
    if (map.has(id)) continue;
    map.set(id, {
      rawMessage: v.message,
      message: v.message,
      msg: { key: v.key, message: v.message, pushName: v.pushName },
      sender: v.sender,
      timestamp: Date.now() // umur cache RAM dihitung dari pemuatan, bukan dari waktu pesan asli
    });
    n++;
  }
  return n;
}

/* ---------- 2) Vault View Once ---------- */
let index = null; // id → meta
function loadIndex() {
  return (index ??= readJson(IDX_FILE, {}));
}
const flushIndex = debounced(() => {
  try {
    writeJsonAtomic(IDX_FILE, loadIndex());
  } catch (e) {
    console.warn("[VAULT] gagal menyimpan indeks:", e?.message || e);
  }
}, 1500);

const EXT = { image: "jpg", video: "mp4", audio: "ogg" };
const filePath = meta => path.join(MEDIA_DIR, `${meta.id}.${meta.ext}`);

function prune() {
  const c = cfg();
  const idx = loadIndex();
  const now = Date.now();
  let items = Object.values(idx).sort((a, b) => a.time - b.time);
  const drop = m => {
    try {
      fs.unlinkSync(filePath(m));
    } catch {}
    delete idx[m.id];
  };
  for (const m of items) if (c.ttlDays && now - m.time > c.ttlDays * 864e5) drop(m);
  items = Object.values(idx).sort((a, b) => a.time - b.time);
  while (items.length > c.maxItems) drop(items.shift());
  let total = items.reduce((s, m) => s + m.size, 0);
  while (items.length && total > c.maxMB * 1048576) {
    const m = items.shift();
    total -= m.size;
    drop(m);
  }
  flushIndex();
}

/**
 * Tangkap View Once dari pesan masuk: unduh media & simpan. `download` = fungsi (node,type) → Buffer.
 * Mengembalikan meta (atau null bila bukan View Once / dimatikan / gagal).
 */
async function captureViewOnce(msg, download) {
  const c = cfg();
  if (!c.enabled || !msg?.key?.id || msg.key.fromMe) return null;
  const vo = viewOnceOf(msg.message);
  if (!vo) return null;
  const id = msg.key.id;
  const idx = loadIndex();
  if (idx[id]) return idx[id];
  const size = Number(vo.node.fileLength || 0);
  if (size > c.maxFileMB * 1048576) return null;
  try {
    const buf = await download({ [`${vo.type}Message`]: vo.node }, vo.type);
    if (!buf?.length) return null;
    const meta = {
      id,
      chat: msg.key.remoteJid,
      sender: msg.key.participant || msg.key.remoteJid,
      pushName: msg.pushName || null,
      type: vo.type,
      mimetype: vo.node.mimetype || null,
      caption: vo.node.caption || "",
      seconds: vo.node.seconds || 0,
      ptt: Boolean(vo.node.ptt),
      ext: EXT[vo.type] || "bin",
      size: buf.length,
      time: Date.now()
    };
    fs.mkdirSync(MEDIA_DIR, { recursive: true });
    fs.writeFileSync(filePath(meta), buf);
    idx[id] = meta;
    prune();
    return meta;
  } catch (e) {
    console.warn("[VAULT] gagal menangkap View Once:", e?.message || e);
    return null;
  }
}

const vaultList = () => Object.values(loadIndex()).sort((a, b) => b.time - a.time);
const vaultGet = id => loadIndex()[id] || null;
const vaultRead = id => {
  const m = vaultGet(id);
  if (!m) return null;
  try {
    return { meta: m, buffer: fs.readFileSync(filePath(m)) };
  } catch {
    return null;
  }
};
function vaultRemove(id) {
  const m = vaultGet(id);
  if (!m) return false;
  try {
    fs.unlinkSync(filePath(m));
  } catch {}
  delete loadIndex()[id];
  flushIndex();
  return true;
}
const vaultClear = () =>
  vaultList()
    .map(m => m.id)
    .filter(vaultRemove).length;
const vaultStats = () => {
  const items = vaultList();
  return {
    enabled: cfg().enabled,
    count: items.length,
    bytes: items.reduce((s, m) => s + m.size, 0),
    messages: loadMessages().size,
    limits: { maxItems: cfg().maxItems, maxMB: cfg().maxMB, ttlDays: cfg().ttlDays }
  };
};

export {
  remember,
  getMessage,
  hydrate,
  viewOnceOf,
  captureViewOnce,
  vaultList,
  vaultGet,
  vaultRead,
  vaultRemove,
  vaultClear,
  vaultStats,
  filePath as vaultFilePath
};
