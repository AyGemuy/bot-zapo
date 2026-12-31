// Kartu gambar (PNG) tanpa sharp: latar gradasi, sudut membulat, judul, isi monospace, dan footer.
// Dipakai sebagai cadangan layar HTML pada pesan rich, dan oleh fitur .kartu / .sc kartu.
// Semua fungsi aman: bila gagal, kembalikan null supaya pemanggil memakai teks biasa.

import { spawn } from "node:child_process";

import { Jimp, loadFont, measureText } from "jimp";
import { SANS_16_WHITE, SANS_32_WHITE } from "jimp/fonts";

/** Tema kartu: accent (garis/judul), bg1 → bg2 (gradasi latar), ink (teks isi). */
const THEMES = {
  emerald: { accent: "#b9954d", bg1: "#0a2e22", bg2: "#061812", ink: "#e8f4e5" },
  sky: { accent: "#7dd3fc", bg1: "#0b2a3a", bg2: "#04121a", ink: "#e6f6ff" },
  sunset: { accent: "#fb923c", bg1: "#3a1d10", bg2: "#170a05", ink: "#ffeede" },
  violet: { accent: "#c4b5fd", bg1: "#241a3d", bg2: "#0d0818", ink: "#f1ecff" },
  mono: { accent: "#d4d4d8", bg1: "#26262b", bg2: "#0c0c0f", ink: "#f4f4f5" },
  gold: { accent: "#fbbf24", bg1: "#33280a", bg2: "#120d02", ink: "#fff7e0" }
};

function themeOf(name = "emerald") {
  const t = THEMES[String(name || "").toLowerCase()] || THEMES.emerald;
  return { ...t };
}

function hex(value, fallback) {
  const s = String(value ?? "").trim();
  const m = s.match(/^#?([0-9a-f]{6})$/i);
  const v = m ? m[1] : String(fallback || "ffffff").replace("#", "");
  return [
    parseInt(v.slice(0, 2), 16),
    parseInt(v.slice(2, 4), 16),
    parseInt(v.slice(4, 6), 16)
  ];
}

/** Bungkus teks agar muat dalam maxWidth (pakai measureText font jimp). */
function wrap(text, font, maxWidth) {
  const out = [];
  for (const raw of String(text ?? "").split("\n")) {
    if (!raw.trim()) {
      out.push("");
      continue;
    }
    let line = "";
    for (const word of raw.split(/\s+/)) {
      const next = line ? `${line} ${word}` : word;
      if (measureText(font, next) <= maxWidth || !line) line = next;
      else {
        out.push(line);
        line = word;
      }
    }
    if (line) out.push(line);
  }
  return out;
}

let fontCache = null;
async function fonts() {
  if (fontCache) return fontCache;
  const [title, body] = await Promise.all([loadFont(SANS_32_WHITE), loadFont(SANS_16_WHITE)]);
  fontCache = { title, body };
  return fontCache;
}

/** Tulis teks berwarna: render di lapisan transparan lalu komposit (font jimp hanya putih/hitam). */
function textLayer(Jimp, width, height) {
  return new Jimp({ width, height, color: 0x00000000 });
}

function tint(layer, [r, g, b]) {
  layer.scan((_x, _y, idx) => {
    const d = layer.bitmap.data;
    if (!d[idx + 3]) return;
    d[idx] = r;
    d[idx + 1] = g;
    d[idx + 2] = b;
  });
  return layer;
}

/**
 * Render kartu jadi PNG.
 * { title, lines|text, footer, theme|accent/bg1/bg2/ink, width, pad }
 */
async function renderCard(spec = {}) {
  try {
    const { title: titleFont, body: bodyFont } = await fonts();
    const width = Math.max(360, Math.min(1400, Number(spec.width) || 900));
    const pad = Number(spec.pad) || 30;
    const theme = themeOf(spec.theme);
    const accent = hex(spec.accent, theme.accent);
    const bg1 = hex(spec.bg1, theme.bg1);
    const bg2 = hex(spec.bg2, theme.bg2);
    const ink = hex(spec.ink, theme.ink);
    const maxTextWidth = width - pad * 2 - 8;

    const bodyLines = spec.lines?.length
      ? spec.lines.flatMap(l => wrap(l, bodyFont, maxTextWidth))
      : wrap(spec.text ?? "", bodyFont, maxTextWidth);
    const titleLines = spec.title ? wrap(spec.title, titleFont, maxTextWidth) : [];
    const footerLines = spec.footer ? wrap(spec.footer, bodyFont, maxTextWidth) : [];

    const lineH = 24;
    const titleH = titleLines.length ? titleLines.length * 40 + 14 : 0;
    const footerH = footerLines.length ? footerLines.length * 22 + 14 : 0;
    const bodyH = Math.max(1, bodyLines.length) * lineH;
    const height = Math.min(4000, pad * 2 + titleH + bodyH + footerH + (titleLines.length ? 12 : 0));

    const img = new Jimp({ width, height, color: 0x000000ff });
    const d = img.bitmap.data;
    // latar gradasi vertikal + sorot lembut di tengah atas
    for (let y = 0; y < height; y++) {
      const t = y / Math.max(1, height - 1);
      const r = bg1[0] + (bg2[0] - bg1[0]) * t;
      const g = bg1[1] + (bg2[1] - bg1[1]) * t;
      const b = bg1[2] + (bg2[2] - bg1[2]) * t;
      for (let x = 0; x < width; x++) {
        const k = (y * width + x) * 4;
        const dx = (x - width / 2) / width;
        const dy = (y - height * 0.08) / height;
        const glow = Math.max(0, 1 - (dx * dx + dy * dy) * 5) * 16;
        d[k] = Math.min(255, r + glow);
        d[k + 1] = Math.min(255, g + glow);
        d[k + 2] = Math.min(255, b + glow);
        d[k + 3] = 255;
      }
    }
    // garis tepi accent (bingkai dalam) dengan sudut membulat sederhana
    const radius = 26;
    const inner = 6;
    for (let y = inner; y < height - inner; y++) {
      for (let x = inner; x < width - inner; x++) {
        const cx = x < inner + radius ? inner + radius : x > width - inner - radius ? width - inner - radius : x;
        const cy = y < inner + radius ? inner + radius : y > height - inner - radius ? height - inner - radius : y;
        const dist = Math.hypot(x - cx, y - cy);
        if (dist > radius) continue;
        const edge = Math.abs(dist - radius) < 2.2;
        if (!edge) continue;
        const k = (y * width + x) * 4;
        d[k] = accent[0];
        d[k + 1] = accent[1];
        d[k + 2] = accent[2];
        d[k + 3] = 255;
      }
    }

    let y = pad;
    if (titleLines.length) {
      for (const line of titleLines) {
        const layer = textLayer(Jimp, width, 44);
        layer.print({ font: titleFont, x: 0, y: 0, text: line });
        const tw = measureText(titleFont, line);
        img.composite(tint(layer, accent), Math.round((width - tw) / 2), y);
        y += 40;
      }
      // garis pemisah bergradasi accent
      const ry = y + 6;
      for (let x = pad; x < width - pad; x++) {
        const fade = Math.min(1, Math.min(x - pad, width - pad - x) / (width * 0.22));
        const k = (ry * width + x) * 4;
        d[k] = Math.round(bg1[0] * (1 - fade) + accent[0] * fade);
        d[k + 1] = Math.round(bg1[1] * (1 - fade) + accent[1] * fade);
        d[k + 2] = Math.round(bg1[2] * (1 - fade) + accent[2] * fade);
        d[k + 3] = 255;
      }
      y = ry + 18;
    }
    for (const line of bodyLines) {
      if (line) {
        const layer = textLayer(Jimp, width, 26);
        layer.print({ font: bodyFont, x: 0, y: 0, text: line });
        img.composite(tint(layer, ink), pad + 4, y);
      }
      y += lineH;
    }
    if (footerLines.length) {
      y += 8;
      for (const line of footerLines) {
        const layer = textLayer(Jimp, width, 24);
        layer.print({ font: bodyFont, x: 0, y: 0, text: line });
        const tw = measureText(bodyFont, line);
        img.composite(tint(layer, accent), Math.round((width - tw) / 2), y);
        y += 22;
      }
    }
    return await img.getBuffer("image/png");
  } catch (e) {
    console.warn("[kartu] render gagal:", e?.message || e);
    return null;
  }
}

/** PNG → JPEG kecil lewat ffmpeg bila tersedia (opsional, hemat kuota). Gagal = kembalikan PNG apa adanya. */
function shrink(png, quality = 4) {
  return new Promise(resolve => {
    if (!png?.length) return resolve(png);
    let done = false;
    const finish = buf => {
      if (done) return;
      done = true;
      resolve(buf?.length ? buf : png);
    };
    try {
      const ff = spawn("ffmpeg", ["-hide_banner", "-loglevel", "error", "-i", "pipe:0", "-q:v", String(quality), "-f", "mjpeg", "pipe:1"], {
        stdio: ["pipe", "pipe", "ignore"]
      });
      const chunks = [];
      ff.stdout.on("data", c => chunks.push(c));
      ff.on("error", () => finish(null));
      ff.on("close", () => finish(Buffer.concat(chunks)));
      ff.stdin.on("error", () => finish(null));
      ff.stdin.end(png);
      setTimeout(() => {
        try {
          ff.kill("SIGKILL");
        } catch {}
        finish(null);
      }, 8000);
    } catch {
      finish(null);
    }
  });
}

/** Spesifikasi rich (judul/teks/tabel/kode) → baris kartu yang rapi. */
function linesFromSpec(spec = {}) {
  const out = [];
  for (const t of [spec.text].flat().filter(Boolean)) out.push(String(t));
  for (const tb of [spec.tables ?? spec.table].flat().filter(Boolean)) {
    const rows = (tb ?? []).map(r => (Array.isArray(r) ? r.map(c => String(c ?? "")) : [String(r ?? "")]));
    if (!rows.length) continue;
    const w = Math.max(...rows.map(r => (r[0] ?? "").length));
    for (const r of rows) out.push(`${(r[0] ?? "").padEnd(w)}  ${r.slice(1).join(" · ")}`.trimEnd());
    out.push("");
  }
  for (const c of [spec.codes ?? spec.code].flat().filter(Boolean)) {
    const code = typeof c === "string" ? c : (c.content ?? c.code ?? "");
    if (code) out.push(String(code));
  }
  return out.filter((l, i, arr) => !(l === "" && arr[i - 1] === ""));
}

export { THEMES, themeOf, renderCard, shrink, linesFromSpec };
export default renderCard;
