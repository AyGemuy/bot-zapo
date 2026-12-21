import { autobind } from "@/helper/autobind.js";
// Template tampilan game RPG (bingkai oranye/kayu, lencana level heksagon, tab, kisi slot item, bar status, koin).
// Murni HTML+CSS (tanpa gambar luar) agar bisa dirender html2img maupun Chromium lokal.
// Tema: "dark" (panel gelap bingkai oranye), "parchment" (perkamen cokelat), "wood" (papan kayu).

const THEMES = {
  dark: {
    bg: "radial-gradient(ellipse at 50% 0%,#3a2a14 0%,#1a120a 70%)",
    frame: "#f59a2a",
    frame2: "#c96a12",
    panel: "linear-gradient(180deg,#5a3a14,#3b2410)",
    slot: "#1d140c",
    slotLine: "#f59a2a",
    ink: "#fff3d6",
    sub: "#e9c58a",
    tab: "linear-gradient(180deg,#ffb347,#f0801a)",
    tabOff: "linear-gradient(180deg,#8a5a22,#6b4318)",
    tabInk: "#fff3d6"
  },
  parchment: {
    bg: "radial-gradient(ellipse at 50% 0%,#e9d3a4 0%,#c9a86a 80%)",
    frame: "#5a3b1c",
    frame2: "#3a2410",
    panel: "linear-gradient(180deg,#f3e2b8,#e3c88f)",
    slot: "#4a3320",
    slotLine: "#2f1e10",
    ink: "#3a2410",
    sub: "#7a5530",
    tab: "linear-gradient(180deg,#e8742c,#c4521a)",
    tabOff: "linear-gradient(180deg,#b88a50,#9a6e3a)",
    tabInk: "#fff3d6"
  },
  wood: {
    bg: "radial-gradient(ellipse at 50% 0%,#4b3a63 0%,#241a38 80%)",
    frame: "#b9803f",
    frame2: "#7d5122",
    panel: "linear-gradient(180deg,#f0d6a0,#d9b377)",
    slot: "#c79a5c",
    slotLine: "#8a5a2a",
    ink: "#3a2410",
    sub: "#6b4520",
    tab: "linear-gradient(180deg,#a83cd6,#7c1fa8)",
    tabOff: "linear-gradient(180deg,#d9a35a,#b9803f)",
    tabInk: "#fff"
  }
};

const esc = s =>
  String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
const num = n => Number(n || 0).toLocaleString("id-ID");

class GameUiService {
  constructor() {
    autobind(this, ["css", "badge", "bar", "tabs", "slot", "grid", "stat", "coin", "frame", "list", "row"]);
  }

  css(theme = "dark", width = 960) {
    const t = { ...(THEMES[theme] || THEMES.dark), theme };
    return `
@import url('https://fonts.googleapis.com/css2?family=Lilita+One&family=Nunito:wght@700;900&display=swap');
*{margin:0;padding:0;box-sizing:border-box}
body{width:${width}px;background:${t.bg};font-family:'Nunito','Segoe UI',Arial,sans-serif;color:${t.ink};padding:18px}
.gu-frame{position:relative;border-radius:22px;padding:16px;background:${t.panel};border:6px solid ${t.frame};box-shadow:inset 0 0 0 3px ${t.frame2},0 8px 24px rgba(0,0,0,.55)}
.gu-frame::before,.gu-frame::after{content:"";position:absolute;width:16px;height:16px;background:#e0343a;border:3px solid ${t.frame2};transform:rotate(45deg);top:-12px}
.gu-frame::before{left:18px}.gu-frame::after{right:18px}
.gu-head{display:flex;align-items:center;gap:14px;margin-bottom:14px}
.gu-title{font-family:'Lilita One','Archivo Black',Impact,sans-serif;font-size:30px;letter-spacing:1px;color:${t.ink};text-shadow:0 2px 0 rgba(0,0,0,.25)}
.gu-sub{font-size:14px;color:${t.sub};font-weight:900}
.gu-badge{width:66px;height:74px;flex:none;display:flex;align-items:center;justify-content:center;font-family:'Lilita One',Impact,sans-serif;font-size:34px;color:#fff;background:linear-gradient(180deg,#ff9a3c,#c4521a);clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%);text-shadow:0 2px 0 rgba(0,0,0,.4)}
.gu-bars{flex:1;display:flex;flex-direction:column;gap:7px}
.gu-bar{height:16px;border-radius:9px;background:rgba(0,0,0,.45);border:2px solid ${t.frame2};overflow:hidden;position:relative}
.gu-bar i{display:block;height:100%;border-radius:7px}
.gu-bar b{position:absolute;right:8px;top:-1px;font-size:11px;color:#fff;text-shadow:0 1px 1px #000}
.gu-body{display:flex;gap:16px}
.gu-tabs{width:210px;flex:none;display:flex;flex-direction:column;gap:12px}
.gu-tab:not(.on){color:var(--off,inherit)}
.gu-tab{padding:14px 12px;border-radius:10px;text-align:center;font-family:'Lilita One',Impact,sans-serif;font-size:22px;letter-spacing:1px;background:${t.tabOff};color:${t.tabInk};border:3px solid ${t.frame};opacity:.88}
.gu-tab.on{color:${t.theme === "dark" ? "#5a2a00" : t.tabInk};background:${t.tab};opacity:1;box-shadow:0 0 0 2px #fff3 inset,0 4px 0 ${t.frame2}}
.gu-tab small{display:block;font-family:'Nunito',sans-serif;font-size:12px;font-weight:900;opacity:.85}
.gu-grid{flex:1;display:grid;grid-template-columns:repeat(var(--cols,6),1fr);gap:12px;padding:14px;border-radius:12px;background:rgba(0,0,0,.18);border:3px solid ${t.frame}}
.gu-slot{position:relative;aspect-ratio:1;border-radius:14px;background:${t.slot};border:3px solid ${t.slotLine};display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:inset 0 0 12px rgba(0,0,0,.6)}
.gu-slot.empty{opacity:.45}
.gu-ico{font-size:44px;line-height:1;filter:drop-shadow(0 3px 2px rgba(0,0,0,.6))}
.gu-nm{font-size:11px;font-weight:900;color:#fff3d6;margin-top:4px;text-align:center;line-height:1.1;max-width:92%;text-shadow:0 1px 1px #000}
.gu-qty{position:absolute;right:6px;top:4px;background:#000a;color:#ffd35a;font-size:13px;font-weight:900;padding:0 7px;border-radius:9px}
.gu-price{position:absolute;left:6px;top:4px;background:#000a;color:#ffd35a;font-size:11px;font-weight:900;padding:0 6px;border-radius:9px}
.gu-rare-1{border-color:#4da3ff}.gu-rare-2{border-color:#b45cff}.gu-rare-3{border-color:#ff5c5c}.gu-rare-4{border-color:#ffd35a}
.gu-foot{display:flex;align-items:center;gap:12px;margin-top:14px;padding:10px 14px;border-radius:12px;background:rgba(0,0,0,.35);border:3px solid ${t.frame2}}
.gu-stat{display:flex;align-items:center;gap:6px;font-family:'Lilita One',Impact,sans-serif;font-size:22px;color:#fff3d6;padding:2px 14px;border-radius:10px;background:linear-gradient(90deg,#0004,#0000)}
.gu-sp{flex:1}
.gu-coin{display:flex;align-items:center;gap:8px;font-family:'Lilita One',Impact,sans-serif;font-size:24px;color:#fff3d6;background:#0007;border:3px solid ${t.frame};border-radius:20px;padding:2px 16px 2px 6px}
.gu-coin i{width:30px;height:30px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff2a8,#f2b21a 60%,#b9780a);border:2px solid #8a5a0a;display:inline-block}
.gu-list{display:flex;flex-direction:column;gap:10px}
.gu-row{display:flex;align-items:center;gap:12px;padding:10px 14px;border-radius:12px;background:rgba(0,0,0,.22);border:3px solid ${t.frame}}
.gu-row .gu-ico{font-size:34px}
.gu-row .gu-rn{font-family:'Lilita One',Impact,sans-serif;font-size:20px;color:${t.ink};flex:1}
.gu-row .gu-rd{font-size:13px;color:${t.sub};font-weight:900}
.gu-row .gu-rv{font-family:'Lilita One',Impact,sans-serif;font-size:20px;color:#ffd35a;background:#000a;padding:2px 12px;border-radius:14px}
.gu-rank{width:38px;height:38px;border-radius:50%;background:linear-gradient(180deg,#ff9a3c,#c4521a);color:#fff;display:flex;align-items:center;justify-content:center;font-family:'Lilita One',Impact,sans-serif;font-size:20px;border:3px solid #fff3}
`;
  }

  badge(level) {
    return `<div class="gu-badge">${esc(level)}</div>`;
  }

  /** bars: [{pct,color,label}] */
  bar(pct, color = "#e0343a", label = "") {
    const p = Math.max(0, Math.min(100, Math.round(Number(pct) || 0)));
    return `<div class="gu-bar"><i style="width:${p}%;background:linear-gradient(180deg,${color},${color}cc)"></i>${label ? `<b>${esc(label)}</b>` : ""}</div>`;
  }

  tabs(list = []) {
    return `<div class="gu-tabs">${list
      .map(t => {
        const o = typeof t === "string" ? { name: t } : t;
        return `<div class="gu-tab${o.on ? " on" : ""}">${esc(o.name)}${o.sub ? `<small>${esc(o.sub)}</small>` : ""}</div>`;
      })
      .join("")}</div>`;
  }

  /** item: { icon, name, qty, price, rare(0-4) } — null = slot kosong */
  slot(item) {
    if (!item) return `<div class="gu-slot empty"></div>`;
    return `<div class="gu-slot${item.rare ? ` gu-rare-${item.rare}` : ""}">${item.price != null ? `<span class="gu-price">${esc(num(item.price))}</span>` : ""}<div class="gu-ico">${esc(item.icon || "📦")}</div>${item.name ? `<div class="gu-nm">${esc(item.name)}</div>` : ""}${item.qty != null ? `<span class="gu-qty">${esc(item.qty)}</span>` : ""}</div>`;
  }

  /** Kisi slot; isi sampai kelipatan baris dengan slot kosong. */
  grid(items = [], { cols = 6, minRows = 3 } = {}) {
    const total = Math.max(minRows * cols, Math.ceil(items.length / cols) * cols);
    const cells = Array.from({ length: total }, (_, i) => this.slot(items[i] || null));
    return `<div class="gu-grid" style="--cols:${cols}">${cells.join("")}</div>`;
  }

  stat(icon, value) {
    return `<div class="gu-stat">${icon} ${esc(value)}</div>`;
  }

  coin(value) {
    return `<div class="gu-coin"><i></i>${esc(num(value))}</div>`;
  }

  /** rows: [{icon,name,desc,value,rank}] */
  row(r) {
    return `<div class="gu-row">${r.rank != null ? `<div class="gu-rank">${esc(r.rank)}</div>` : ""}${r.icon ? `<div class="gu-ico">${esc(r.icon)}</div>` : ""}<div style="flex:1"><div class="gu-rn">${esc(r.name)}</div>${r.desc ? `<div class="gu-rd">${esc(r.desc)}</div>` : ""}</div>${r.value != null ? `<div class="gu-rv">${esc(r.value)}</div>` : ""}</div>`;
  }

  list(rows = []) {
    return `<div class="gu-list">${rows.map(this.row).join("")}</div>`;
  }

  /**
   * Halaman lengkap.
   * o: { theme, width, title, sub, level, xpPct, hpPct, mpPct, tabs, content (html), stats:[[icon,val]], gold, footer }
   */
  frame(o = {}) {
    const bars = [
      o.hpPct != null ? this.bar(o.hpPct, "#e0343a", o.hpLabel) : "",
      o.mpPct != null ? this.bar(o.mpPct, "#3a7bff", o.mpLabel) : "",
      o.xpPct != null ? this.bar(o.xpPct, "#9b5cff", o.xpLabel) : ""
    ].join("");
    const head = `<div class="gu-head">${o.level != null ? this.badge(o.level) : ""}<div style="flex:none"><div class="gu-title">${esc(o.title || "")}</div>${o.sub ? `<div class="gu-sub">${esc(o.sub)}</div>` : ""}</div>${bars ? `<div class="gu-bars">${bars}</div>` : ""}</div>`;
    const body = `<div class="gu-body">${o.tabs ? this.tabs(o.tabs) : ""}<div style="flex:1;min-width:0">${o.content || ""}</div></div>`;
    const foot =
      o.stats || o.gold != null || o.footer
        ? `<div class="gu-foot">${(o.stats || []).map(([i, v]) => this.stat(i, v)).join("")}<div class="gu-sp"></div>${o.footer ? `<div class="gu-sub">${esc(o.footer)}</div>` : ""}${o.gold != null ? this.coin(o.gold) : ""}</div>`
        : "";
    return `<!DOCTYPE html><html lang="id"><head><meta charset="UTF-8"><style>${this.css(o.theme, o.width || 960)}</style></head><body><div class="gu-frame">${head}${body}${foot}</div></body></html>`;
  }
}

const gameUi = new GameUiService();
const frame = gameUi.frame;
const grid = gameUi.grid;
const list = gameUi.list;
const slot = gameUi.slot;
const css = gameUi.css;

export { frame, grid, list, slot, css, THEMES };
export { gameUi };
