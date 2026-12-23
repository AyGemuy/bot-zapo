import { lazyRequire } from "@/helper/utils/util.js";

// Thumbnail/resize gambar (Jimp v1): cover/contain/stretch → JPEG atau PNG. Gagal → buffer asli dikembalikan.
const jimp = lazyRequire("jimp");

/** Ubah ukuran gambar ke tepat `w`×`h` (cover = potong tengah, contain = muat utuh, stretch = tarik). */
async function thumb(
  buffer,
  w = 150,
  h = w,
  { fit = "cover", mime = "image/jpeg", quality = 90 } = {}
) {
  if (!Buffer.isBuffer(buffer) || !buffer.length) return buffer;
  try {
    const img = await jimp.Jimp.read(buffer);
    if (fit === "contain") img.contain({ w, h });
    else if (fit === "stretch") img.resize({ w, h });
    else img.cover({ w, h });
    const out = await img.getBuffer(mime, mime === "image/jpeg" ? { quality } : undefined);
    return Buffer.from(out);
  } catch {
    return buffer;
  }
}

/** Thumbnail bujur-sangkar `size` px yang dijamin ≤ `maxKB` (turunkan kualitas lalu ukuran). Thumbnail lokasi kebesaran = tidak tampil. */
async function fitThumb(buffer, size = 240, maxKB = 16) {
  if (!Buffer.isBuffer(buffer) || !buffer.length) return buffer;
  try {
    const img = await jimp.Jimp.read(buffer);
    let s = size;
    for (let round = 0; round < 6; round++) {
      const c = img.clone();
      c.cover({ w: s, h: s });
      for (const q of [82, 70, 58, 46]) {
        const out = Buffer.from(await c.getBuffer("image/jpeg", { quality: q }));
        if (out.length <= maxKB * 1024) return out;
      }
      s = Math.max(64, Math.round(s * 0.8));
    }
  } catch {}
  return buffer;
}

export { thumb, fitThumb };
