// brat / bratvid: teks → stiker WebP murni ffmpeg drawtext (tanpa API luar).
//   Latar putih, teks hitam, kotak persegi, teks rata kiri-kanan (justify) dan ukuran huruf otomatis.
//   bratvid = animasi per kata (atau per huruf / fade / slide). Warna, font, latar dan animasi bisa diatur.
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

import { injectExif } from "@/media/exif.js";
import { runFfmpeg } from "@/media/ffmpeg.js";
import { parseColor } from "@/media/textsticker.js";

import { autobind } from "@/helper/autobind.js";
const run = promisify(execFile);
const SIZE = 512;
const MARGIN = 28;
const LH = 1.12; // tinggi baris (× ukuran huruf)
const MAX_UNITS = 160; // batas filter drawtext per stiker
const FONTS = {
  arial: "Liberation Sans:bold",
  sans: "Liberation Sans:bold",
  narrow: "Liberation Sans Narrow:bold",
  sempit: "Liberation Sans Narrow:bold",
  inter: "Inter:bold",
  dejavu: "DejaVu Sans:bold",
  serif: "DejaVu Serif:bold",
  mono: "DejaVu Sans Mono:bold",
  comic: "Comic Relief:bold",
  anton: "Anton",
  impact: "Anton",
  archivo: "Archivo Black",
  fira: "Fira Sans:bold",
  tebal: "Archivo Black",
  normal: "Liberation Sans"
};
const ANIMS = ["kata", "huruf", "fade", "slide"];
const ANIM_ALIAS = { word: "kata", char: "huruf", letter: "huruf", typing: "huruf", geser: "slide" };

class BratService {
  constructor() {
    autobind(this, ["parseOptions", "resolveFont", "metrics", "layout", "render", "brat", "bratvid"]);
    this.fontCache = new Map();
  }

  /** Normalisasi opsi (warna/latar/font/animasi) dengan galat yang jelas bagi pengguna. */
  parseOptions(o = {}) {
    const out = {};
    out.color = o.color ? parseColor(o.color) : "#000000";
    if (!out.color) throw new Error("Warna teks tidak dikenal (nama atau hex, mis. merah / #ff0000).");
    const bg = String(o.bg ?? "").toLowerCase();
    if (!bg) out.bg = "#ffffff";
    else if (["transparan", "transparent", "none", "tanpa"].includes(bg)) out.bg = null;
    else {
      out.bg = parseColor(bg);
      if (!out.bg) throw new Error("Warna latar tidak dikenal (nama atau hex, atau: transparan).");
    }
    let anim = String(o.anim || "kata").toLowerCase();
    anim = ANIM_ALIAS[anim] || anim;
    if (!ANIMS.includes(anim)) throw new Error(`Animasi tidak dikenal. Pilihan: ${ANIMS.join(", ")}.`);
    out.anim = anim;
    out.font = o.font || "arial";
    const sp = Number(o.speed);
    out.speed = Number.isFinite(sp) && sp > 0 ? Math.min(3, Math.max(0.03, sp)) : null;
    const bl = Number(o.blur);
    out.blur = Number.isFinite(bl) ? Math.min(6, Math.max(0, bl)) : 0;
    out.lastLine = ["kiri", "left"].includes(String(o.last || "").toLowerCase()) ? "left" : "justify";
    out.fps = Math.min(30, Math.max(8, Number(o.fps) || 15));
    out.upper = Boolean(o.upper);
    out.keepCase = Boolean(o.keepCase);
    return out;
  }

  /** Nama font (alias / keluarga terpasang) → berkas lewat fc-match. */
  async resolveFont(name = "arial") {
    const key = String(name).toLowerCase().trim();
    if (this.fontCache.has(key)) return this.fontCache.get(key);
    const queries = FONTS[key] ? [FONTS[key], `${FONTS[key].split(":")[0]}`] : [`${name}:bold`, String(name)];
    let file = null;
    for (const q of [...queries, "Liberation Sans:bold", "DejaVu Sans:bold"]) {
      try {
        const { stdout } = await run("fc-match", ["-f", "%{file}|%{family}", q], { timeout: 5e3 });
        const [f, fam = ""] = stdout.split("|");
        if (!f || !(await fs.stat(f).catch(() => null))) continue;
        const custom = !FONTS[key] && q === queries[0];
        // font yang diminta pengguna harus benar-benar ada (fc-match selalu menjawab dengan pengganti)
        if (custom && !fam.toLowerCase().split(",").some(x => x.trim() === key)) continue;
        file = f;
        break;
      } catch {}
    }
    if (!file) throw new Error("Font tidak ditemukan.");
    if (!FONTS[key] && !file.toLowerCase().includes(key.replace(/\s+/g, "").slice(0, 4)) && key !== "arial") {
      // cek ulang agar nama sembarang tidak diam-diam jatuh ke font bawaan
      const { stdout } = await run("fc-list", [":family=" + name, "file"], { timeout: 5e3 }).catch(() => ({ stdout: "" }));
      if (!stdout.trim()) throw new Error(`Font "${name}" tidak terpasang. Pilihan: ${Object.keys(FONTS).join(", ")}.`);
    }
    this.fontCache.set(key, file);
    return file;
  }

  /** Pengukur lebar huruf dari tabel cmap + hmtx berkas TTF/OTF (tanpa pustaka tambahan). */
  async metrics(file) {
    const buf = await fs.readFile(file);
    const fallback = { em: 1, adv: () => 0.58 };
    try {
      if (buf.toString("ascii", 0, 4) === "ttcf") return fallback;
      const n = buf.readUInt16BE(4);
      const tb = {};
      for (let i = 0; i < n; i++) {
        const o = 12 + i * 16;
        tb[buf.toString("ascii", o, o + 4)] = buf.readUInt32BE(o + 8);
      }
      const em = buf.readUInt16BE(tb.head + 18);
      const nh = buf.readUInt16BE(tb.hhea + 34);
      const hm = tb.hmtx;
      const cm = tb.cmap;
      const nt = buf.readUInt16BE(cm + 2);
      let sub = null;
      for (let i = 0; i < nt; i++) {
        const pid = buf.readUInt16BE(cm + 4 + i * 8);
        const eid = buf.readUInt16BE(cm + 6 + i * 8);
        const off = cm + buf.readUInt32BE(cm + 8 + i * 8);
        const fmt = buf.readUInt16BE(off);
        if ((fmt === 12 && pid === 3 && eid === 10) || (fmt === 4 && pid === 3 && eid === 1) || (fmt === 4 && pid === 0)) {
          if (!sub || fmt === 12) sub = { off, fmt };
        }
      }
      if (!sub) return fallback;
      const glyphOf = cp => {
        const o = sub.off;
        if (sub.fmt === 12) {
          const g = buf.readUInt32BE(o + 12);
          for (let i = 0; i < g; i++) {
            const b = o + 16 + i * 12;
            const s = buf.readUInt32BE(b);
            const e = buf.readUInt32BE(b + 4);
            if (cp >= s && cp <= e) return buf.readUInt32BE(b + 8) + (cp - s);
          }
          return 0;
        }
        const segX2 = buf.readUInt16BE(o + 6);
        const ends = o + 14;
        const starts = ends + segX2 + 2;
        const deltas = starts + segX2;
        const ranges = deltas + segX2;
        for (let i = 0; i < segX2; i += 2) {
          const e = buf.readUInt16BE(ends + i);
          if (cp > e) continue;
          const s = buf.readUInt16BE(starts + i);
          if (cp < s) return 0;
          const d = buf.readInt16BE(deltas + i);
          const ro = buf.readUInt16BE(ranges + i);
          if (ro === 0) return (cp + d) & 0xffff;
          const ga = ranges + i + ro + (cp - s) * 2;
          const g = buf.readUInt16BE(ga);
          return g ? (g + d) & 0xffff : 0;
        }
        return 0;
      };
      const cache = new Map();
      const adv = ch => {
        const cp = ch.codePointAt(0);
        if (cache.has(cp)) return cache.get(cp);
        const g = glyphOf(cp);
        const idx = Math.min(g, nh - 1);
        const w = buf.readUInt16BE(hm + idx * 4) / em;
        cache.set(cp, w);
        return w;
      };
      return { em, adv };
    } catch {
      return fallback;
    }
  }

  /**
   * Tata letak: ukuran huruf terbesar yang muat di kotak, baris dibungkus rakus lalu direntangkan
   * (justify) agar rapat kiri dan kanan. Mengembalikan baris berisi kata beserta koordinat x/y.
   */
  layout(text, m, { lastLine = "justify" } = {}) {
    const words = String(text).trim().split(/\s+/).filter(Boolean);
    if (!words.length) throw new Error("Teks kosong.");
    const W = SIZE - MARGIN * 2;
    const wid = (w, s) => [...w].reduce((a, c) => a + m.adv(c), 0) * s;
    const attempt = s => {
      const space = m.adv(" ") * s;
      const lines = [[]];
      let cur = 0;
      for (const w of words) {
        const ww = wid(w, s);
        if (ww > W) return null;
        const need = lines.at(-1).length ? space + ww : ww;
        if (lines.at(-1).length && cur + need > W) {
          lines.push([w]);
          cur = ww;
        } else {
          lines.at(-1).push(w);
          cur += need;
        }
      }
      return lines.length * s * LH > SIZE - MARGIN * 2 ? null : lines;
    };
    let size = 220;
    let lines = null;
    for (; size >= 10; size -= 1) {
      lines = attempt(size);
      if (lines) break;
    }
    if (!lines) {
      size = 10;
      lines = words.map(w => [w]);
    }
    const space = m.adv(" ") * size;
    const out = [];
    lines.forEach((ws, li) => {
      const widths = ws.map(w => wid(w, size));
      const total = widths.reduce((a, b) => a + b, 0);
      const last = li === lines.length - 1;
      const justify = ws.length > 1 && (!last || lastLine === "justify");
      const gap = justify ? (W - total) / (ws.length - 1) : space;
      let x = MARGIN;
      out.push(
        ws.map((w, i) => {
          const item = { word: w, x, y: MARGIN + li * size * LH, w: widths[i] };
          x += widths[i] + gap;
          return item;
        })
      );
    });
    return { size: Math.round(size), lines: out };
  }

  /** Render stiker (frames=1 → statis). Keluaran WebP. */
  async render(text, opt, { animated }) {
    const font = await this.resolveFont(opt.font);
    const m = await this.metrics(font);
    let t = String(text).replace(/\s+/g, " ").trim();
    if (!opt.keepCase) t = t.toLowerCase();
    if (opt.upper) t = t.toUpperCase();
    const { size, lines } = this.layout(t, m, { lastLine: opt.lastLine });
    const words = lines.flat();
    // satuan animasi: kata, atau huruf bila anim=huruf
    const units = [];
    for (const wd of words) {
      if (animated && opt.anim === "huruf") {
        let x = wd.x;
        const scale = wd.w / ([...wd.word].reduce((a, c) => a + m.adv(c), 0) * size || 1);
        for (const ch of wd.word) {
          units.push({ text: ch, x, y: wd.y });
          x += m.adv(ch) * size * scale;
        }
      } else units.push({ text: wd.word, x: wd.x, y: wd.y });
    }
    if (units.length > MAX_UNITS) throw new Error(`Teks terlalu panjang untuk animasi (maks ${MAX_UNITS} ${opt.anim === "huruf" ? "huruf" : "kata"}).`);
    const step = opt.speed ?? (opt.anim === "huruf" ? 0.06 : 0.45);
    const hold = 1.5;
    const total = animated ? units.length * step + hold : 1 / opt.fps;
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), "brat-"));
    try {
      const parts = [];
      for (let i = 0; i < units.length; i++) {
        const u = units[i];
        const f = path.join(dir, `u${i}.txt`);
        await fs.writeFile(f, u.text);
        const t0 = (i * step).toFixed(3);
        const x = u.x.toFixed(1);
        const y = `${(u.y + size * 0.88).toFixed(1)}-max_glyph_a`; // garis dasar tetap walau huruf berbeda tinggi
        let extra = "";
        let yy = y;
        if (animated) {
          if (opt.anim === "fade") extra = `:alpha='min(1,max(0,(t-${t0})/0.25))'`;
          if (opt.anim === "slide") yy = `${y}+max(0,1-(t-${t0})/0.2)*${(size * 0.45).toFixed(1)}`;
          extra += `:enable='gte(t,${t0})'`;
        }
        parts.push(
          `drawtext=fontfile='${font}':textfile='${f}':expansion=none:fontsize=${size}:fontcolor=${opt.color}:x=${x}:y='${yy}'${extra}`
        );
      }
      const base = opt.bg
        ? `color=c=${opt.bg.replace("#", "0x")}:s=${SIZE}x${SIZE}:r=${opt.fps}:d=${total.toFixed(3)},format=rgba`
        : `color=c=black@0.0:s=${SIZE}x${SIZE}:r=${opt.fps}:d=${total.toFixed(3)},format=rgba`;
      const vf = [...parts, ...(opt.blur ? [`gblur=sigma=${opt.blur}`] : []), "format=yuva420p"].join(",");
      const frames = animated ? Math.ceil(total * opt.fps) : 1;
      let q = 72;
      for (let attempt = 0; attempt < 4; attempt++) {
        const out = path.join(dir, `o${attempt}.webp`);
        await runFfmpeg([
          "-f", "lavfi", "-i", base,
          "-vf", vf,
          "-frames:v", String(frames),
          "-c:v", "libwebp",
          "-lossless", "0",
          "-q:v", String(q),
          "-compression_level", "4",
          ...(animated ? ["-loop", "0"] : []),
          out
        ]);
        const buf = await fs.readFile(out);
        if (!animated || buf.length <= 900 * 1024 || attempt === 3) return buf;
        q -= 18; // stiker animasi WhatsApp ≤ ~1 MB
      }
    } finally {
      await fs.rm(dir, { recursive: true, force: true }).catch(() => {});
    }
  }

  async brat(text, opts = {}) {
    const { meta, ...o } = opts;
    const webp = await this.render(text, this.parseOptions(o), { animated: false });
    return meta ? injectExif(webp, meta) : webp;
  }

  async bratvid(text, opts = {}) {
    const { meta, ...o } = opts;
    const webp = await this.render(text, this.parseOptions(o), { animated: true });
    return meta ? injectExif(webp, meta) : webp;
  }
}

const bratService = new BratService();
const brat = bratService.brat;
const bratvid = bratService.bratvid;

export { brat, bratvid, ANIMS, FONTS };
export { bratService };
