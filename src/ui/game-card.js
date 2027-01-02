// Kartu gambar game/RPG (hasil API wudysoft, mis. tebak-lagu, slot, trivia, rank, level):
// tema warna + bingkai + gaya huruf bisa diatur sendiri dan berlaku untuk SEMUA kartu game/RPG.
// Dipakai src/render/templates/gameui/skin.js (satu titik suntik) dan .kartugame / dashboard web.
import * as custom from "@/core/custom.js";
import { FONTS, FONT_IDS } from "@/ui/style.js";

// Palet warna kartu: [accent, accent2, latar atas, latar bawah, permukaan, tinta]
const CARD_THEMES = {
  modern: { label: "Modern (indigo)", accent: "#8b7cf6", accent2: "#38bdf8", bg1: "#12152a", bg2: "#090b16", surface: "#1a1e36", ink: "#f4f5fb" },
  neoxr: { label: "Neoxr (hijau)", accent: "#22c55e", accent2: "#4ade80", bg1: "#0a1f14", bg2: "#04120b", surface: "#0f2b1c", ink: "#e9fbef" },
  nexray: { label: "Nexray (biru)", accent: "#38bdf8", accent2: "#818cf8", bg1: "#0a1a2f", bg2: "#040b14", surface: "#102238", ink: "#e6f4ff" },
  crimson: { label: "Crimson (merah)", accent: "#ef4444", accent2: "#fb7185", bg1: "#2a0b0f", bg2: "#140306", surface: "#3a1015", ink: "#ffe9ea" },
  inferno: { label: "Inferno (oranye)", accent: "#f97316", accent2: "#fbbf24", bg1: "#2b1405", bg2: "#140802", surface: "#3a1d08", ink: "#fff1e2" },
  violet: { label: "Violet", accent: "#a78bfa", accent2: "#f0abfc", bg1: "#1d1533", bg2: "#0b0718", surface: "#281d45", ink: "#f3edff" },
  kawai: { label: "Kawai (pink pastel)", accent: "#f472b6", accent2: "#fda4af", bg1: "#2a1420", bg2: "#160a11", surface: "#3a1c2c", ink: "#ffeef6" },
  sakura: { label: "Sakura", accent: "#fb7185", accent2: "#fecdd3", bg1: "#2a1418", bg2: "#160a0c", surface: "#3a1c22", ink: "#fff0f2" },
  ocean: { label: "Ocean (toska)", accent: "#2dd4bf", accent2: "#60a5fa", bg1: "#062a2a", bg2: "#031414", surface: "#0b3a38", ink: "#e6fffb" },
  cyber: { label: "Cyber (magenta)", accent: "#e879f9", accent2: "#22d3ee", bg1: "#200a2a", bg2: "#0c0414", surface: "#2d0f3a", ink: "#fbeaff" },
  terminal: { label: "Terminal (hijau kode)", accent: "#4ade80", accent2: "#86efac", bg1: "#05140a", bg2: "#020a05", surface: "#0a2110", ink: "#d9ffe4" },
  matrix: { label: "Matrix", accent: "#22c55e", accent2: "#a3e635", bg1: "#02100a", bg2: "#000604", surface: "#062015", ink: "#ccffdd" },
  gold: { label: "Gold (emas)", accent: "#fbbf24", accent2: "#fde68a", bg1: "#2b210a", bg2: "#141002", surface: "#3a2d0e", ink: "#fff8e1" },
  royal: { label: "Royal (biru emas)", accent: "#facc15", accent2: "#60a5fa", bg1: "#111a3a", bg2: "#070c1c", surface: "#18244a", ink: "#f2f5ff" },
  obsidian: { label: "Obsidian (gelap)", accent: "#a1a1aa", accent2: "#d4d4d8", bg1: "#161618", bg2: "#08080a", surface: "#202024", ink: "#f4f4f5" },
  onyx: { label: "Onyx", accent: "#e4e4e7", accent2: "#a1a1aa", bg1: "#101012", bg2: "#050506", surface: "#1a1a1e", ink: "#fafafa" },
  zen: { label: "Zen (krem)", accent: "#a3a380", accent2: "#d6d3c4", bg1: "#f5f2e9", bg2: "#e8e3d6", surface: "#fffdf7", ink: "#2b2b25" },
  paper: { label: "Paper", accent: "#b08968", accent2: "#ddb892", bg1: "#f7f1e6", bg2: "#ece0cd", surface: "#fffaf2", ink: "#3a2f26" },
  arcade: { label: "Arcade (piksel)", accent: "#f43f5e", accent2: "#22d3ee", bg1: "#1a0a2e", bg2: "#0a0416", surface: "#241040", ink: "#f7eaff" }
};

// Bingkai luar kartu
const CARD_FRAMES = {
  kartu: "Kartu modern: sudut lembut, garis tipis, panel kaca",
  none: "Tanpa bingkai",
  garis: "Garis tipis accent",
  oranye: "Bingkai oranye tebal + permata sudut",
  neon: "Neon glow dua warna",
  kawai: "Kawai: garis putus + hati sudut",
  elegan: "Elegan: garis ganda + sudut emas",
  kapsul: "Kapsul: sudut sangat bulat",
  petir: "Petir: garis zigzag",
  kertas: "Kertas: tepi bergerigi lembut",
  piksel: "Piksel: sudut kotak 8-bit",
  gelombang: "Gelombang: garis atas-bawah bergelombang",
  ganda: "Ganda: dua garis bersarang",
  istana: "Istana: garis + mahkota sudut",
  sakura: "Sakura: bunga di tiap sudut"
};

// Gaya tipografi & dekorasi isi
const CARD_STYLES = {
  modern: "Modern: sans tebal, judul rapat",
  tegas: "Tegas: judul kapital besar, kontras tinggi",
  lembut: "Lembut: sudut bulat, bayangan halus",
  komik: "Komik: huruf bulat, garis luar tebal",
  terminal: "Terminal: monospace, ala konsol",
  minimal: "Minimal: tanpa hiasan, rapi"
};

const DEFAULTS = {
  theme: "modern",
  frame: "kartu",
  style: "modern",
  font: "normal",
  brand: true, // pita nama bot di bawah kartu
  scope: "game" // game = hanya Game/RPG · all = semua gambar HTML
};

const pick = (v, map, dflt) => (typeof v === "string" && Object.hasOwn(map, v) ? v : dflt);

function cleanGameCard(input = {}) {
  return {
    theme: pick(input.theme, CARD_THEMES, DEFAULTS.theme),
    frame: pick(input.frame, CARD_FRAMES, DEFAULTS.frame),
    style: pick(input.style, CARD_STYLES, DEFAULTS.style),
    font: FONT_IDS.includes(input.font) ? input.font : DEFAULTS.font,
    brand: input.brand !== false,
    scope: input.scope === "all" ? "all" : "game"
  };
}

function getGameCard() {
  return cleanGameCard({ ...DEFAULTS, ...(custom.store().gameCard || {}) });
}

function setGameCard(patch = {}) {
  const next = cleanGameCard({ ...getGameCard(), ...patch });
  custom.store().gameCard = next;
  custom.save();
  return next;
}

const FONT_STACK = {
  normal: "'Nunito','Segoe UI',Arial,sans-serif",
  bold: "'Archivo Black','Nunito',Impact,sans-serif",
  mono: "'JetBrains Mono','Courier New',monospace",
  serif: "'Georgia','Times New Roman',serif",
  rounded: "'Baloo 2','Nunito',Arial,sans-serif"
};

/** Pita merek + tipografi per gaya. */
function styleCss(style, font) {
  const family = FONT_STACK[font] || FONT_STACK.normal;
  const head = "h1,h2,h3,.title,.header-title,.cat-title,.panel-header,.brand,.status";
  const base = `body{font-family:${family} !important}`;
  const map = {
    modern: `${head}{font-family:'Archivo Black',${family} !important;letter-spacing:.4px;text-shadow:0 2px 0 rgba(0,0,0,.35)}`,
    tegas: `${head}{font-family:'Archivo Black',${family} !important;letter-spacing:1.5px;text-transform:uppercase;text-shadow:0 3px 0 rgba(0,0,0,.5)}`,
    lembut: `${head}{font-family:'Nunito',${family} !important;letter-spacing:.2px;text-shadow:none}*{border-radius:18px}`,
    komik: `${head}{font-family:'Baloo 2','Comic Sans MS',${family} !important;letter-spacing:.3px;-webkit-text-stroke:1px rgba(0,0,0,.45)}*{border-radius:14px}`,
    terminal: `${head}{font-family:'JetBrains Mono',monospace !important;letter-spacing:.5px;text-transform:lowercase}body{font-family:'JetBrains Mono',monospace !important}`,
    minimal: `${head}{font-family:${family} !important;letter-spacing:0;text-shadow:none}`
  };
  return base + (map[style] || map.modern);
}

/**
 * Gaya "kartu": seragamkan semua templat jadi kartu modern. Hanya wadah luar, kepala, kaki,
 * dan panel yang disentuh; papan permainan (petak, kartu remi, kabel) dibiarkan.
 */
function kartuCss(t) {
  const root = 'body>div:not([class^="gc-"]):not([class*="blob"]):not([class*="glow"])';
  const panel = ["-panel", "panel-", "-box", "-capsule"]
    .map(k => `${root} [class*="${k}"]:not([class*="content"]):not([class*="title"]):not([class*="visual"])`)
    .join(",");
  const badge = ["badge", "pill", "-tag"].map(k => `${root} [class*="${k}"]`).join(",");
  return [
    ".gc-frame{display:none}",
    `html{background:${t.bg2} !important}body{background:radial-gradient(120% 90% at 0% 0%,${t.accent}38 0%,transparent 55%),radial-gradient(110% 90% at 100% 100%,${t.accent2}26 0%,transparent 55%),${t.bg2} !important}`,
    `${root}{border:1px solid rgba(255,255,255,.13) !important;border-radius:28px !important;background:linear-gradient(160deg,${t.surface}f2,${t.bg1}f7) !important;box-shadow:0 18px 40px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.09) !important;outline:none !important;overflow:hidden}`,
    `${root}::before,${root}::after{border-color:transparent !important}`,
    `${panel}{border:1px solid rgba(255,255,255,.09) !important;border-radius:18px !important;box-shadow:none !important}`,
    `${panel}{background-color:rgba(255,255,255,.045) !important;background-image:none !important}`,
    `${root} [class*="top-header"],${root} [class*="top-bar"],${root} [class*="top-row"],${root} [class*="top-nav"],${root} [class*="header-bar"]{background-color:transparent !important;border-width:0 0 1px !important;border-radius:0 !important}`,
    `${root} [class*="footer"],${root} [class*="bottom-bar"]{border-radius:16px !important;box-shadow:none !important}`,
    `${badge}{border-radius:999px !important;border-width:1px !important;box-shadow:none !important}`,
    "h1,h2,h3,[class*=\"title\"]{text-shadow:none !important;-webkit-text-stroke:0 !important}"
  ].join("");
}

/** Bingkai luar: elemen overlay di dalam body (dirender ikut isi; position:fixed dipotong layanan gambar). */
function frameCss(frame, t) {
  const a = t.accent,
    b = t.accent2;
  const base = ".gc-frame{position:absolute;pointer-events:none;z-index:9999}";
  const map = {
    none: ".gc-frame{display:none}",
    garis: `.gc-frame{inset:8px;border:2px solid ${a};border-radius:18px}`,
    oranye: `.gc-frame{inset:6px;border:6px solid ${a};border-radius:22px;box-shadow:inset 0 0 0 3px ${b},0 0 0 3px rgba(0,0,0,.5)}.gc-frame::before{content:'';position:absolute;left:20px;top:-5px;width:16px;height:16px;background:${b};border:3px solid ${a};transform:rotate(45deg)}.gc-frame::after{content:'';position:absolute;right:20px;top:-5px;width:16px;height:16px;background:${b};border:3px solid ${a};transform:rotate(45deg)}`,
    neon: `.gc-frame{inset:7px;border:3px solid ${a};border-radius:20px;box-shadow:0 0 18px ${a},inset 0 0 22px ${b}55}`,
    kawai: `.gc-frame{inset:8px;border:4px dashed ${a};border-radius:26px}.gc-frame::after{content:'♥ ♥';position:absolute;right:12px;bottom:4px;font-size:20px;color:${a}}`,
    elegan: `.gc-frame{inset:7px;border:1px solid ${a};border-radius:12px;box-shadow:inset 0 0 0 4px transparent,inset 0 0 0 5px ${b}88}`,
    kapsul: `.gc-frame{inset:8px;border:3px solid ${a};border-radius:42px}`,
    petir: `.gc-frame{inset:8px;border:3px solid ${a};border-radius:16px;clip-path:polygon(0 4%,6% 0,12% 4%,18% 0,24% 4%,30% 0,36% 4%,42% 0,48% 4%,54% 0,60% 4%,66% 0,72% 4%,78% 0,84% 4%,90% 0,96% 4%,100% 0,100% 100%,0 100%)}`,
    kertas: `.gc-frame{inset:6px;border:2px solid ${a};border-radius:6px;box-shadow:0 0 0 3px ${b}44}`,
    piksel: `.gc-frame{inset:8px;border:4px solid ${a};border-radius:2px;box-shadow:0 0 0 4px ${b}66}`,
    gelombang: `.gc-frame{inset:8px;border:3px solid ${a};border-radius:20px;border-top-style:dashed;border-bottom-style:dashed}`,
    ganda: `.gc-frame{inset:6px;border:2px solid ${a};border-radius:14px;box-shadow:inset 0 0 0 5px ${b}66}`,
    istana: `.gc-frame{inset:7px;border:3px solid ${a};border-radius:18px}.gc-frame::before{content:'♔';position:absolute;left:12px;top:-12px;font-size:20px;color:${b}}`,
    sakura: `.gc-frame{inset:8px;border:2px solid ${a};border-radius:22px}.gc-frame::before{content:'❀ ❀ ❀';position:absolute;left:10px;top:-10px;font-size:16px;color:${a}}`
  };
  if (frame === "kartu") return kartuCss(t);
  return base + (map[frame] || map.none);
}

/** Rona tema: lapisan tipis agar palet kartu (yang ditulis plugin) ikut nuansa tema. */
function tintCss(t) {
  return `.gc-tint{position:absolute;inset:0;pointer-events:none;z-index:0;background:radial-gradient(circle at 18% 0%,${t.accent}1a 0%,transparent 58%),radial-gradient(circle at 100% 100%,${t.accent2}14 0%,transparent 52%)}`;
}

/** Pita nama bot + garis bawah bertema (opsional). */
function brandCss(t, name) {
  const safe = String(name || "Bot").replace(/[<>&]/g, "");
  return `.gc-brand{position:absolute;right:14px;bottom:8px;font:600 12px/1 'Nunito',sans-serif;color:${t.ink};opacity:.55;letter-spacing:.6px;pointer-events:none;z-index:10000}`;
}

/** CSS lengkap untuk satu konfigurasi kartu. */
function gameCardCss(cfg = getGameCard(), { name } = {}) {
  const c = cleanGameCard(cfg);
  const t = CARD_THEMES[c.theme];
  const botName = name ?? custom.getProfileCfg?.().name ?? "Bot";
  return [
    `:root{--gc-accent:${t.accent};--gc-accent2:${t.accent2};--gc-bg1:${t.bg1};--gc-bg2:${t.bg2};--gc-surface:${t.surface};--gc-ink:${t.ink}}`,
    "body{position:relative}",
    styleCss(c.style, c.font),
    tintCss(t),
    frameCss(c.frame, t),
    c.brand ? brandCss(t, botName) : ""
  ]
    .filter(Boolean)
    .join("\n");
}

/** Sisipkan tema+bingkai+gaya ke HTML kartu game/RPG (idempoten). */
function applyGameCard(html = "", cfg = getGameCard(), opts = {}) {
  const h = String(html || "");
  if (!h || h.includes("data-gc-skin")) return h;
  const c = cleanGameCard(cfg);
  const tag = `<style data-gc-skin>${gameCardCss(c, opts)}</style>`;
  const layers = `<div class="gc-tint" aria-hidden="true"></div><div class="gc-frame" aria-hidden="true"></div>${c.brand ? '<div class="gc-brand">' + String((opts.name ?? custom.getProfileCfg?.().name) || "Bot").replace(/[<>&]/g, "") + "</div>" : ""}`;
  let out = /<\/head>/i.test(h) ? h.replace(/<\/head>/i, tag + "</head>") : tag + h;
  out = /<body[^>]*>/i.test(out) ? out.replace(/<body[^>]*>/i, m => m + layers) : layers + out;
  return out;
}

const gameCardSummary = (cfg = getGameCard()) =>
  `tema *${CARD_THEMES[cfg.theme].label}* · bingkai *${CARD_FRAMES[cfg.frame]}* · gaya *${CARD_STYLES[cfg.style]}*`;

export {
  CARD_THEMES,
  CARD_FRAMES,
  CARD_STYLES,
  DEFAULTS as GAME_CARD_DEFAULTS,
  cleanGameCard,
  getGameCard,
  setGameCard,
  gameCardCss,
  applyGameCard,
  gameCardSummary
};
