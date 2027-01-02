import { autobind } from "@/helper/autobind.js";
import { render as htmlFile } from "@data/html/index.js";
// Template tampilan game RPG (bingkai oranye/kayu, lencana level heksagon, tab, kisi slot item, bar status, koin).
// Murni HTML+CSS (tanpa gambar luar) agar bisa dirender html2img maupun Chromium lokal.
// Tema: "dark" (panel gelap bingkai oranye), "parchment" (perkamen cokelat), "wood" (papan kayu).

// kartu modern: latar bersih, garis tipis, sudut lembut (nama tema lama dipertahankan)
const THEMES = {
  dark: {
    bg: "radial-gradient(120% 90% at 0% 0%,#2a2560 0%,#090b16 60%)",
    frame: "rgba(255,255,255,.13)",
    frame2: "rgba(255,255,255,.10)",
    panel: "linear-gradient(160deg,#1a1e36,#11142a)",
    slot: "rgba(255,255,255,.05)",
    slotLine: "rgba(255,255,255,.10)",
    ink: "#f4f5fb",
    sub: "#9aa3c7",
    accent: "#8b7cf6",
    tab: "linear-gradient(135deg,#8b7cf6,#38bdf8)",
    tabOff: "rgba(255,255,255,.06)",
    tabInk: "#c7cbe6"
  },
  parchment: {
    bg: "radial-gradient(120% 90% at 0% 0%,#e4e1ff 0%,#eef0f7 60%)",
    frame: "rgba(30,35,70,.10)",
    frame2: "rgba(30,35,70,.10)",
    panel: "#ffffff",
    slot: "#f4f5fb",
    slotLine: "rgba(30,35,70,.10)",
    ink: "#1c2140",
    sub: "#6b7196",
    accent: "#6d5ce7",
    tab: "linear-gradient(135deg,#6d5ce7,#0ea5e9)",
    tabOff: "#f1f2f9",
    tabInk: "#565c80"
  },
  wood: {
    bg: "radial-gradient(120% 90% at 100% 0%,#0f4c5c 0%,#08111a 60%)",
    frame: "rgba(255,255,255,.13)",
    frame2: "rgba(255,255,255,.10)",
    panel: "linear-gradient(160deg,#13263a,#0c1a29)",
    slot: "rgba(255,255,255,.05)",
    slotLine: "rgba(255,255,255,.10)",
    ink: "#f2f8fb",
    sub: "#93aec2",
    accent: "#14b8a6",
    tab: "linear-gradient(135deg,#14b8a6,#3b82f6)",
    tabOff: "rgba(255,255,255,.06)",
    tabInk: "#c3d6e4"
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
body{width:${width}px;background:${t.bg};font-family:'Nunito','Segoe UI',Arial,sans-serif;color:${t.ink};padding:22px}
.gu-frame{position:relative;border-radius:30px;padding:22px;background:${t.panel};border:1px solid ${t.frame};box-shadow:0 18px 40px rgba(0,0,0,.28)}
.gu-head{display:flex;align-items:center;gap:16px;margin-bottom:18px;padding-bottom:16px;border-bottom:1px solid ${t.slotLine}}
.gu-title{font-size:28px;font-weight:900;color:${t.ink}}
.gu-sub{font-size:14px;color:${t.sub};font-weight:700}
.gu-badge{width:64px;height:64px;flex:none;border-radius:20px;display:flex;align-items:center;justify-content:center;font-size:28px;font-weight:900;color:#fff;background:${t.tab}}
.gu-bars{flex:1;display:flex;flex-direction:column;gap:8px}
.gu-bar{height:14px;border-radius:999px;background:rgba(127,135,170,.22);overflow:hidden;position:relative}
.gu-bar i{display:block;height:100%;border-radius:999px}
.gu-bar b{position:absolute;right:8px;top:-1px;font-size:11px;color:#fff;text-shadow:0 1px 2px #000a}
.gu-body{display:flex;gap:16px}
.gu-tabs{width:200px;flex:none;display:flex;flex-direction:column;gap:10px}
.gu-tab{padding:14px 12px;border-radius:16px;text-align:center;font-weight:900;font-size:18px;background:${t.tabOff};color:${t.tabInk};border:1px solid ${t.slotLine}}
.gu-tab.on{color:#fff;background:${t.tab};border-color:transparent}
.gu-tab small{display:block;font-size:12px;font-weight:700;opacity:.85}
.gu-grid{flex:1;display:grid;grid-template-columns:repeat(var(--cols,6),1fr);gap:12px}
.gu-slot{position:relative;aspect-ratio:1;border-radius:18px;background:${t.slot};border:1px solid ${t.slotLine};display:flex;flex-direction:column;align-items:center;justify-content:center}
.gu-slot.empty{opacity:.4}
.gu-ico{font-size:42px;line-height:1}
.gu-nm{font-size:11px;font-weight:700;color:${t.ink};margin-top:6px;text-align:center;line-height:1.15;max-width:90%}
.gu-qty,.gu-price{position:absolute;top:6px;font-size:11px;font-weight:900;padding:1px 8px;border-radius:999px;background:rgba(10,12,24,.72);color:#ffd76a}
.gu-qty{right:6px}
.gu-price{left:6px}
.gu-rare-1{border:2px solid #4da3ff}.gu-rare-2{border:2px solid #b45cff}.gu-rare-3{border:2px solid #ff6b6b}.gu-rare-4{border:2px solid #f5c451}
.gu-foot{display:flex;align-items:center;gap:10px;margin-top:18px;padding-top:16px;border-top:1px solid ${t.slotLine}}
.gu-stat,.gu-coin{display:flex;align-items:center;gap:8px;font-size:19px;font-weight:900;color:${t.ink};background:${t.slot};border:1px solid ${t.slotLine};border-radius:999px;padding:6px 16px}
.gu-sp{flex:1}
.gu-coin i{width:22px;height:22px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff2a8,#f2b21a 65%,#b9780a);display:inline-block}
.gu-list{display:flex;flex-direction:column;gap:10px}
.gu-row{display:flex;align-items:center;gap:14px;padding:12px 16px;border-radius:18px;background:${t.slot};border:1px solid ${t.slotLine}}
.gu-row .gu-ico{font-size:32px}
.gu-row .gu-rn{font-size:18px;font-weight:900;color:${t.ink};flex:1}
.gu-row .gu-rd{font-size:13px;color:${t.sub};font-weight:700}
.gu-row .gu-rv{font-size:17px;font-weight:900;color:#fff;background:${t.tab};padding:4px 14px;border-radius:999px}
.gu-rank{width:38px;height:38px;border-radius:12px;background:${t.tab};color:#fff;display:flex;align-items:center;justify-content:center;font-size:18px;font-weight:900}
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
    return htmlFile("lain/index", { o, head, body, foot, __this: this });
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
