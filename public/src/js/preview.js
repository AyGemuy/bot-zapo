// Pratinjau tampilan bot (teks / pohon / menu / log) mengikuti tema, font & tema konsol AKTIF.
// Dipasang di elemen #pv; menyegarkan diri setelah pengaturan disimpan (event "st:saved").
(() => {
  const KINDS = [
    ["text", "Teks"],
    ["tree", "Pohon"],
    ["menu", "Menu"],
    ["log", "Log"]
  ];
  let host = null,
    kind = "text";
  try {
    kind = localStorage.getItem("pv-kind") || "text";
  } catch {}

  const fmt = t =>
    esc(t)
      .replace(/```([\s\S]*?)```/g, "<code>$1</code>")
      .replace(/`([^`\n]+)`/g, "<code>$1</code>")
      .replace(/\*([^*\n]+)\*/g, "<b>$1</b>")
      .replace(/_([^_\n]+)_/g, "<i>$1</i>")
      .replace(/\n/g, "<br>");

  // warna xterm-256 → hex (untuk pratinjau log)
  function x256(n) {
    n = Number(n);
    const base = ["#000", "#c00", "#0a0", "#c90", "#36f", "#c3c", "#0bb", "#ccc", "#777", "#f55", "#5f5", "#ff5", "#58f", "#f5f", "#5ff", "#fff"];
    if (n < 16) return base[n] || "#ccc";
    if (n >= 232) {
      const v = 8 + (n - 232) * 10;
      return `rgb(${v},${v},${v})`;
    }
    n -= 16;
    const l = [0, 95, 135, 175, 215, 255];
    return `rgb(${l[Math.floor(n / 36)]},${l[Math.floor(n / 6) % 6]},${l[n % 6]})`;
  }

  function logHtml(d) {
    const p = d.console.palette || {};
    const col = lvl => x256(p[{ info: "cyan", ok: "green", warn: "yellow", error: "red" }[lvl]] ?? 7);
    const g = d.console.grad || [];
    const grad = s =>
      [...s]
        .map((ch, i) => `<span style="color:${x256(g[Math.floor((i / s.length) * g.length)] ?? 7)}">${esc(ch)}</span>`)
        .join("");
    const rows = d.lines
      .map(([lvl, tag, msg]) => {
        const c = col(lvl);
        const badge = d.console.chip
          ? `<span class="pv-chip" style="background:${c}">${esc(tag)}</span>`
          : `<span style="color:${c}">[${esc(tag)}]</span>`;
        return `<div>${grad("12:00:0" + (1 + d.lines.findIndex(l => l[1] === tag)))} <span class="pv-sep">│</span> ${badge} ${esc(msg)}</div>`;
      })
      .join("");
    return `<div class="pv-log">${rows}</div><div class="mut small">Tema konsol: ${esc(d.console.name)}</div>`;
  }

  async function draw() {
    const body = host.querySelector("[data-pv-body]");
    body.innerHTML = '<div class="mut">Memuat…</div>';
    try {
      const d = await api(`/api/preview?kind=${kind}`);
      body.innerHTML =
        d.kind === "log"
          ? logHtml(d)
          : `<div class="wa-bubble pv-bubble">${fmt(d.text)}${
              d.footer ? `<div class="wa-foot">${esc(d.footer)}</div>` : ""
            }</div><div class="mut small">Tema: ${esc(d.themeName)} • Font: ${esc(d.font)}</div>`;
    } catch (e) {
      body.innerHTML = `<div class="mut">Pratinjau gagal: ${esc(e.message)}</div>`;
    }
  }

  function mount(el) {
    host = el;
    el.innerHTML = `<section class="card kc glass pv-card">
      <header class="kc-head"><span class="kc-ico"><i data-ico="eye"></i></span>
        <div class="kc-titles"><h3>Pratinjau</h3><small>Tampilan di WhatsApp / konsol sesuai pengaturan</small></div></header>
      <div class="kc-body">
        <div class="seg pv-seg" role="tablist">${KINDS.map(([k, n]) => `<button type="button" role="tab" data-k="${k}" class="${k === kind ? "on" : ""}">${n}</button>`).join("")}</div>
        <div data-pv-body class="pv-body"></div>
      </div></section>`;
    el.querySelectorAll("[data-k]").forEach(b => {
      b.onclick = () => {
        kind = b.dataset.k;
        try {
          localStorage.setItem("pv-kind", kind);
        } catch {}
        el.querySelectorAll("[data-k]").forEach(x => x.classList.toggle("on", x === b));
        draw();
      };
    });
    draw();
  }

  window.Pv = { mount, refresh: () => host && draw() };
  window.addEventListener("st:saved", () => window.Pv.refresh());
  const el = document.getElementById("pv");
  if (el) mount(el);
})();
