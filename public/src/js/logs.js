// Live Log modern: chip level + hitungan, pencarian dengan sorotan, tag, auto-scroll cerdas, salin/unduh.
const box = $("#log");
let paused = false,
  es = null,
  lastId = 0,
  all = [],
  lv = "all",
  unseen = 0;
const MAX = 2000,
  counts = { error: 0, warn: 0, ok: 0, info: 0 };
const ICON = { error: "✖", warn: "▲", ok: "✔", info: "●" };
const q = () => $("#q").value.trim().toLowerCase();
const visible = e =>
  (lv === "all" || e.level === lv) && (!q() || e.text.toLowerCase().includes(q()));
const hl = s => {
  const n = q();
  if (!n) return esc(s);
  const i = s.toLowerCase().indexOf(n);
  return i < 0
    ? esc(s)
    : esc(s.slice(0, i)) +
        "<mark>" +
        esc(s.slice(i, i + n.length)) +
        "</mark>" +
        hl2(s.slice(i + n.length), n);
};
const hl2 = (s, n) => {
  const i = s.toLowerCase().indexOf(n);
  return i < 0
    ? esc(s)
    : esc(s.slice(0, i)) +
        "<mark>" +
        esc(s.slice(i, i + n.length)) +
        "</mark>" +
        hl2(s.slice(i + n.length), n);
};
function line(e) {
  const d = document.createElement("div");
  d.className = `lg-row l-${e.level}`;
  d.dataset.id = e.id;
  const lines = e.text.split("\n"),
    m = lines[0].match(/^\[\s*([A-Za-z][\w _/-]*?)\s*\]\s*(.*)$/);
  const tag = m ? `<span class="lg-tag">${esc(m[1].trim())}</span>` : "",
    head = m ? m[2] : lines[0];
  const t = new Date(e.ts)
    .toLocaleTimeString("id-ID", { hour12: false, timeZone: "Asia/Jakarta" })
    .replace(/\./g, ":");
  d.innerHTML = `<span class="lg-t">${t}</span><span class="lg-i" aria-label="${e.level}">${ICON[e.level] || "●"}</span>${tag}<span class="lg-m">${hl(head)}${lines.length > 1 ? `<pre>${hl(lines.slice(1).join("\n"))}</pre>` : ""}</span>`;
  // baris "PAIRING CODE : XXXX-XXXX" → tombol salin langsung di log
  const pc = e.text.match(/PAIRING CODE\s*:\s*([A-Z0-9-]{6,})/i);
  if (pc) {
    const b = document.createElement("button");
    b.className = "btn sm pri";
    b.type = "button";
    b.textContent = "Salin kode";
    b.style.marginLeft = "10px";
    b.onclick = () =>
      navigator.clipboard
        ?.writeText(pc[1])
        .then(() => toast("Kode disalin: " + pc[1], "ok"))
        .catch(() => toast("Salin manual: " + pc[1]));
    d.querySelector(".lg-m").appendChild(b);
  }
  return d;
}
function counters() {
  const tot = counts.error + counts.warn + counts.ok + counts.info;
  $("#c_all").textContent = tot;
  for (const k of Object.keys(counts)) $("#c_" + k).textContent = counts[k];
  $("#cnt").textContent = `${tot} baris${paused ? " · dijeda" : ""}`;
}
const stuck = () => box.scrollTop + box.clientHeight >= box.scrollHeight - 48;
const toEnd = () => {
  box.scrollTop = box.scrollHeight;
  unseen = 0;
  $("#jump").hidden = true;
};
function render() {
  box.innerHTML = "";
  const f = document.createDocumentFragment();
  const list = all.filter(visible).slice(-MAX);
  list.forEach(e => f.appendChild(line(e)));
  if (!list.length) {
    const d = document.createElement("div");
    d.className = "lg-empty";
    d.textContent = all.length ? "Tidak ada baris yang cocok dengan filter." : "Menunggu log…";
    f.appendChild(d);
  }
  box.appendChild(f);
  toEnd();
}
function add(e) {
  if (e.id <= lastId) return;
  lastId = e.id;
  all.push(e);
  if (all.length > MAX) {
    const o = all.shift();
    counts[o.level]--;
  }
  counts[e.level] = (counts[e.level] || 0) + 1;
  counters();
  if (paused || !visible(e)) return;
  box.querySelector(".lg-empty")?.remove();
  const s = stuck();
  box.appendChild(line(e));
  while (box.childElementCount > MAX) box.firstChild.remove();
  if ($("#auto").checked && s) toEnd();
  else {
    unseen++;
    $("#njump").textContent = unseen;
    $("#jump").hidden = false;
  }
}
function connect() {
  es = new EventSource(`/api/logs/stream?since=${lastId}`);
  es.onopen = () => {
    $("#st").textContent = "live";
    $("#st").className = "badge b-ok";
  };
  es.onmessage = m => {
    try {
      add(JSON.parse(m.data));
    } catch {}
  };
  es.onerror = () => {
    $("#st").textContent = "terputus — mencoba lagi…";
    $("#st").className = "badge b-warn";
  };
}
$$("#lvl .chip").forEach(
  b =>
    (b.onclick = () => {
      lv = b.dataset.lv;
      $$("#lvl .chip").forEach(x => x.classList.toggle("on", x === b));
      render();
    })
);
let qt;
$("#q").oninput = () => {
  clearTimeout(qt);
  qt = setTimeout(render, 120);
};
$("#wrap").onchange = e => box.classList.toggle("nowrap", !e.target.checked);
$("#jump").onclick = toEnd;
box.addEventListener("scroll", () => {
  if (stuck()) {
    unseen = 0;
    $("#jump").hidden = true;
  }
});
$("#pause").onclick = () => {
  paused = !paused;
  $("#pause span").textContent = paused ? "Lanjut" : "Jeda";
  $("#pause").firstElementChild.innerHTML = ico(paused ? "play" : "pause");
  counters();
  if (!paused) render();
};
const plain = () =>
  all
    .filter(visible)
    .map(e => `${new Date(e.ts).toISOString()} [${e.level}] ${e.text}`)
    .join("\n");
$("#cp").onclick = async () => {
  try {
    await navigator.clipboard.writeText(plain());
    toast("Log disalin", "ok");
  } catch {
    toast("Gagal menyalin", "err");
  }
};
box.addEventListener("click", ev => {
  const r = ev.target.closest(".lg-row");
  if (!r || getSelection().toString()) return;
  const e = all.find(x => x.id == r.dataset.id);
  if (e)
    navigator.clipboard
      ?.writeText(e.text)
      .then(() => toast("Baris disalin", "ok"))
      .catch(() => {});
});
$("#clr").onclick = () =>
  run(async () => {
    await api("/api/logs/clear", { method: "POST", body: {} });
    all = [];
    Object.keys(counts).forEach(k => (counts[k] = 0));
    counters();
    render();
  }, "Log dibersihkan");
$("#dl").onclick = () => {
  const b = new Blob([plain()], { type: "text/plain" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(b);
  a.download = `bot-log-${Date.now()}.txt`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
};
render();
connect();

// Log Pesan (file txt di server, diputar 5 MB): tampil di kotak yang sama, tanpa mengganggu stream log
let mode = false;
$("#mlog").onclick = () =>
  run(async () => {
    mode = !mode;
    $("#mlog").classList.toggle("pri", mode);
    if (!mode) return render();
    const r = await api("/api/msglog?limit=500&q=" + encodeURIComponent($("#q").value.trim()));
    box.innerHTML = "";
    const pre = document.createElement("pre");
    pre.className = "lg-m";
    pre.style.whiteSpace = "pre-wrap";
    pre.textContent = r.lines.length
      ? `# ${r.total} baris · ${(r.bytes / 1048576).toFixed(2)} MB\n` + r.lines.join("\n")
      : "Belum ada pesan tercatat.";
    box.appendChild(pre);
    toEnd();
  });
