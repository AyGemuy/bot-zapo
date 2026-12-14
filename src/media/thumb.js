import { lazyRequire } from "@/helper/utils/util.js";

// Thumbnail/resize gambar (Jimp v1): cover/contain/stretch → JPEG atau PNG. Gagal → buffer asli dikembalikan.
const jimp = lazyRequire("jimp");

/** Ubah ukuran gambar ke tepat `w`×`h` (cover = potong tengah, contain = muat utuh, stretch = tarik). */
async function thumb(
  buffer,
  w = 150,
  h = w,
  { fit = "cover", mime = "image/jpeg", quality = 80 } = {}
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

export { thumb };
