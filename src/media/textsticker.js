// ttp / attp: teks → stiker WebP (transparan) murni ffmpeg drawtext — tanpa API luar.
//   ttp  = satu frame, teks berwarna + garis tepi.   attp = animasi warna berganti (loop).
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { findFont } from "@/render/fallback.js";

import { injectExif } from "@/media/exif.js";
import { runFfmpeg } from "@/media/ffmpeg.js";

const SIZE = 512;
const RAINBOW = [
  "#ff3b30",
  "#ff9500",
  "#ffcc00",
  "#34c759",
  "#00c7be",
  "#0a84ff",
  "#af52de",
  "#ff2d90"
];
const NAMED = {
  merah: "#ff3b30",
  red: "#ff3b30",
  biru: "#0a84ff",
  blue: "#0a84ff",
  hijau: "#34c759",
  green: "#34c759",
  kuning: "#ffcc00",
  yellow: "#ffcc00",
  ungu: "#af52de",
  purple: "#af52de",
  pink: "#ff2d90",
  putih: "#ffffff",
  white: "#ffffff",
  hitam: "#000000",
  black: "#000000",
  oranye: "#ff9500",
  orange: "#ff9500"
};

/** Nama/hex warna → "#rrggbb" (null bila tak dikenali). */
function parseColor(v) {
  const s = String(v || "")
    .trim()
    .toLowerCase();
  if (NAMED[s]) return NAMED[s];
  const m = s.match(/^#?([0-9a-f]{6}|[0-9a-f]{3})$/);
  if (!m) return null;
  const h = m[1].length === 3 ? [...m[1]].map(c => c + c).join("") : m[1];
  return `#${h}`;
}
/** Bungkus teks ke baris dan pilih ukuran font terbesar yang muat di kotak persegi (lebar huruf tebal ≈ 0.6em). */
function fitText(text, box = 460) {
  const words = String(text || " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const wrap = size => {
    const maxCh = Math.max(1, Math.floor(box / (size * 0.6)));
    if (words.some(w => w.length > maxCh)) return null;
    const lines = [""];
    for (const w of words) {
      const cur = lines.at(-1);
      if (cur && cur.length + 1 + w.length > maxCh) lines.push(w);
      else lines[lines.length - 1] = cur ? `${cur} ${w}` : w;
    }
    return lines.length * size * 1.2 > box ? null : lines;
  };
  for (let s = 180; s >= 16; s -= 4) {
    const l = wrap(s);
    if (l) return { size: s, lines: l };
  }
  return { size: 16, lines: words.map(w => w.slice(0, 28)) };
}
async function draw(text, colors, { frames, fps }) {
  const { size, lines } = fitText(text);
  const font = await findFont([
    "DejaVu Sans:bold",
    "Liberation Sans:bold",
    "Arimo:bold",
    "sans:bold",
    "sans"
  ]);
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "ttp-"));
  try {
    const lh = Math.round(size * 1.2);
    const top = Math.round((SIZE - lines.length * lh) / 2);
    const filters = [];
    const per = frames / colors.length; // frame per warna
    for (let c = 0; c < colors.length; c++) {
      const a = (c * per) / fps,
        b = ((c + 1) * per) / fps;
      for (let i = 0; i < lines.length; i++) {
        const f = path.join(dir, `l${c}_${i}.txt`);
        await fs.writeFile(f, lines[i]);
        const en =
          colors.length > 1
            ? `:enable='between(t,${a.toFixed(3)},${(b - 0.0005).toFixed(3)})'`
            : "";
        filters.push(
          `drawtext=fontfile='${font}':textfile='${f}':fontsize=${size}:fontcolor=${colors[c]}:borderw=${Math.max(3, Math.round(size / 14))}:bordercolor=black:x=(w-text_w)/2:y=${top + i * lh}${en}`
        );
      }
    }
    const out = path.join(dir, "o.webp");
    await runFfmpeg([
      "-f",
      "lavfi",
      "-i",
      `color=c=black@0.0:s=${SIZE}x${SIZE}:r=${fps}:d=${(frames / fps).toFixed(3)},format=rgba`,
      "-vf",
      `${filters.join(",")},format=yuva420p`,
      "-frames:v",
      String(frames),
      "-c:v",
      "libwebp",
      "-lossless",
      "0",
      "-q:v",
      "75",
      "-compression_level",
      "4",
      ...(frames > 1 ? ["-loop", "0"] : []),
      out
    ]);
    return await fs.readFile(out);
  } finally {
    await fs.rm(dir, { recursive: true, force: true }).catch(() => {});
  }
}
/** Stiker teks statis. */
async function ttp(text, { color = "#ffffff", meta } = {}) {
  const webp = await draw(text, [parseColor(color) || "#ffffff"], { frames: 1, fps: 1 });
  return meta ? injectExif(webp, meta) : webp;
}
/** Stiker teks animasi: warna berganti. fps 10 → durasi frame bulat (100 ms) agar tak melenceng. */
async function attp(text, { colors = RAINBOW, fps = 10, meta } = {}) {
  const list = colors.map(parseColor).filter(Boolean);
  const cols = list.length ? list : RAINBOW;
  const webp = await draw(text, cols, { frames: cols.length * 2, fps });
  return meta ? injectExif(webp, meta) : webp;
}

export { parseColor, fitText, ttp, attp };
