// View Once penuh berbasis zapo-js: deteksi di LAPISAN MANA PUN (viewOnceMessage, V2, V2Extension, V3, di dalam
// ephemeral/documentWithCaption/…, atau flag `viewOnce` pada node media), unduh lewat `downloadMediaMessage` zapo,
// dan buat View Once (set flag `viewOnce` pada node media, sama seperti wrapAsViewOnce milik zapo).
// Modul ini murni (tanpa state bot) supaya aman dipakai serialize, vault, dan plugin.
import { downloadMediaMessage } from "zapo-js";

import { mediaEntries, mediaName, wrapperKey } from "@/helper/utils/wa.js";

const MAX_DEPTH = 24; // hanya pengaman dari objek melingkar; praktis tanpa batas
const VO_KEY = /^viewOnceMessage/i;
const MAKE_FIELDS = ["imageMessage", "videoMessage", "ptvMessage", "audioMessage"]; // yang didukung zapo (supportsViewOnce)

const isObj = v => v && typeof v === "object" && !Array.isArray(v) && !Buffer.isBuffer(v);

// id View Once yang isinya tidak dikirim server ke perangkat ini
const withheld = new Set();
function markWithheld(id) {
  if (!id) return;
  withheld.add(id);
  if (withheld.size > 500) withheld.delete(withheld.values().next().value);
}
const isWithheld = id => withheld.has(id);

/** Buka semua pembungkus sambil mencatat apakah ada pembungkus View Once. */
function walk(message) {
  let cur = message;
  if (isObj(message?.message) && message.key) cur = message.message; // objek WAMessage utuh
  const wrappers = [];
  for (let i = 0; i < MAX_DEPTH && isObj(cur); i++) {
    const k = wrapperKey(cur);
    if (!k) break;
    wrappers.push(k);
    cur = cur[k].message;
  }
  return { content: cur, wrappers, wrapped: wrappers.some(k => VO_KEY.test(k)) };
}

const downloadable = n => Boolean(n?.mediaKey && (n.directPath || n.url));

/**
 * Periksa sebuah pesan (proto `message` atau WAMessage). Mengembalikan null bila tidak ada media; selain itu
 * { isViewOnce, wrapped, wrappers, key, type, node, content, downloadable }.
 */
function inspect(message) {
  if (!isObj(message)) return null;
  const { content, wrappers, wrapped } = walk(message);
  const [key, node] = mediaEntries(content)[0] ?? [];
  if (!key) return null;
  return {
    isViewOnce: wrapped || node.viewOnce === true,
    wrapped,
    wrappers,
    key,
    type: mediaName(key),
    node,
    content,
    downloadable: downloadable(node)
  };
}

/** Pesan ini View Once? (termasuk yang tidak membawa media, mis. pembungkus V2Extension saja) */
function isViewOnce(message) {
  if (!isObj(message)) return false;
  const { content, wrapped } = walk(message);
  if (wrapped) return true;
  return mediaEntries(content).some(([, n]) => n.viewOnce === true);
}

async function toBuffer(stream) {
  const chunks = [];
  for await (const c of stream) chunks.push(Buffer.from(c));
  return Buffer.concat(chunks);
}

/** Unduh media dari hasil inspect() lewat zapo (dekripsi + verifikasi MAC). */
async function download(info) {
  if (!info?.node) throw new Error("tidak ada media");
  if (!info.downloadable) throw new Error("no downloadable media (mediaKey/directPath hilang)");
  const buffer = await toBuffer(await downloadMediaMessage({ [info.key]: info.node }));
  if (!buffer.length) throw new Error("hasil unduhan kosong");
  const n = info.node;
  return {
    type: info.type,
    buffer,
    mimetype: n.mimetype || "",
    caption: n.caption || "",
    ptt: Boolean(n.ptt),
    seconds: Number(n.seconds) || 0,
    gifPlayback: Boolean(n.gifPlayback),
    fileName: n.fileName || ""
  };
}

/**
 * Baca View Once dari beberapa kandidat sumber (urut prioritas). Pilih kandidat yang BISA diunduh; bila tak ada,
 * kembalikan { error } berisi alasan. Sumber yang sudah tersimpan (vault) diberikan lewat `saved` ({meta, buffer}).
 */
async function read(candidates = [], { saved = null } = {}) {
  if (saved?.buffer) {
    const m = saved.meta ?? {};
    return {
      type: m.type,
      buffer: saved.buffer,
      mimetype: m.mimetype || "",
      caption: m.caption || "",
      ptt: Boolean(m.ptt),
      seconds: Number(m.seconds) || 0,
      gifPlayback: Boolean(m.gifPlayback),
      fileName: m.fileName || "",
      fromVault: true
    };
  }
  let found = null;
  for (const c of candidates) {
    const info = inspect(c);
    if (!info) continue;
    if (!found || (info.downloadable && !found.downloadable)) found = info;
    if (found.downloadable) break;
  }
  if (!found) return { error: "not-media" };
  if (!found.downloadable) return { error: "expired", info: found };
  return { ...(await download(found)), fromVault: false };
}

/** Hasil read() → objek konten untuk sock.sendMessage (media biasa, bukan View Once). */
function toContent(r) {
  const type = r.type === "ptv" ? "video" : r.type;
  const c = { [type]: r.buffer, caption: r.caption || "" };
  if (r.mimetype) c.mimetype = r.mimetype;
  if (type === "audio") c.ptt = Boolean(r.ptt);
  if (type === "video" && r.gifPlayback) c.gifPlayback = true;
  if (r.seconds) c.seconds = r.seconds;
  return c;
}

/** Bungkus pesan proto menjadi View Once (set `viewOnce` pada node media, seperti wrapAsViewOnce zapo). */
function wrap(message) {
  if (!isObj(message)) return { ok: false, message };
  const { content, wrapped } = walk(message);
  if (wrapped) return { ok: true, message: content };
  const field = MAKE_FIELDS.find(f => content?.[f]);
  if (!field) return { ok: false, message: content };
  return { ok: true, message: { ...content, [field]: { ...content[field], viewOnce: true } } };
}

const supportsViewOnce = message => Boolean(wrap(message).ok);

export { markWithheld, isWithheld, inspect, isViewOnce, read, download, toContent, wrap, supportsViewOnce, walk };
