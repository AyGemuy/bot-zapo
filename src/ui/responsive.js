// Perapian tampilan supaya pesan tidak berantakan di layar HP. Dipakai lapisan kirim, jadi berlaku untuk semua plugin.

// karakter "kosong" yang sering dipakai di nama WhatsApp dan membuat celah lebar (ZWJ emoji \u200D sengaja dibiarkan)
const BLANK = /[\u00AD\u034F\u115F\u1160\u17B4\u17B5\u180E\u200B\u200C\u200E\u200F\u202A-\u202E\u2060-\u2064\u2800\u3164\uFEFF\uFFA0]/g;

/** "ㅤ  M A L I K ㅤ" → "MALIK" */
export function cleanName(name, fallback = "Kak") {
  let s = String(name ?? "").replace(BLANK, "").replace(/\s+/g, " ").trim();
  if (/^(?:\S ){2,}\S$/u.test(s)) s = s.replaceAll(" ", "");
  return s.slice(0, 40) || fallback;
}

/** judul berhuruf renggang yang panjang ("C O N G R A T U L A T I O N S") dirapatkan agar tidak patah baris */
export function tightenTitles(text, max = 9) {
  return String(text).replace(/\*([^*\n]{15,120})\*/g, (all, body) => {
    const t = body.trim();
    if (!/^\p{L}(?: {1,3}\p{L})+$/u.test(t)) return all;
    if ([...t.replaceAll(" ", "")].length <= max) return all;
    // spasi antar kata pada judul renggang ≥ 2; di dalam kata 1
    return `*${t.split(/ {2,}/).map(w => w.replaceAll(" ", "")).join(" ")}*`;
  });
}

const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
export const tagOf = jid => String(jid ?? "").split("@")[0].split(":")[0].replace(/\D/g, "");

/** sapaan & baris "Player : Nama" milik pengirim diganti mention @nomor */
export function mentionSender(text, { sender, name } = {}) {
  const tag = tagOf(sender);
  if (!tag || !name || name === "Kak" || name.length < 2) return text;
  const n = esc(name);
  return String(text)
    .replace(new RegExp(`(\\b(?:Hi|Hai|Halo|Hallo)[ ,]+)\\*?${n}\\*?(?![\\p{L}\\p{N}])`, "giu"), `$1@${tag}`)
    .replace(new RegExp(`((?:Player|Pemain|Penjawab|Pemenang)\\*?[ \\t]*:[ \\t]*)\\*?${n}\\*?(?![\\p{L}\\p{N}])`, "giu"), `$1@${tag}`);
}

function hasTag(value, tag, depth = 0) {
  if (typeof value === "string") return value.includes(tag);
  if (!value || typeof value !== "object" || depth > 6 || ArrayBuffer.isView(value)) return false;
  return Object.values(value).some(v => hasTag(v, tag, depth + 1));
}

/** pasang mentionedJid pada isi yang menyebut @pengirim; mengubah zopts (konten biasa) atau proto (kiriman mentah) */
export function autoMention(zcontent, zopts, sender) {
  const tag = tagOf(sender);
  if (!tag || !zcontent || !hasTag(zcontent, `@${tag}`)) return;
  const jid = `${tag}@${String(sender).split("@")[1] || "s.whatsapp.net"}`;
  const add = list => [...new Set([...(list ?? []), jid])];
  if (typeof zcontent === "string" || zcontent.type) {
    zopts.mentions = add(zopts.mentions);
    return;
  }
  let node = zcontent;
  for (const wrap of ["viewOnceMessage", "viewOnceMessageV2", "ephemeralMessage", "documentWithCaptionMessage"])
    if (node[wrap]?.message) node = node[wrap].message;
  const key = Object.keys(node).find(k => /Message$/.test(k) && k !== "messageContextInfo" && typeof node[k] === "object");
  if (!key) return;
  node[key].contextInfo = { ...node[key].contextInfo, mentionedJid: add(node[key].contextInfo?.mentionedJid) };
}

/** baris daftar perintah yang sudah ada di tombol pilihan (single_select) dibuang dari teks, berikut judulnya */
export function dropListedRows(body, buttons = []) {
  const ids = [];
  for (const b of buttons) {
    if (b?.name !== "single_select") continue;
    try {
      const p = typeof b.buttonParamsJson === "string" ? JSON.parse(b.buttonParamsJson) : b.params;
      for (const s of p?.sections ?? []) for (const r of s.rows ?? []) if (r.id) ids.push(String(r.id).trim().toLowerCase());
    } catch {}
  }
  if (ids.length < 3 || typeof body !== "string") return body;
  const ITEM = /^\s*(?:[┌│└├╭╰┊▸•◦›➤-]┈?\s*)+(?:[◦•›]\s*)?[*_`]*/u;
  const listed = line => {
    if (!ITEM.test(line)) return false;
    const rest = line.replace(ITEM, "").toLowerCase();
    return ids.some(id => rest.startsWith(id) && !/[\p{L}\p{N}]/u.test(rest[id.length] ?? ""));
  };
  const lines = body.split("\n");
  if (lines.filter(listed).length < 3) return body;
  const kept = lines.filter(l => !listed(l));
  // jangan sampai pesan tinggal judul: bila daftar itu adalah isinya, biarkan tertulis
  if (kept.filter(l => l.trim()).length < 3) return body;
  // judul yang tidak lagi punya isi
  const out = kept.filter((l, i) => {
    if (!/^\s*[–—]\s{1,3}\*[^*\n]+\*\s*$/.test(l)) return true;
    const next = kept.slice(i + 1).find(x => x.trim());
    return next !== undefined && !/^\s*(?:_|[–—]\s{1,3}\*)/.test(next);
  });
  return out.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}
