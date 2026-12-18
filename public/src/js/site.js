// Pembantu bersama halaman publik (docs/playground/paste/404): nav, fetch, escape, highlight, toast.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s =>
    String(s ?? "").replace(
      /[&<>"']/g,
      c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]
    );
  const ICON = {
    folder:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h7l2 2h9v11H3z"/></svg>',
    file: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h8l5 5v13H6zM14 3v5h5M9 13h7M9 17h7"/></svg>',
    grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/></svg>',
    list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>'
  };
  const store = {
    get(k, d) {
      try {
        return localStorage.getItem(k) ?? d;
      } catch {
        return d;
      }
    },
    set(k, v) {
      try {
        localStorage.setItem(k, v);
      } catch {}
    }
  };
  async function req(url, { method = "GET", body } = {}) {
    const r = await fetch(url, {
      method,
      headers: {
        ...(body ? { "Content-Type": "application/json" } : {}),
        ...(method !== "GET" ? { "X-Requested-With": "webui" } : {})
      },
      body: body ? JSON.stringify(body) : undefined
    });
    let d = {};
    try {
      d = await r.json();
    } catch {}
    if (!r.ok) throw Object.assign(new Error(d.error || `HTTP ${r.status}`), { status: r.status });
    return d;
  }
  let sessionP;
  const session = () =>
    (sessionP ??= req("/api/site/session").catch(() => ({
      authed: false,
      brand: "Bot Dashboard"
    })));
  function toast(msg) {
    const t = document.createElement("div");
    t.className = "st-toast";
    t.textContent = msg;
    document.body.append(t);
    setTimeout(() => t.remove(), 1800);
  }
  async function copy(text, msg = "Disalin") {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const a = document.createElement("textarea");
      a.value = text;
      document.body.append(a);
      a.select();
      document.execCommand("copy");
      a.remove();
    }
    toast(msg);
  }
  async function nav(active) {
    const s = await session();
    const L = [
      ["/docs", "Docs", "docs"],
      ["/playground", "Playground", "play"],
      ["/paste", "Paste", "paste"],
      ["/", s.authed ? "Dashboard" : "Masuk", "dash"]
    ];
    const el = $("#nav");
    if (!el) return;
    el.innerHTML = `<div class="st-nav-in"><a class="st-brand" href="/docs"><i>⌘</i><span>${esc(s.brand)}</span></a>
    <nav class="st-links">${L.map(([h, t, k]) => `<a href="${s.authed || k !== "dash" ? h : "/login"}" class="${k === active ? "on" : ""}">${t}</a>`).join("")}</nav></div>`;
  }
  /* highlight ringan (tanpa pustaka) */
  const KW = new Set(
    "const let var function return if else for while import from export default class new async await def print try catch throw true false null undefined None True False echo fi then do done in of switch case break continue public private static void int string package use fn struct impl select from where insert update delete SELECT FROM WHERE INSERT UPDATE DELETE".split(
      " "
    )
  );
  function highlight(code, lang = "text") {
    if (lang === "text" || lang === "markdown") return esc(code);
    const re =
      lang === "html" || lang === "css"
        ? /(<!--[\s\S]*?-->|\/\*[\s\S]*?\*\/)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*')|(\b\d+(?:\.\d+)?\b)|([A-Za-z_][\w-]*)|([\s\S])/g
        : /(\/\*[\s\S]*?\*\/|\/\/[^\n]*|#[^\n]*|--\s[^\n]*)|("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_$][\w$]*)|([\s\S])/g;
    let out = "";
    let m;
    while ((m = re.exec(code))) {
      if (m[1]) out += `<span class="tk-com">${esc(m[1])}</span>`;
      else if (m[2]) {
        const key = lang === "json" && code[m.index + m[2].length] === ":";
        out += `<span class="${key ? "tk-key" : "tk-str"}">${esc(m[2])}</span>`;
      } else if (m[3]) out += `<span class="tk-num">${m[3]}</span>`;
      else if (m[4]) out += KW.has(m[4]) ? `<span class="tk-kw">${m[4]}</span>` : esc(m[4]);
      else out += esc(m[5]);
    }
    return out;
  }
  /** Blok kode bernomor baris; baris dapat disorot lewat #L5 atau #L5-L9. */
  function codeBlock(code, lang) {
    const lines = String(code).split("\n");
    const html = highlight(code, lang).split("\n");
    return `<div class="st-code"><div class="ln">${lines.map((_, i) => `<a href="#L${i + 1}" id="L${i + 1}">${i + 1}</a>`).join("")}</div><div class="src">${html.map((l, i) => `<div data-l="${i + 1}">${l || " "}</div>`).join("")}</div></div>`;
  }
  function markLines(root) {
    const m = /^#L(\d+)(?:-L?(\d+))?$/.exec(location.hash);
    $$(".src div.hl", root).forEach(d => d.classList.remove("hl"));
    if (!m) return;
    const a = +m[1];
    const b = +(m[2] || m[1]);
    $$(".src div", root).forEach(d => {
      const n = +d.dataset.l;
      if (n >= a && n <= b) d.classList.add("hl");
    });
    $(`.src div[data-l="${a}"]`, root)?.scrollIntoView({ block: "center" });
  }
  function fmtBytes(n) {
    return n < 1024
      ? `${n} B`
      : n < 1048576
        ? `${(n / 1024).toFixed(1)} KB`
        : `${(n / 1048576).toFixed(1)} MB`;
  }
  window.St = {
    $,
    $$,
    esc,
    ICON,
    store,
    req,
    session,
    toast,
    copy,
    nav,
    highlight,
    codeBlock,
    markLines,
    fmtBytes
  };
})();
