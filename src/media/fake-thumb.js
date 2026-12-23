// Thumbnail & mimetype untuk fake quote dokumen/gambar (agar kutipan punya preview gambar + ekstensi yang pas).
// Pembuatan JPEG bersifat async (jimp) tetapi pembangun kutipan sinkron → thumbnail dibuat saat start (warm) lalu
// diambil dari cache; sebelum siap dipakai JPEG abu-abu kecil sebagai cadangan.

import { Jimp } from "jimp";
import { app } from "@/core/state.js";

import { TtlMap } from "@/helper/ttlmap.js";
const EXT_INFO = {
  pdf: { mime: "application/pdf", color: [229, 57, 53], pages: true },
  docx: {
    mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    color: [43, 87, 154],
    pages: true
  },
  xlsx: {
    mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    color: [33, 115, 70]
  },
  pptx: {
    mime: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    color: [210, 71, 38],
    pages: true
  },
  zip: { mime: "application/zip", color: [245, 166, 35] },
  apk: { mime: "application/vnd.android.package-archive", color: [61, 220, 132] },
  txt: { mime: "text/plain", color: [117, 117, 117] },
  mp3: { mime: "audio/mpeg", color: [142, 36, 170] },
  mp4: { mime: "video/mp4", color: [30, 136, 229] },
  png: { mime: "image/png", color: [38, 166, 154] },
  jpg: { mime: "image/jpeg", color: [255, 112, 67] },
  webp: { mime: "image/webp", color: [171, 71, 188] },
  gif: { mime: "image/gif", color: [236, 64, 122] },
  rar: { mime: "application/vnd.rar", color: [141, 110, 99] },
  "7z": { mime: "application/x-7z-compressed", color: [96, 125, 139] },
  csv: { mime: "text/csv", color: [67, 160, 71] },
  json: { mime: "application/json", color: [255, 193, 7] }
};

const EXTS = Object.keys(EXT_INFO);

// JPEG 1x1 abu-abu (cadangan sebelum thumbnail siap)
const FALLBACK = Buffer.from(
  "/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=",
  "base64"
);

const cache = new TtlMap({ max: 300 }); // "ext:pdf" | "url:https://…" → Buffer

function cleanExt(e) {
  const x = String(e || "")
    .toLowerCase()
    .replace(/^\./, "");
  return EXT_INFO[x] ? x : "pdf";
}

function mimeForExt(e) {
  return (
    EXT_INFO[
      String(e || "")
        .toLowerCase()
        .replace(/^\./, "")
    ]?.mime || "application/octet-stream"
  );
}

function extOfName(name) {
  return (String(name || "").match(/\.([a-z0-9]{2,5})$/i)?.[1] ?? "").toLowerCase();
}

async function jimp() {
  return Jimp;
}

async function gradient(ext) {
  const [r, g, b] = EXT_INFO[ext].color;
  const Jimp = await jimp();
  const S = 360;
  const img = new Jimp({ width: S, height: S, color: 0xffffffff });
  const d = img.bitmap.data;
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const k = (y * S + x) * 4,
        t = (x + y) / (2 * S); // diagonal terang → gelap
      const f = 1.15 - 0.55 * t;
      d[k] = Math.min(255, r * f);
      d[k + 1] = Math.min(255, g * f);
      d[k + 2] = Math.min(255, b * f);
      // "lembar kertas" putih di tengah supaya terbaca sebagai dokumen
      const px = x > S * 0.28 && x < S * 0.72 && y > S * 0.18 && y < S * 0.82;
      if (px) d[k] = d[k + 1] = d[k + 2] = 245;
    }
  return img.getBuffer("image/jpeg", { quality: 88 });
}

async function fromUrl(url, size = 360) {
  const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const Jimp = await jimp();
  const img = await Jimp.read(Buffer.from(await res.arrayBuffer()));
  img.cover({ w: size, h: size });
  return img.getBuffer("image/jpeg", { quality: 88 });
}

/** Siapkan thumbnail bawaan semua ekstensi (+ gambar thumb bot). Aman dipanggil berulang; tidak pernah melempar. */
async function warmThumbs() {
  for (const ext of EXTS) {
    if (cache.has(`ext:${ext}`)) continue;
    try {
      cache.set(`ext:${ext}`, await gradient(ext));
    } catch {}
  }
  await warmThumbUrl(app.config?.media?.thumb);
  await warmThumbUrl(app.config?.media?.banner1);
}

async function warmThumbUrl(url) {
  if (!url || !/^https?:\/\//i.test(url) || cache.has(`url:${url}`)) return;
  try {
    cache.set(`url:${url}`, await fromUrl(url));
  } catch {}
}

/** Sinkron: thumbnail untuk ekstensi, atau gambar dari URL bila sudah siap (cache), jika tidak cadangan. */
function thumbFor(ext, url) {
  return (url && cache.get(`url:${url}`)) || cache.get(`ext:${cleanExt(ext)}`) || FALLBACK;
}

/** Gambar pratinjau bot (config.media.thumb) bila sudah siap; kalau belum, warna ekstensi. */
function botThumb(ext) {
  const m = app.config?.media ?? {};
  const url = [m.thumb, m.banner1].find(u => u && cache.has(`url:${u}`));
  return thumbFor(ext, url);
}

function isReady() {
  return cache.size >= EXTS.length;
}

export {
  EXT_INFO,
  EXTS,
  cleanExt,
  mimeForExt,
  extOfName,
  warmThumbs,
  warmThumbUrl,
  thumbFor,
  botThumb,
  isReady
};
