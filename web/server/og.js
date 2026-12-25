import { autobind } from "@/helper/autobind.js";
// Gambar pratinjau tautan (Open Graph 1200×630). Satu templat, warna/ikon/judul berbeda per halaman.
// Varian "code" menampilkan cuplikan kode (paste). SVG dirender ke PNG lewat ffmpeg (librsvg); cadangan: jimp murni; terakhir SVG apa adanya.
const W = 1200;
const H = 630;
const SANS = "DejaVu Sans, Liberation Sans, Arial, Helvetica, sans-serif";
const MONO = "DejaVu Sans Mono, Liberation Mono, Menlo, Consolas, monospace";

// ikon garis 24×24 (stroke), tanpa font/emoji agar aman di server tanpa font tambahan
const ICONS = {
  home: "M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10",
  chart: "M4 20V10M10 20V4M16 20v-7M22 20H2",
  terminal: "M4 5h16v14H4zM7 9l3 3-3 3M12 15h5",
  users:
    "M9 11a3 3 0 100-6 3 3 0 000 6zM3 20c0-3 3-5 6-5s6 2 6 5M17 8a3 3 0 010 6M21 20c0-2-1.5-3.6-4-4.4",
  group:
    "M12 4a3 3 0 100 6 3 3 0 000-6zM5 10a2.5 2.5 0 100 5M19 10a2.5 2.5 0 110 5M7 20c0-3 2-5 5-5s5 2 5 5",
  command: "M9 6a3 3 0 10-3 3h12a3 3 0 10-3-3v12a3 3 0 103-3H6a3 3 0 103 3z",
  toggle: "M3 8h18v8H3zM15 12a2 2 0 100 .01",
  bolt: "M13 2L4 14h7l-1 8 9-12h-7z",
  image: "M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6M15 9a1.5 1.5 0 100 .01",
  lock: "M5 11h14v10H5zM8 11V7a4 4 0 018 0v4",
  robot: "M5 8h14v11H5zM12 8V4M9 13v1M15 13v1M9 17h6",
  qr: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 14h2v6h-4M14 18h2",
  palette:
    "M12 3a9 9 0 100 18c1.6 0 2-1 1.4-2-.6-1 0-2.5 1.6-2.5H17a4 4 0 004-4c0-5-4-9.5-9-9.5zM8 11a1 1 0 100 .01M12 7.5a1 1 0 100 .01M16 11a1 1 0 100 .01",
  gear: "M12 9a3 3 0 100 6 3 3 0 000-6zM19 12l2-1-2-4-2 1-2-1-1-2H9L8 7 6 8 4 7 2 11l2 1v2l-2 1 2 4 2-1 2 1 1 2h4l1-2 2-1 2 1 2-4-2-1z",
  user: "M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4 4-6 8-6s8 2 8 6",
  book: "M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2zM4 19V5M8 7h7",
  play: "M7 4l13 8-13 8z",
  code: "M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16",
  alert: "M12 3l10 18H2zM12 10v5M12 18v.01",
  key: "M8 14a4 4 0 110-8 4 4 0 010 8zM11 11l9 9M17 17l2-2",
  file: "M6 3h8l5 5v13H6zM14 3v5h5M9 13h7M9 17h7",
  folder: "M3 6h7l2 2h9v11H3z"
};

const esc = s =>
  String(s ?? "").replaceAll(
    /[&<>"']/g,
    c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]
  );

/** og: kumpulan fungsi modul ini dibungkus kelas (instance tunggal; fungsi bernama diekspor sebagai alias). */
class OgService {
  constructor() {
    autobind(this, ["wrap", "tokens", "codeCard", "svg", "viaFfmpeg", "hslRgb", "viaJimp", "render"]);
  }

  wrap(text, max, lines) {
    const words = String(text ?? "")
      .replaceAll(/\s+/g, " ")
      .trim()
      .split(" ");
    const out = [];
    let cur = "";
    for (const w of words) {
      if (!w) continue;
      if ((cur + " " + w).trim().length <= max) cur = (cur + " " + w).trim();
      else {
        if (cur) out.push(cur);
        cur = w.length > max ? w.slice(0, max - 1) + "…" : w;
      }
      if (out.length >= lines) break;
    }
    if (cur && out.length < lines) out.push(cur);
    if (out.length === lines && words.join(" ").length > out.join(" ").length + 1)
      out[lines - 1] = out[lines - 1].replace(/.{0,1}$/, "…");
    return out;
  }

  /** Pewarnaan sederhana satu baris → [{t, c}] (komentar, string, angka, kata kunci). */
  tokens(line, colors) {
    const out = [];
    const re =
      /(\/\/.*|#.*|--\s.*)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)|(\s+|.)/g;
    let m;
    while ((m = re.exec(line))) {
      if (m[1]) out.push({ t: m[1], c: colors.com });
      else if (m[2]) out.push({ t: m[2], c: colors.str });
      else if (m[3]) out.push({ t: m[3], c: colors.num });
      else if (m[4]) out.push({ t: m[4], c: KW.test(m[4]) ? colors.kw : colors.fg });
      else out.push({ t: m[5], c: colors.fg });
    }
    return out;
  }

  codeCard(code, lang, x, y, w, h, hue) {
    const colors = {
      fg: "#e6e9ff",
      com: "#6f77a8",
      str: "#7ee2b8",
      num: "#ffb86b",
      kw: hsl(hue + 20, 90, 76)
    };
    const rows = Math.floor((h - 70) / 30);
    const src = String(code ?? "")
      .replaceAll("\t", "  ")
      .split("\n")
      .slice(0, rows);
    const maxCols = Math.floor((w - 100) / 13.2);
    let body = "";
    src.forEach((raw, i) => {
      const line = raw.length > maxCols ? raw.slice(0, maxCols - 1) + "…" : raw;
      let cx = 0;
      const spans = this.tokens(line, colors)
        .map(tk => `<tspan fill="${tk.c}">${esc(tk.t).replaceAll(" ", "&#160;")}</tspan>`)
        .join("");
      body += `<text x="${x + 66}" y="${y + 78 + i * 30}" font-family="${MONO}" font-size="22" xml:space="preserve">${spans}</text>`;
      body += `<text x="${x + 44}" y="${y + 78 + i * 30}" font-family="${MONO}" font-size="18" fill="#4a5085" text-anchor="end">${i + 1}</text>`;
      cx++;
    });
    return `
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="22" fill="#0a0c22" stroke="rgba(238,240,255,.22)" stroke-width="2"/>
    <rect x="${x}" y="${y}" width="${w}" height="48" rx="22" fill="#14173a"/>
    <rect x="${x}" y="${y + 26}" width="${w}" height="22" fill="#14173a"/>
    <circle cx="${x + 28}" cy="${y + 24}" r="7" fill="#f87171"/><circle cx="${x + 52}" cy="${y + 24}" r="7" fill="#fbbf24"/><circle cx="${x + 76}" cy="${y + 24}" r="7" fill="#34d399"/>
    <text x="${x + w - 24}" y="${y + 31}" font-family="${SANS}" font-size="18" fill="#9aa0c8" text-anchor="end">${esc(lang || "teks")}</text>
    ${body}`;
  }

  /**
   * @param {{title:string, subtitle?:string, tag?:string, icon?:string, hue?:number, code?:string, lang?:string, host?:string, path?:string, chips?:string[]}} o
   */
  svg(o = {}) {
    const hue = Number.isFinite(o.hue) ? o.hue : 250;
    const a1 = hsl(hue, 90, 66);
    const a2 = hsl(hue + 55, 85, 62);
    const a3 = hsl(hue + 130, 85, 68);
    const icon = ICONS[o.icon] || ICONS.bolt;
    const hasCode = Boolean(o.code);
    const tw = hasCode ? 24 : 30; // lebar bungkus teks (huruf)
    const titleLines = this.wrap(o.title || "Bot Dashboard", hasCode ? 20 : 26, 2);
    const sub = this.wrap(o.subtitle || "", hasCode ? 34 : 56, 2);
    const tsz = titleLines.some(l => l.length > 20) && !hasCode ? 60 : hasCode ? 54 : 68;
    const left = 72;
    let ty = 322;
    let titleSvg = "";
    for (const l of titleLines) {
      titleSvg += `<text x="${left}" y="${ty}" font-family="${SANS}" font-size="${tsz}" font-weight="700" fill="#eef0ff">${esc(l)}</text>`;
      ty += tsz + 8;
    }
    ty += 6;
    let subSvg = "";
    for (const l of sub) {
      subSvg += `<text x="${left}" y="${ty}" font-family="${SANS}" font-size="${hasCode ? 26 : 30}" fill="#9aa0c8">${esc(l)}</text>`;
      ty += hasCode ? 38 : 44;
    }
    // chip kecil (mis. metode, jumlah param)
    let chipSvg = "";
    let cx = left;
    const chipY = 478;
    for (const c of (o.chips || []).slice(0, 4)) {
      const cw = Math.min(c.length * 14 + 36, 330);
      chipSvg += `<rect x="${cx}" y="${chipY}" width="${cw}" height="44" rx="22" fill="rgba(255,255,255,.07)" stroke="rgba(238,240,255,.2)"/><text x="${cx + cw / 2}" y="${chipY + 29}" font-family="${SANS}" font-size="21" fill="#dfe3ff" text-anchor="middle">${esc(c.length > 22 ? c.slice(0, 21) + "…" : c)}</text>`;
      cx += cw + 12;
    }
    const tag = o.tag
      ? `<rect x="${left}" y="190" width="${Math.min(o.tag.length * 17 + 44, 400)}" height="42" rx="21" fill="${a1}" fill-opacity=".18" stroke="${a1}" stroke-opacity=".7"/><text x="${left + Math.min(o.tag.length * 17 + 44, 400) / 2}" y="218" font-family="${SANS}" font-size="20" font-weight="700" letter-spacing="3" fill="${a1}" text-anchor="middle">${esc(String(o.tag).toUpperCase())}</text>`
      : "";
    const right = hasCode
      ? this.codeCard(o.code, o.lang, 600, 90, 530, 450, hue)
      : `<g transform="translate(790 150) scale(15.5)" fill="none" stroke="url(#ig)" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round" opacity=".95"><path d="${icon}"/></g>
         <circle cx="930" cy="290" r="250" fill="none" stroke="rgba(238,240,255,.06)" stroke-width="2"/><circle cx="930" cy="290" r="190" fill="none" stroke="rgba(238,240,255,.05)" stroke-width="2"/>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a1}"/><stop offset="1" stop-color="${a3}"/></linearGradient>
      <linearGradient id="ig" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a2}"/><stop offset="1" stop-color="${a1}"/></linearGradient>
      <radialGradient id="b1" cx="12%" cy="8%" r="55%"><stop offset="0" stop-color="${a2}" stop-opacity=".45"/><stop offset="1" stop-color="${a2}" stop-opacity="0"/></radialGradient>
      <radialGradient id="b2" cx="92%" cy="15%" r="50%"><stop offset="0" stop-color="${a1}" stop-opacity=".45"/><stop offset="1" stop-color="${a1}" stop-opacity="0"/></radialGradient>
      <radialGradient id="b3" cx="50%" cy="108%" r="65%"><stop offset="0" stop-color="${a3}" stop-opacity=".32"/><stop offset="1" stop-color="${a3}" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="${W}" height="${H}" fill="#05060f"/>
    <rect width="${W}" height="${H}" fill="url(#b1)"/><rect width="${W}" height="${H}" fill="url(#b2)"/><rect width="${W}" height="${H}" fill="url(#b3)"/>
    <rect x="24" y="24" width="${W - 48}" height="${H - 48}" rx="34" fill="none" stroke="rgba(238,240,255,.14)" stroke-width="2"/>
    <rect x="${left}" y="84" width="76" height="76" rx="22" fill="url(#g)"/>
    <g transform="translate(${left + 14} 98) scale(2)" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${ICONS[o.icon] ? icon : ICONS.bolt}"/></g>
    <text x="${left + 96}" y="132" font-family="${SANS}" font-size="30" font-weight="700" fill="#eef0ff">${esc(o.brand || "Bot Dashboard")}</text>
    ${tag}${titleSvg}${subSvg}${chipSvg}
    <text x="${left}" y="${H - 52}" font-family="${SANS}" font-size="22" fill="#6f77a8">${esc(o.host || "")}${esc(o.path || "")}</text>
    ${right}
  </this.svg>`;
  }

  async viaFfmpeg(source) {
    if (ffOk === false) return null;
    const [{ runFfmpeg }, fs, path, crypto, { TMP }] = await Promise.all([
      import("@/media/ffmpeg.js"),
      import("node:fs/promises"),
      import("node:path"),
      import("node:crypto"),
      import("@/core/paths.js")
    ]);
    const base = path.join(TMP, `og-${crypto.randomBytes(5).toString("hex")}`);
    try {
      await fs.mkdir(TMP, { recursive: true });
      await fs.writeFile(`${base}.svg`, source);
      await runFfmpeg(["-i", `${base}.svg`, "-frames:v", "1", `${base}.png`], { timeout: 2e4 });
      const buf = await fs.readFile(`${base}.png`);
      ffOk = true;
      return buf.length > 1000 ? buf : null;
    } catch (e) {
      // biner tanpa dekoder svg → jangan coba lagi; kegagalan lain (timeout) boleh dicoba ulang nanti
      if (
        /this.svg|decoder|Unknown input format|Invalid data|Error opening input/i.test(String(e.message))
      )
        ffOk = false;
      return null;
    } finally {
      fs.rm(`${base}.svg`, { force: true }).catch(() => {});
      fs.rm(`${base}.png`, { force: true }).catch(() => {});
    }
  }

  hslRgb(h, s, l) {
    s /= 100;
    l /= 100;
    const k = n => (n + h / 30) % 12;
    const a = s * Math.min(l, 1 - l);
    const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    return [Math.round(f(0) * 255), Math.round(f(8) * 255), Math.round(f(4) * 255)];
  }

  async viaJimp(o) {
    const { Jimp, loadFont } = await import("jimp");
    const fonts = await import("jimp/fonts");
    const hue = Number.isFinite(o.hue) ? o.hue : 250;
    const c1 = this.hslRgb(hue, 90, 66);
    const c2 = this.hslRgb(hue + 55, 85, 62);
    const c3 = this.hslRgb(hue + 130, 85, 68);
    const img = new Jimp({ width: W, height: H, color: 0x05060fff });
    const d = img.bitmap.data;
    const blobs = [
      [W * 0.12, H * 0.08, W * 0.55, c2, 0.45],
      [W * 0.92, H * 0.15, W * 0.5, c1, 0.45],
      [W * 0.5, H * 1.08, W * 0.65, c3, 0.32]
    ];
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 4;
        for (const [bx, by, br, c, al] of blobs) {
          const t = Math.hypot(x - bx, y - by) / br;
          if (t >= 1) continue;
          const a = (1 - t) * al;
          d[i] += (c[0] - d[i]) * a;
          d[i + 1] += (c[1] - d[i + 1]) * a;
          d[i + 2] += (c[2] - d[i + 2]) * a;
        }
      }
    // bentuk: rounded-rect dengan blend alpha; `inner` (opsional) melubangi tengahnya (garis tepi)
    const inRR = (px, py, x, y, w, h, r) => {
      if (px < x || py < y || px >= x + w || py >= y + h) return false;
      const cx = px < x + r ? x + r : px >= x + w - r ? x + w - r - 1 : px;
      const cy = py < y + r ? y + r : py >= y + h - r ? y + h - r - 1 : py;
      return Math.hypot(px - cx, py - cy) <= r;
    };
    const rr = (x, y, w, h, r, col, al = 1, stroke = 0, grad = null) => {
      for (let py = Math.max(0, y); py < Math.min(H, y + h); py++)
        for (let px = Math.max(0, x); px < Math.min(W, x + w); px++) {
          if (!inRR(px, py, x, y, w, h, r)) continue;
          if (
            stroke &&
            inRR(
              px,
              py,
              x + stroke,
              y + stroke,
              w - 2 * stroke,
              h - 2 * stroke,
              Math.max(r - stroke, 0)
            )
          )
            continue;
          const i = (py * W + px) * 4;
          const t = grad ? ((px - x) / w + (py - y) / h) / 2 : 0;
          const c = grad ? col.map((v, k) => v + (grad[k] - v) * t) : col;
          d[i] += (c[0] - d[i]) * al;
          d[i + 1] += (c[1] - d[i + 1]) * al;
          d[i + 2] += (c[2] - d[i + 2]) * al;
        }
    };
    const left = 72;
    const hasCode = Boolean(o.code);
    rr(24, 24, W - 48, H - 48, 34, [238, 240, 255], 0.14, 2);
    rr(left, 84, 76, 76, 22, c1, 1, 0, c3);
    rr(left, 190, Math.min(String(o.tag || "").length * 17 + 44, 400), 42, 21, c1, 0.25);
    // jendela kode / lingkaran dekorasi
    if (hasCode) {
      rr(600, 90, 530, 450, 22, [10, 12, 34], 1);
      rr(600, 90, 530, 48, 22, [20, 23, 58], 1);
      rr(600, 116, 530, 22, 0, [20, 23, 58], 1);
      rr(600, 90, 530, 450, 22, [238, 240, 255], 0.22, 2);
      [
        [28, [248, 113, 113]],
        [52, [251, 191, 36]],
        [76, [52, 211, 153]]
      ].forEach(([dx, col]) => rr(600 + dx - 7, 114 - 7, 14, 14, 7, col, 1));
    } else {
      for (const [r, al] of [
        [250, 0.1],
        [190, 0.08]
      ])
        rr(930 - r, 290 - r, 2 * r, 2 * r, r, [238, 240, 255], al, 2);
      rr(790, 150, 280, 280, 70, c2, 0.9, 0, c1);
    }
    let chipX = left;
    for (const c of (o.chips || []).slice(0, 4)) {
      const cw = Math.min(String(c).length * 14 + 36, 330);
      rr(chipX, 478, cw, 44, 22, [255, 255, 255], 0.09, 0);
      chipX += cw + 12;
    }
    // teks (bitmap font Jimp: putih; versi redup lewat opasitas layer)
    const F = {
      t64: await loadFont(fonts.SANS_64_WHITE),
      t32: await loadFont(fonts.SANS_32_WHITE),
      t16: await loadFont(fonts.SANS_16_WHITE),
      t128: await loadFont(fonts.SANS_128_WHITE)
    };
    const mk = () => new Jimp({ width: W, height: H, color: 0x00000000 });
    const bright = mk();
    const dim = mk();
    const wrapN = (t, n, l) => this.wrap(latin(t), n, l);
    bright.print({ font: F.t32, x: left + 96, y: 106, text: latin(o.brand || "Bot Dashboard") });
    if (o.tag)
      bright.print({ font: F.t16, x: left + 18, y: 202, text: latin(String(o.tag).toUpperCase()) });
    let y = 268;
    for (const l of wrapN(o.title || "Bot Dashboard", hasCode ? 16 : 20, 2)) {
      bright.print({ font: F.t64, x: left, y, text: l });
      y += 74;
    }
    y += 6;
    for (const l of wrapN(o.subtitle || "", hasCode ? 30 : 46, 2)) {
      dim.print({ font: F.t32, x: left, y, text: l });
      y += 40;
    }
    let cx = left;
    for (const c of (o.chips || []).slice(0, 4)) {
      const cw = Math.min(String(c).length * 14 + 36, 330);
      bright.print({ font: F.t16, x: cx + 16, y: 492, text: latin(c).slice(0, 22) });
      cx += cw + 12;
    }
    dim.print({ font: F.t16, x: left, y: H - 62, text: latin(`${o.host || ""}${o.path || ""}`) });
    if (hasCode) {
      const lines = String(o.code).replaceAll("\t", "  ").split("\n").slice(0, 14);
      lines.forEach((ln, i) => {
        bright.print({ font: F.t16, x: 650, y: 156 + i * 26, text: latin(ln.slice(0, 48)) || " " });
        dim.print({ font: F.t16, x: 618, y: 156 + i * 26, text: String(i + 1) });
      });
    } else
      bright.print({
        font: F.t128,
        x: 860,
        y: 215,
        text: latin(String(o.tag || o.title || "?")[0]?.toUpperCase() || "?")
      });
    img.composite(dim, 0, 0, { opacitySource: 0.6 });
    img.composite(bright, 0, 0);
    return Buffer.from(await img.getBuffer("image/png"));
  }

  /** Render (dengan cache kecil). `key` identik → hasil identik. */
  async render(key, opts) {
    const hit = cache.get(key);
    if (hit) return hit;
    const source = this.svg(opts);
    let out;
    const ff = await this.viaFfmpeg(source);
    if (ff) out = { buf: ff, mime: "image/png" };
    else
      try {
        out = { buf: await this.viaJimp(opts), mime: "image/png" };
      } catch {}
    out ||= { buf: Buffer.from(source), mime: "image/svg+xml" };
    if (cache.size >= CACHE_MAX) cache.delete(cache.keys().next().value);
    cache.set(key, out);
    return out;
  }
}
const ogService = new OgService();
const wrap = ogService.wrap;
const tokens = ogService.tokens;
const codeCard = ogService.codeCard;
const svg = ogService.svg;
const viaFfmpeg = ogService.viaFfmpeg;
const hslRgb = ogService.hslRgb;
const viaJimp = ogService.viaJimp;
const render = ogService.render;

const hsl = (h, s, l) => `hsl(${Math.round(((h % 360) + 360) % 360)} ${s}% ${l}%)`;

const KW =
  /^(const|let|var|function|return|if|else|for|while|import|from|export|default|class|new|async|await|def|print|try|catch|throw|true|false|null|undefined|None|True|False|echo|fi|then|do|done|in|of|switch|case|break|continue|public|private|static|void|int|string|package|use|fn|struct|impl|SELECT|FROM|WHERE|INSERT|UPDATE|DELETE)$/;




/* ───────────── perender PNG ─────────────
 * 1) ffmpeg (dekoder SVG librsvg) → hasil identik dengan templat SVG.
 * 2) jimp murni (tanpa font sistem/ffmpeg) → kartu yang disederhanakan.
 * 3) SVG apa adanya bila keduanya gagal. */
let ffOk = null; // null = belum dicoba

const hex2rgb = h => {
  const n = parseInt(h.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const latin = s =>
  String(s ?? "")
    .replaceAll("…", "...")
    .replaceAll("•", "-")
    .replaceAll("—", "-")
    .replaceAll(/[^\x20-\xff]/g, "?");


const cache = new Map(); // key → {buf, mime}
const CACHE_MAX = 300;


/** Hanya untuk uji: paksa jalur jimp. */
const _viaJimp = viaJimp;

export { svg, render, _viaJimp, ICONS, esc, W, H };

export { ogService };
