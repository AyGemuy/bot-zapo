const fmtAgo = t => {
  const s = Math.floor((Date.now() - t) / 1e3);
  return s < 60
    ? `${s} dtk lalu`
    : s < 3600
      ? `${Math.floor(s / 60)} mnt lalu`
      : s < 86400
        ? `${Math.floor(s / 3600)} jam lalu`
        : `${Math.floor(s / 86400)} hari lalu`;
};
let data = { items: [], stats: {} };
const who = m => m.pushName || String(m.sender || "").split("@")[0];
function kpi() {
  const s = data.stats;
  $("#kpi").innerHTML = [
    ["Status", s.enabled ? "Aktif" : "Mati", "Tangkap otomatis View Once"],
    ["Media", s.count ?? 0, `${fmtBytes(s.bytes)} terpakai`],
    ["Store pesan", s.messages ?? 0, "Pesan mentah di disk"],
    [
      "Batas",
      `${s.limits?.maxItems ?? "—"} item`,
      `${s.limits?.maxMB ?? "—"} MB · ${s.limits?.ttlDays ?? "—"} hari`
    ]
  ]
    .map(
      ([t, v, d]) =>
        `<div class="card glass"><div class="kc-body"><small class="mut">${esc(t)}</small><div class="big">${esc(v)}</div><p class="small mut">${esc(d)}</p></div></div>`
    )
    .join("");
}
function render() {
  const q = $("#q").value.toLowerCase(),
    f = $("#flt").value;
  const list = data.items.filter(
    m =>
      (!f || m.type === f) &&
      (!q || `${who(m)} ${m.caption} ${m.chat} ${m.sender}`.toLowerCase().includes(q))
  );
  $("#cnt").textContent = `${list.length} / ${data.items.length}`;
  const box = $("#items");
  box.innerHTML = list.length
    ? ""
    : `<div class="empty" style="grid-column:1/-1">Belum ada View Once tersimpan. Kirim satu foto/video sekali-lihat ke bot untuk mencoba.</div>`;
  for (const m of list) {
    const url = `/api/vault/${encodeURIComponent(m.id)}/file`;
    const el = document.createElement("div");
    el.className = "vi";
    const pv = document.createElement("div");
    pv.className = "pv";
    if (m.type === "image") pv.innerHTML = `<img loading="lazy" src="${url}" alt="">`;
    else if (m.type === "video")
      pv.innerHTML = `<video preload="metadata" muted src="${url}#t=0.1"></video>`;
    else pv.innerHTML = `<audio controls preload="none" src="${url}"></audio>`;
    if (m.type !== "audio") pv.onclick = () => lightbox(m, url);
    el.appendChild(pv);
    const mt = document.createElement("div");
    mt.className = "mt";
    mt.innerHTML = `<b>${esc(who(m))}</b><span class="mut">${esc(m.type)} · ${fmtBytes(m.size)}${m.seconds ? ` · ${m.seconds}s` : ""} · ${fmtAgo(m.time)}</span>${m.caption ? `<span class="small">${esc(m.caption.slice(0, 80))}</span>` : ""}<span class="mut small">${esc(String(m.chat).endsWith("@g.us") ? "grup" : "pribadi")} · ${esc(m.id.slice(0, 12))}…</span>`;
    el.appendChild(mt);
    const ac = document.createElement("div");
    ac.className = "ac";
    ac.innerHTML = `<a class="btn sm" href="${url}?download=1">${ico("download")}Unduh</a><button class="btn sm" data-a="id">${ico("copy")}ID</button><button class="btn sm dng" data-a="del">${ico("trash")}</button>`;
    ac.querySelector('[data-a="id"]').onclick = () =>
      navigator.clipboard?.writeText(m.id).then(() => toast("ID disalin", "ok"));
    ac.querySelector('[data-a="del"]').onclick = async () => {
      if (!confirm("Hapus item ini dari vault?")) return;
      const d = await run(
        () => api(`/api/vault/${encodeURIComponent(m.id)}`, { method: "DELETE" }),
        "Dihapus"
      );
      if (d) {
        data = d;
        kpi();
        render();
      }
    };
    el.appendChild(ac);
    box.appendChild(el);
  }
}
function lightbox(m, url) {
  const lb = document.createElement("div");
  lb.className = "lb";
  lb.innerHTML =
    m.type === "image"
      ? `<img src="${url}" alt="">`
      : `<video controls autoplay src="${url}"></video>`;
  lb.onclick = e => {
    if (e.target === lb) lb.remove();
  };
  document.body.appendChild(lb);
}
async function load() {
  data = await api("/api/vault");
  kpi();
  render();
}
$("#q").oninput = render;
$("#flt").onchange = render;
$("#clear").onclick = async () => {
  if (!confirm("Hapus SEMUA media di vault?")) return;
  const d = await run(
    () => api("/api/vault/clear", { method: "POST", body: {} }),
    "Vault dikosongkan"
  );
  if (d) {
    data = d;
    kpi();
    render();
  }
};
$("#mget").onclick = async () => {
  const id = $("#mid").value.trim();
  if (!id) return;
  const out = $("#mout");
  try {
    const d = await api(`/api/messages/${encodeURIComponent(id)}`);
    out.textContent = JSON.stringify(d, null, 2);
  } catch (e) {
    out.textContent = e.message;
  }
  out.style.display = "block";
};
$("#mid").onkeydown = e => e.key === "Enter" && $("#mget").click();
load();
setInterval(() => document.hidden || load().catch(() => {}), 15000);
