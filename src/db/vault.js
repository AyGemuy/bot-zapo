// Penyimpanan persisten di disk (data/store) — tahan restart:
//   1) Store pesan  : pesan mentah terbaru (termasuk mediaKey) → getMessage(id) untuk quote/reply bertingkat setelah restart
//   2) Vault        : media View Once ditangkap otomatis saat pesan masuk (diunduh & disimpan, jadi tetap bisa dibuka
//                     walau di server WhatsApp sudah kedaluwarsa / sudah dibuka)
// Konfigurasi (config.vault): { enabled, store, maxMessages, maxItems, maxMB, ttlDays, maxFileMB }
import fs from "node:fs";
import path from "node:path";

import { app } from "@/core/state.js";
import { download as zapoDownload, inspect } from "@/client/viewonce.js";
import { hasViewOnce, mediaEntries, mediaName, unwrap } from "@/helper/utils/wa.js";
import { DATA } from "@/core/paths.js";

const DIR = path.join(DATA, "store");
const MEDIA_DIR = path.join(DIR, "vault");
const MSG_FILE = path.join(DIR, "messages.json");
const IDX_FILE = path.join(DIR, "vault.json");

const DEFAULTS = {
  enabled: true,
  store: true,
  maxMessages: 2500,
  maxItems: 300,
  maxMB: 50,
  viewOnceAuto: true,
  whitelist: [],
  ttlDays: 30,
  maxFileMB: 64
};
const cfg = () => ({ ...DEFAULTS, ...(app.config?.vault ?? {}) });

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
function writeJson(file, data) {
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
    writeJson(MSG_FILE, Object.fromEntries(loadMessages()));
  } catch (e) {
    console.warn("[STORE] gagal menyimpan pesan:", e?.message || e);
  }
}, 4000);

/** Info View Once dari pesan mentah → { type, node } atau null. */
function viewOnceOf(message) {
  const info = inspect(message); // semua lapisan pembungkus (V2Extension/V3/ephemeral/…) + flag viewOnce pada node
  return info?.isViewOnce ? { type: info.type, node: info.node, info } : null;
}

/** Waktu pesan (ms): messageTimestamp WhatsApp (detik) jika ada, jika tidak waktu terima. */
function tsOf(msg) {
  const t = Number(msg?.messageTimestamp?.low ?? msg?.messageTimestamp);
  return t > 0 ? (t < 1e12 ? t * 1e3 : t) : Date.now();
}
/** Teks/caption pesan mentah (untuk pencarian & riwayat). */
function textOf(message) {
  const m = unwrap(message ?? {}, { max: 5 });
  return (
    m.conversation ??
    m.extendedTextMessage?.text ??
    Object.values(m).find(v => typeof v?.caption === "string")?.caption ??
    ""
  );
}
/** Jenis pesan: nama kunci pertama (mis. imageMessage → image). */
function kindOf(message) {
  const m = unwrap(message ?? {}, { max: 5 });
  const k = Object.keys(m).find(x => x !== "messageContextInfo") ?? "unknown";
  return k.replace(/Message$/, "").replace("extendedText", "text") || "text";
}
/** Waktu efektif entri store (pesan lama tanpa `ts` memakai waktu terima). */
const timeOf = v => v.ts ?? v.timestamp ?? 0;

/** Simpan pesan ke store persisten (dipanggil untuk setiap pesan masuk). */
function remember(msg) {
  const c = cfg();
  if (!c.enabled || !c.store || !msg?.key?.id || !msg.message) return;
  const store = loadMessages();
  if (msg.message.protocolMessage || msg.message.reactionMessage || msg.message.pollUpdateMessage)
    return;
  const prev = store.get(msg.key.id);
  store.delete(msg.key.id);
  store.set(msg.key.id, {
    key: clone(msg.key),
    message: clone(msg.message),
    sender: msg.key.participant || msg.key.remoteJid,
    chat: msg.key.remoteJid,
    pushName: msg.pushName ?? null,
    text: textOf(msg.message),
    type: kindOf(msg.message),
    ts: tsOf(msg),
    timestamp: Date.now(),
    ...(prev?.edits ? { edits: prev.edits } : {})
  });
  while (store.size > c.maxMessages) store.delete(store.keys().next().value);
  flushMessages();
}
/**
 * Cari pesan di store, terurut tanggal.
 * @param {object} o { chat, sender, q, type, from, to (ms), order: "desc"|"asc", limit, offset, edited }
 * @returns {{ id, chat, sender, pushName, text, type, ts, edits }[]}
 */
function query({
  chat,
  sender,
  q,
  type,
  from,
  to,
  order = "desc",
  limit = 20,
  offset = 0,
  edited
} = {}) {
  const needle = q ? String(q).toLowerCase() : null;
  const rows = [];
  for (const [id, v] of loadMessages()) {
    const t = timeOf(v);
    if (chat && v.chat !== chat && v.key?.remoteJid !== chat) continue;
    if (sender && !String(v.sender ?? "").startsWith(String(sender).split("@")[0])) continue;
    if (type && (v.type ?? kindOf(v.message)) !== type) continue;
    if (from && t < from) continue;
    if (to && t > to) continue;
    if (edited && !v.edits?.length) continue;
    const text = v.text ?? textOf(v.message);
    if (needle && !text.toLowerCase().includes(needle)) continue;
    rows.push({
      id,
      chat: v.chat ?? v.key?.remoteJid,
      sender: v.sender,
      pushName: v.pushName,
      text,
      type: v.type ?? kindOf(v.message),
      ts: t,
      edits: v.edits ?? []
    });
  }
  rows.sort((a, b) => (order === "asc" ? a.ts - b.ts : b.ts - a.ts));
  return rows.slice(offset, offset + limit);
}
/** Catat edit pesan: isi store diganti versi terbaru, versi lama masuk `edits`. */
function recordEdit(id, message, at = Date.now()) {
  const v = loadMessages().get(id);
  if (!v || !message) return false;
  (v.edits ??= []).push({ text: v.text ?? textOf(v.message), at });
  if (v.edits.length > 10) v.edits.shift();
  v.message = clone(message);
  v.text = textOf(message);
  flushMessages();
  return true;
}
/** Jumlah pesan per pengirim di satu chat (terurut terbanyak) + waktu pesan terakhir. */
function activity(chat) {
  const by = new Map();
  for (const v of loadMessages().values()) {
    if (v.chat !== chat && v.key?.remoteJid !== chat) continue;
    const k = String(v.sender ?? "").split("@")[0];
    const e = by.get(k) ?? { sender: k, count: 0, last: 0 };
    e.count++;
    e.last = Math.max(e.last, timeOf(v));
    by.set(k, e);
  }
  return [...by.values()].sort((a, b) => b.count - a.count);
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
  const entries = [...loadMessages().entries()]
    .sort((a, b) => timeOf(a[1]) - timeOf(b[1]))
    .slice(-limit);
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
    writeJson(IDX_FILE, loadIndex());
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
async function grabVO(msg, download) {
  const c = cfg();
  if (!c.enabled || !msg?.key?.id || msg.key.fromMe) return null;
  const vo = viewOnceOf(msg.message);
  if (!vo) return null;
  if (c.viewOnceAuto === false) return null;
  if (Array.isArray(c.whitelist) && c.whitelist.length) {
    const ids = [msg.key.remoteJid, msg.key.participant].filter(Boolean).map(j => String(j).split("@")[0].split(":")[0]);
    if (!c.whitelist.some(w => ids.includes(String(w).replace(/\D/g, "")))) return null;
  }
  const id = msg.key.id;
  const idx = loadIndex();
  if (idx[id]) return idx[id];
  const size = Number(vo.node.fileLength ?? 0);
  if (size > c.maxFileMB * 1048576) return null;
  try {
    // unduh lewat downloadMediaMessage zapo (error tampil jelas); dlNode lama hanya cadangan
    let buf = null;
    try {
      buf = (await zapoDownload(vo.info)).buffer;
    } catch (e) {
      console.warn(`[VAULT] unduh zapo gagal (${id}): ${e?.message || e}`);
      buf = await download?.({ [`${vo.type}Message`]: vo.node }, vo.type);
    }
    if (!buf?.length) return null;
    const meta = {
      id,
      chat: msg.key.remoteJid,
      sender: msg.key.participant || msg.key.remoteJid,
      pushName: msg.pushName ?? null,
      type: vo.type,
      mimetype: vo.node.mimetype ?? null,
      caption: vo.node.caption ?? "",
      seconds: vo.node.seconds ?? 0,
      ptt: Boolean(vo.node.ptt),
      gifPlayback: Boolean(vo.node.gifPlayback),
      fileName: vo.node.fileName ?? "",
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
const vaultGet = id => loadIndex()[id] ?? null;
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
  query,
  recordEdit,
  activity,
  getMessage,
  hydrate,
  viewOnceOf,
  grabVO,
  vaultList,
  vaultGet,
  vaultRead,
  vaultRemove,
  vaultClear,
  vaultStats,
  filePath as vaultFilePath
};
