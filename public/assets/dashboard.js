// Dashboard: kartu dibuat sekali, lalu hanya nilainya yang diperbarui (angka naik, bar mulus) — tidak ada render ulang yang memicu animasi masuk lagi.
const K = k => $(`[data-k="${k}"]`);
const setK = (k, v) => {
  const e = K(k);
  if (e && e.textContent !== String(v)) e.textContent = v;
};
let built = false;
function build() {
  const parts = [
    kc({
      i: "wifi",
      t: "Koneksi",
      s: "Status WhatsApp",
      body: `<div class="big" data-k="conn">—</div><div class="row"><span class="badge" data-k="connBadge">…</span><span class="small mut" data-k="reason"></span></div><p class="small" data-k="acct"></p>`
    }),
    kc({
      i: "clock",
      t: "Uptime",
      s: "Sejak proses start",
      body: `<div class="big" data-k="uptime">—</div><p class="small" data-k="node"></p>`
    }),
    kc({
      i: "cpu",
      t: "Memori",
      s: "RSS proses",
      body: `<div class="big" data-k="mem">—</div><div class="bar"><div data-k="memBar" style="width:0"></div></div><p class="small" data-k="memSub"></p>`
    }),
    kc({
      i: "database",
      t: "Data",
      s: "Isi database bot",
      body: `<div class="stat-row"><div><div class="big" data-k="users">0</div><span class="small mut">user</span></div><div><div class="big" data-k="groups">0</div><span class="small mut">grup</span></div><div><div class="big" data-k="cmds">0</div><span class="small mut">perintah</span></div></div>`
    }),
    kc({
      i: "bot",
      t: "Jadibot",
      s: "Sub-bot online",
      body: `<div class="big" data-k="jadi">—</div><p class="small">online / terdaftar · <a href="/jadibot" style="color:var(--a2)">kelola</a></p>`
    }),
    kc({
      i: "zap",
      t: "Mesin",
      s: "zapo-js",
      body: `<div class="big" data-k="engine">—</div><p class="small" data-k="engineSub"></p>`
    }),
    kc({
      i: "link",
      t: "Web",
      s: "Dashboard HTTP",
      body: `<div class="big" data-k="web">—</div><p class="small" data-k="webSub"></p>`
    })
  ];
  $("#cards").innerHTML =
    `<div class="sec-title">Ringkasan</div><div class="grid kpi">${parts.slice(0, 4).join("")}</div>` +
    `<div class="sec-title">Sistem</div><div class="grid kpi">${parts.slice(4).join("")}</div>`;
  built = true;
}
async function load() {
  const s = await api("/api/status");
  if (!built) build();
  const c = s.connection,
    ok = c.status === "open";
  const b = K("connBadge");
  if (b) b.className = `badge ${ok ? "b-ok" : "b-warn"}`;
  setK("conn", ok ? "Online" : c.status);
  setK("connBadge", c.status);
  setK("reason", c.reason || "");
  setK(
    "acct",
    s.user
      ? "Akun: " + s.user.id
      : s.registered === false
        ? "Belum login — buka halaman Start & Pairing"
        : ""
  );
  setK("uptime", fmtDur(s.uptimeSec));
  setK("node", `Node ${s.system.node} · PID ${s.system.pid}`);
  setK("mem", fmtBytes(s.memory.rss));
  const mb = K("memBar");
  if (mb)
    mb.style.width = Math.min(100, Math.round((s.memory.rss / s.memory.systemTotal) * 100)) + "%";
  setK(
    "memSub",
    `Heap ${fmtBytes(s.memory.heapUsed)} / ${fmtBytes(s.memory.heapTotal)} · RAM sistem ${fmtBytes(s.memory.systemFree)} bebas`
  );
  countTo(K("users"), s.counts.users);
  countTo(K("groups"), s.counts.groups);
  countTo(K("cmds"), s.counts.commands);
  setK("jadi", `${s.counts.jadibotOnline}/${s.counts.jadibot}`);
  setK("engine", `v${s.zapo.version}`);
  setK(
    "engineSub",
    `VoIP: ${s.zapo.voip ? "aktif" : "nonaktif"} · ${s.system.platform} · ${s.system.cpus} CPU · load ${s.load.map(x => x.toFixed(2)).join(" ")}`
  );
  setK("web", s.web ? ":" + s.web.port : "—");
  setK("webSub", s.web ? s.web.host : "");
  const l = await api("/api/logs?limit=12");
  const t = $("#tail");
  t.innerHTML = l.logs
    .map(
      e =>
        `<div class="l-${e.level}"><span class="t">${new Date(e.ts).toLocaleTimeString("id-ID", { hour12: false })}</span>${ansiToHtml(e.raw)}</div>`
    )
    .join("");
  t.scrollTop = t.scrollHeight;
}
// ---- komposer: semua jenis pesan ----
const syncType = () => {
  const t = $("#stype").value;
  $("#stBadge").textContent = t;
  $$("[data-for]").forEach(el => {
    el.style.display = el.dataset.for.split(" ").includes(t) ? "" : "none";
  });
  $("#textLbl").textContent = ["text", "auto"].includes(t)
    ? "TEKS / CAPTION"
    : "CAPTION (opsional)";
};
$("#stype").onchange = syncType;
syncType();
const readFile = f =>
  new Promise((ok, no) => {
    const r = new FileReader();
    r.onload = () => ok(r.result);
    r.onerror = () => no(new Error("Gagal membaca file"));
    r.readAsDataURL(f);
  });
$("#sendf").addEventListener("submit", async e => {
  e.preventDefault();
  const type = $("#stype").value,
    body = { to: $("#to").value, type, text: $("#text").value };
  const btn = $("#sendBtn");
  btn.disabled = true;
  try {
    const f = $("#sfile").files[0];
    if (f) {
      if (f.size > 34 * 1048576) throw new Error("File terlalu besar (maks ±34 MB)");
      body.dataUrl = await readFile(f);
      body.fileName = f.name;
      if (f.type) body.mimetype = f.type;
    } else if ($("#surl").value.trim()) body.url = $("#surl").value.trim();
    if ($("#svo").checked) body.viewOnce = true;
    if (type === "sticker") body.sticker = true;
    if (type === "location")
      Object.assign(body, {
        latitude: $("#slat").value,
        longitude: $("#slng").value,
        name: $("#sname").value
      });
    if (type === "contact") body.contacts = [{ name: $("#cname").value, number: $("#cnum").value }];
    if (type === "poll")
      body.poll = {
        name: $("#pname").value,
        options: $("#popts")
          .value.split("\n")
          .map(x => x.trim())
          .filter(Boolean)
      };
    if (type === "react") body.react = { id: $("#rid").value, emoji: $("#remo").value };
    if (type === "raw") {
      try {
        body.raw = JSON.parse($("#rawj").value);
      } catch {
        throw new Error("JSON raw tidak valid");
      }
    }
    const r = await api("/api/send", { method: "POST", body });
    toast(`Terkirim (${r.type})`, "ok");
    $("#text").value = "";
    $("#sfile").value = "";
    $("#surl").value = "";
  } catch (err) {
    toast(err.message, "err");
  } finally {
    btn.disabled = false;
  }
});
$("#reconnect").onclick = () =>
  run(() => api("/api/session/reconnect", { method: "POST", body: {} }), "Menghubungkan ulang…");
load().catch(() => {});
setInterval(() => load().catch(() => {}), 5000);
