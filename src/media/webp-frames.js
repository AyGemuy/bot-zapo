// Demux WebP animasi tanpa library gambar native: pecah chunk ANMF → decode tiap frame via ffmpeg → komposit ke kanvas
// (alpha-blend / dispose sesuai spesifikasi) → { width, height, frames: [{ rgba, duration }] }.
import * as ffmpeg from "./ffmpeg.js";

const u24 = (b, o) => b[o] | (b[o + 1] << 8) | (b[o + 2] << 16);

function* riffChunks(buf, start, end) {
  let o = start;
  while (o + 8 <= end) {
    const id = buf.toString("latin1", o, o + 4);
    const size = buf.readUInt32LE(o + 4);
    yield {
      id,
      size,
      data: buf.subarray(o + 8, o + 8 + size),
      raw: buf.subarray(o, o + 8 + size + (size & 1))
    };
    o += 8 + size + (size & 1);
  }
}

/** Bungkus potongan frame (ALPH/VP8/VP8L) menjadi berkas WebP statis berdiri sendiri. */
function standaloneWebp(parts, w, h, alpha) {
  const body = [];
  if (alpha) {
    const vp8x = Buffer.alloc(18);
    vp8x.write("VP8X", 0, "latin1");
    vp8x.writeUInt32LE(10, 4);
    vp8x[8] = 0x10; // flag alpha
    vp8x.writeUIntLE(w - 1, 12, 3);
    vp8x.writeUIntLE(h - 1, 15, 3);
    body.push(vp8x);
  }
  body.push(...parts);
  const payload = Buffer.concat([Buffer.from("WEBP", "latin1"), ...body]);
  const head = Buffer.alloc(8);
  head.write("RIFF", 0, "latin1");
  head.writeUInt32LE(payload.length, 4);
  return Buffer.concat([head, payload]);
}

/** Ukuran (w,h) WebP statis dari header (VP8X / VP8 / VP8L). */
function webpSize(buf) {
  for (const c of riffChunks(buf, 12, buf.length)) {
    if (c.id === "VP8X") return { width: u24(c.data, 4) + 1, height: u24(c.data, 7) + 1 };
    if (c.id === "VP8 ")
      return { width: c.data.readUInt16LE(6) & 0x3fff, height: c.data.readUInt16LE(8) & 0x3fff };
    if (c.id === "VP8L") {
      const v = c.data.readUInt32LE(1);
      return { width: (v & 0x3fff) + 1, height: ((v >> 14) & 0x3fff) + 1 };
    }
  }
  throw new Error("Header WebP tidak dikenali");
}

async function decodeRgba(webp, dims) {
  const { width, height } = dims || webpSize(webp);
  const rgba = await ffmpeg.ffmpegBuffer(webp, [
    "-frames:v",
    "1",
    "-f",
    "rawvideo",
    "-pix_fmt",
    "rgba"
  ]);
  if (rgba.length !== width * height * 4) throw new Error("Ukuran frame WebP tidak cocok");
  return { width, height, rgba };
}

async function decodeAnimatedWebp(buf) {
  if (buf.toString("latin1", 0, 4) !== "RIFF" || buf.toString("latin1", 8, 12) !== "WEBP")
    throw new Error("Bukan berkas WebP");
  let cw = 0;
  let ch = 0;
  const raw = [];
  for (const c of riffChunks(buf, 12, buf.length)) {
    if (c.id === "VP8X") {
      cw = u24(c.data, 4) + 1;
      ch = u24(c.data, 7) + 1;
    } else if (c.id === "ANMF") raw.push(c.data);
  }
  if (!raw.length) {
    const one = await decodeRgba(buf); // WebP statis → 1 frame
    return { width: one.width, height: one.height, frames: [{ rgba: one.rgba, duration: 100 }] };
  }
  const canvas = Buffer.alloc(cw * ch * 4);
  const frames = [];
  for (const d of raw) {
    const x = u24(d, 0) * 2;
    const y = u24(d, 3) * 2;
    const w = u24(d, 6) + 1;
    const h = u24(d, 9) + 1;
    const duration = u24(d, 12) || 100;
    const flags = d[15];
    const dispose = flags & 1;
    const noBlend = (flags >> 1) & 1;
    const parts = [];
    let alpha = false;
    for (const c of riffChunks(d, 16, d.length)) {
      parts.push(c.raw);
      if (c.id === "ALPH" || c.id === "VP8L") alpha = true;
    }
    const f = await decodeRgba(standaloneWebp(parts, w, h, alpha), { width: w, height: h });
    for (let r = 0; r < h && y + r < ch; r++)
      for (let c = 0; c < w && x + c < cw; c++) {
        const s = (r * f.width + c) * 4;
        const t = ((y + r) * cw + x + c) * 4;
        const a = f.rgba[s + 3];
        if (noBlend || a === 255) {
          f.rgba.copy(canvas, t, s, s + 4);
        } else if (a > 0) {
          const ba = canvas[t + 3];
          const oa = a + (ba * (255 - a)) / 255;
          for (let k = 0; k < 3; k++)
            canvas[t + k] = Math.round(
              (f.rgba[s + k] * a + (canvas[t + k] * ba * (255 - a)) / 255) / oa
            );
          canvas[t + 3] = Math.round(oa);
        }
      }
    frames.push({ rgba: Buffer.from(canvas), duration });
    if (dispose)
      for (let r = 0; r < h && y + r < ch; r++)
        canvas.fill(0, ((y + r) * cw + x) * 4, ((y + r) * cw + Math.min(x + w, cw)) * 4);
  }
  return { width: cw, height: ch, frames };
}

/** Frame RGBA → PNG (Buffer) lewat ffmpeg. */
function frameToPng(rgba, width, height) {
  return ffmpeg.ffmpegBuffer(Buffer.from(rgba), ["-frames:v", "1", "-f", "image2", "-c:v", "png"], {
    inputArgs: ["-f", "rawvideo", "-pix_fmt", "rgba", "-s", `${width}x${height}`]
  });
}

export { decodeAnimatedWebp, frameToPng };
