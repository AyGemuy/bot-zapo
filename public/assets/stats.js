// Stats: grafik SVG hidup (riwayat server 15 menit + sampel baru tiap 5 dtk).
const lat = []; // latensi sisi klien (ms)
const MB = 1048576;
const NS = "http://www.w3.org/2000/svg";
function chart(el, series, { min = 0, max, fmt = v => v.toFixed(0), stack = false } = {}) {
  const W = 600,
    H = 150,
    P = { l: 34, r: 8, t: 8, b: 8 };
  const n = Math.max(...series.map(s => s.data.length), 2);
  let hi = max ?? Math.max(1, ...series.flatMap(s => s.data)) * 1.15;
  if (hi <= min) hi = min + 1;
  const x = i => P.l + (i / (n - 1)) * (W - P.l - P.r),
    y = v => P.t + (1 - (v - min) / (hi - min)) * (H - P.t - P.b);
  const path = d =>
    d
      .map((v, i) => {
        const X = x(i + (n - d.length)),
          Y = y(v);
        if (i === 0) return `M${X},${Y}`;
        const px = x(i - 1 + (n - d.length)),
          py = y(d[i - 1]),
          cx = (px + X) / 2;
        return `C${cx},${py} ${cx},${Y} ${X},${Y}`;
      })
      .join("");
  const id = "g" + Math.random().toString(36).slice(2, 7);
  let g = `<defs>${series.map((s, i) => `<linearGradient id="${id}${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s.color}" stop-opacity=".38"/><stop offset="1" stop-color="${s.color}" stop-opacity="0"/></linearGradient>`).join("")}</defs>`;
  for (let k = 0; k <= 3; k++) {
    const v = min + ((hi - min) * k) / 3,
      Y = y(v);
    g += `<line class="grid-l" x1="${P.l}" x2="${W - P.r}" y1="${Y}" y2="${Y}"/><text class="lbl" x="${P.l - 6}" y="${Y + 3}" text-anchor="end">${fmt(v)}</text>`;
  }
  series.forEach((s, i) => {
    if (!s.data.length) return;
    const d = path(s.data),
      x0 = x(n - s.data.length),
      x1 = x(n - 1);
    if (s.fill !== false)
      g += `<path d="${d} L${x1},${y(min)} L${x0},${y(min)} Z" fill="url(#${id}${i})"/>`;
    g += `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="filter:drop-shadow(0 0 6px ${s.color})"/>`;
  });
  g += `<line id="${id}v" y1="${P.t}" y2="${H - P.b}" stroke="var(--muted)" stroke-dasharray="3 4" opacity="0"/>`;
  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img">${g}</svg><div class="tt" style="position:absolute;pointer-events:none;opacity:0;padding:6px 10px;border-radius:12px;background:var(--dock-bg);border:1px solid var(--dock-border);font:600 11px var(--font-mono);white-space:nowrap;transform:translate(-50%,-110%);top:0"></div>`;
  const tt = $(".tt", el),
    vl = el.querySelector(`#${id}v`);
  el.onpointermove = e => {
    const r = el.getBoundingClientRect(),
      fx = (e.clientX - r.left) / r.width,
      i = Math.round(((fx * W - P.l) / (W - P.l - P.r)) * (n - 1));
    if (i < 0 || i > n - 1) return;
    vl.setAttribute("x1", x(i));
    vl.setAttribute("x2", x(i));
    vl.setAttribute("opacity", ".7");
    tt.innerHTML = series
      .map(s => {
        const v = s.data[i - (n - s.data.length)];
        return v == null
          ? ""
          : `<span style="color:${s.color}">●</span> ${esc(s.name)} ${esc(fmt(v))}`;
      })
      .filter(Boolean)
      .join("<br>");
    tt.style.left = `${Math.min(Math.max(fx * 100, 12), 88)}%`;
    tt.style.top = `${(y(Math.max(...series.map(s => s.data[i - (n - s.data.length)] ?? min))) / H) * 100}%`;
    tt.style.opacity = 1;
  };
  el.onpointerleave = () => {
    tt.style.opacity = 0;
    vl.setAttribute("opacity", "0");
  };
}

let built = false;
const K = k => $(`[data-k="${k}"]`);
function build() {
  const tile = (k, t, i, extra = "") =>
    kc({ i, t, body: `<div class="kpi"><div class="big" data-k="${k}">—</div>${extra}</div>` });
  $("#kpis").innerHTML =
    tile("up", "Uptime", "clock") +
    tile(
      "rss",
      "RAM (RSS)",
      "hdd",
      `<div class="bar"><div data-k="rssBar" style="width:0"></div></div>`
    ) +
    tile("cpu", "CPU proses", "cpu") +
    tile("load", "Load 1m", "activity") +
    tile("users", "User", "user") +
    tile("groups", "Grup", "users") +
    tile("cmds", "Perintah", "command") +
    tile("errs", "Error (sesi ini)", "alert");
  $("#kpis").insertAdjacentHTML(
    "afterend",
    kc({
      i: "cpu",
      t: "Sistem",
      s: "database · sesi · panggilan · login",
      body: '<div class="sys-grid" id="sysGrid"></div>'
    })
  );
  built = true;
}
const pill = (txt, tone) => `<span class="pill ${tone || ""}">${esc(txt)}</span>`;
function renderSys(st) {
  const dbm = st.db?.mode,
    dbTxt =
      dbm === "online"
        ? "Turso online"
        : dbm === "offline"
          ? "Turso offline · lokal"
          : "SQLite lokal";
  const rows = [
    [
      "Database",
      pill(dbTxt, dbm === "online" ? "ok" : dbm === "offline" ? "warn" : ""),
      st.db?.pending ? "menunggu sinkron ke Turso" : "tersinkron"
    ],
    [
      "Sesi WhatsApp",
      pill(st.registered ? "Tersimpan" : "Belum ada", st.registered ? "ok" : "warn"),
      st.user ? esc(String(st.user.id).split(":")[0].split("@")[0]) : "—"
    ],
    [
      "Koneksi",
      pill(st.connection?.status || "—", st.connection?.status === "open" ? "ok" : "warn"),
      st.connection?.reason ? esc(st.connection.reason) : "stabil"
    ],
    [
      "Anti-call",
      pill(st.calls?.anticall ? "Aktif" : "Mati", st.calls?.anticall ? "ok" : ""),
      st.calls?.block ? "blokir penelpon" : "tanpa blokir · sesi aman"
    ],
    [
      "VoIP",
      pill(st.zapo?.voip ? "Aktif" : "Nonaktif", st.zapo?.voip ? "ok" : ""),
      `zapo ${esc(st.zapo?.version || "")}`
    ],
    [
      "Login dashboard",
      pill(st.login?.numberSet ? "Nomor bot" : "Belum diatur", st.login?.numberSet ? "ok" : "warn"),
      `auto-login: ${esc(st.login?.autoLogin || "")}`
    ],
    [
      "Runtime",
      pill(st.system?.node || "—"),
      esc(
        `${st.system?.platform || ""} · ${st.system?.cpus || 1} CPU · pid ${st.system?.pid || ""}`
      )
    ]
  ];
  const html = rows
    .map(
      ([l, p, sub]) =>
        `<div class="sys-it"><span class="sys-l">${esc(l)}</span>${p}<span class="sys-s">${sub}</span></div>`
    )
    .join("");
  const g = $("#sysGrid");
  if (g && g.innerHTML !== html) g.innerHTML = html;
}
const setK = (k, v) => {
  const e = K(k);
  if (e && e.textContent !== String(v)) e.textContent = v;
};

async function load() {
  const t0 = performance.now();
  const d = await api("/api/stats");
  lat.push(Math.round(performance.now() - t0));
  if (lat.length > 60) lat.shift();
  if (!built) build();
  const h = d.history,
    st = d.status,
    last = h[h.length - 1] || {};
  setK("up", fmtDur(st.uptimeSec));
  setK("rss", fmtBytes(last.rss || st.memory.rss));
  const rb = K("rssBar");
  if (rb)
    rb.style.width =
      Math.min(100, Math.round(((last.rss || st.memory.rss) / st.memory.systemTotal) * 100)) + "%";
  setK("cpu", (last.cpu ?? 0).toFixed(1) + "%");
  setK("load", (last.load ?? st.load[0]).toFixed(2));
  countTo(K("users"), st.counts.users);
  countTo(K("groups"), st.counts.groups);
  countTo(K("cmds"), st.counts.commands);
  countTo(K("errs"), d.logTotals.error);
  renderSys(st);
  const C = window.WB_THEME.colors();
  chart(
    $("#cMem"),
    [
      { name: "RSS", color: C.a2, data: h.map(p => p.rss / MB) },
      { name: "Heap", color: C.a3, data: h.map(p => p.heap / MB) }
    ],
    { fmt: v => v.toFixed(0) + "M" }
  );
  chart(
    $("#cCpu"),
    [
      { name: "CPU", color: C.a1, data: h.map(p => p.cpu) },
      { name: "Load", color: C.a3, data: h.map(p => p.load * 20), fill: false }
    ],
    { max: 100, fmt: v => v.toFixed(0) + "%" }
  );
  chart($("#cLat"), [{ name: "ms", color: C.a2, data: lat.slice() }], {
    fmt: v => v.toFixed(0) + "ms"
  });
  chart(
    $("#cLog"),
    [
      { name: "info/ok", color: C.a2, data: h.map(p => (p.logs.info || 0) + (p.logs.ok || 0)) },
      { name: "warn", color: "#fbbf24", data: h.map(p => p.logs.warn || 0), fill: false },
      { name: "error", color: "#f87171", data: h.map(p => p.logs.error || 0), fill: false }
    ],
    { fmt: v => v.toFixed(0) }
  );
  $("#bMem").textContent = fmtBytes(last.rss || st.memory.rss);
  $("#bCpu").textContent = (last.cpu ?? 0).toFixed(1) + "%";
  $("#bLat").textContent = lat[lat.length - 1] + " ms";
  $("#bLog").textContent =
    `${h.reduce((a, p) => a + (p.logs.info || 0) + (p.logs.ok || 0) + (p.logs.warn || 0) + (p.logs.error || 0), 0)} baris`;
}
load().catch(() => {});
setInterval(() => load().catch(() => {}), 5000);
addEventListener("wb:theme", () => load().catch(() => {}));
