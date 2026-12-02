// Start & Pairing — PRIORITAS pairing code (otomatis); QR hanya alternatif.
const CODE_TTL = 180; // detik
const LS = "wb_pair_num";
const METHOD_KEY = "wb_method";
let method = "pair";
try {
  method = localStorage.getItem(METHOD_KEY) === "qr" ? "qr" : "pair";
} catch {}
function applyMethod() {
  $$("#method button").forEach(b => b.classList.toggle("on", b.dataset.m === method));
  $("#paircard").style.display = method === "pair" ? "" : "none";
  $("#qrcard").style.display = method === "qr" ? "" : "none";
}
$("#method").onclick = e => {
  const b = e.target.closest("button");
  if (!b) return;
  method = b.dataset.m;
  try {
    localStorage.setItem(METHOD_KEY, method);
  } catch {}
  applyMethod();
  if (window.gsap && !/jsdom/i.test(navigator.userAgent))
    gsap.from(method === "pair" ? "#paircard" : "#qrcard", {
      y: 24,
      opacity: 0,
      duration: 0.5,
      ease: "power3.out"
    });
};
let qrAt = 0,
  shownCode = "",
  codeBase = { age: 0, at: 0 },
  wasRegistered = null,
  autoTried = 0,
  ticking = 0;
try {
  $("#num").value = localStorage.getItem(LS) || "";
} catch {}

const tiles = c =>
  `<div class="codebox" id="codeTiles" title="Klik untuk menyalin">${[...String(c)].map(ch => (ch === "-" ? '<span class="sep"></span>' : `<span class="tile">${esc(ch)}</span>`)).join("")}</div>`;
function ringHtml(left) {
  const C = 2 * Math.PI * 26,
    off = C * (1 - Math.max(0, left) / CODE_TTL);
  return `<div class="ring"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="5"/><circle id="ringC" cx="32" cy="32" r="26" fill="none" stroke="var(--a2)" stroke-width="5" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${off}"/></svg><b id="ringT">${Math.max(0, Math.round(left))}s</b></div>`;
}
function showCode(code, age) {
  codeBase = { age, at: Date.now() };
  if (code === shownCode) return;
  shownCode = code;
  $("#pcode").innerHTML =
    `<div class="stack" style="gap:14px;margin:6px 0 14px">${tiles(code)}<div class="row sb"><div class="row nowrap">${ringHtml(CODE_TTL - age)}<p class="small" style="max-width:26ch">Masukkan kode ini di WhatsApp. Berlaku ±3 menit; kode baru dibuat otomatis.</p></div><button class="btn sm" id="copyBtn" type="button"><i data-ico="copy"></i>Salin</button></div></div>`;
  hydrateIcons($("#pcode"));
  const copy = () => {
    navigator.clipboard
      ?.writeText(code.replace(/-/g, ""))
      .then(() => toast("Kode disalin", "ok"))
      .catch(() => toast("Salin manual: " + code));
  };
  $("#copyBtn").onclick = copy;
  $("#codeTiles").onclick = copy;
  if (window.gsap && !/jsdom/i.test(navigator.userAgent))
    gsap.from("#codeTiles .tile", {
      y: 28,
      opacity: 0,
      rotateX: -80,
      scale: 0.6,
      duration: 0.7,
      stagger: 0.06,
      ease: "back.out(1.8)"
    });
}
function tickRing() {
  if (!shownCode) return;
  const left = CODE_TTL - (codeBase.age + (Date.now() - codeBase.at) / 1000);
  const c = $("#ringC"),
    t = $("#ringT");
  if (c)
    c.setAttribute(
      "stroke-dashoffset",
      String(2 * Math.PI * 26 * (1 - Math.max(0, left) / CODE_TTL))
    );
  if (t) t.textContent = left > 0 ? `${Math.round(left)}s` : "baru…";
}

async function requestCode(number) {
  const btn = $("#pbtn");
  btn.disabled = true;
  const old = btn.innerHTML;
  btn.innerHTML = '<span class="spinner"></span>Meminta kode…';
  try {
    const r = await api("/api/session/pair", { method: "POST", body: { number } });
    try {
      if (number) localStorage.setItem(LS, number);
    } catch {}
    shownCode = "";
    showCode(r.code, 0);
    toast("Pairing code siap — masukkan di WhatsApp", "ok");
    return r;
  } catch (e) {
    toast(e.message, "err");
  } finally {
    btn.disabled = false;
    btn.innerHTML = old;
    hydrateIcons(btn);
  }
}

function statusView(s) {
  const c = s.connection,
    ok = c.status === "open";
  const title = ok ? "Terhubung" : s.registered ? "Menyambungkan sesi…" : "Menunggu login";
  const sub = ok
    ? "Bot sudah login dan siap menerima perintah."
    : s.registered
      ? "Sesi tersimpan — tidak perlu pairing ulang."
      : "Pilih metode login di bawah: pairing code atau QR.";
  const tone = ok ? "b-ok" : "b-warn";
  $("#stBadge").textContent = ok ? "ONLINE" : s.registered ? "SESI ADA" : "BELUM LOGIN";
  $("#stat").innerHTML =
    `<div class="row nowrap" style="gap:16px"><div class="hero-ico" style="--ah:56px;margin:0;width:84px;height:72px"><span class="halo"></span><span class="tile"><i data-ico="${ok ? "check" : s.registered ? "refresh" : "key"}"></i></span></div><div class="grow"><div class="big">${title}</div><p class="small" style="margin-top:6px">${sub}</p><div class="row" style="margin-top:8px"><span class="badge ${tone}">${esc(c.status)}</span><span class="badge">${s.registered ? "sudah login" : "belum login"}</span><span class="badge">metode: ${method === "qr" ? "QR" : "pairing code"}</span></div>${c.reason ? `<p class="small mut" style="margin-top:6px">Alasan terakhir: ${esc(c.reason)} ${c.code ?? ""}</p>` : ""}</div></div>`;
  hydrateIcons($("#stat"));
}

async function load() {
  const s = await api("/api/session");
  const c = s.connection,
    ok = c.status === "open",
    hide = ok || s.registered;
  statusView(s);

  // celebrasi saat baru saja tersambung
  if (wasRegistered === false && hide && window.gsap && !/jsdom/i.test(navigator.userAgent)) {
    toast("Berhasil login! Bot tersambung 🎉", "ok");
    gsap.fromTo(
      "#stat .tile",
      { scale: 0.5, rotate: -90 },
      { scale: 1, rotate: 0, duration: 1, ease: "elastic.out(1,.5)" }
    );
  }
  wasRegistered = hide ? true : false;

  $("#loginCols").style.display = hide ? "none" : "";
  if (hide) {
    shownCode = "";
    $("#pcode").innerHTML = "";
    $("#qrbox").className = "empty";
    $("#qrbox").textContent = "Tidak diperlukan — bot sudah login.";
  } else {
    applyMethod();
    // QR (alternatif)
    if (s.pairing.hasQr) {
      if (Date.now() - qrAt > 15000 || !$("#qrbox img")) {
        qrAt = Date.now();
        const q = await api("/api/session/qr").catch(() => null);
        if (q) {
          $("#qrbox").className = "";
          $("#qrbox").innerHTML =
            `<div style="text-align:center"><div class="qr"><img alt="QR" src="${q.dataUrl}"></div><p class="small" style="margin-top:12px">Scan di WhatsApp → Perangkat tertaut. QR berganti otomatis.</p></div>`;
        }
      }
    } else {
      $("#qrbox").className = "empty";
      $("#qrbox").textContent = "Menunggu QR dari WhatsApp…";
    }
    // pairing code dari server (permintaan otomatis / konsol)
    if (s.pairing.code && s.pairing.codeAgeSec < CODE_TTL)
      showCode(s.pairing.code, s.pairing.codeAgeSec);
    else if (shownCode) {
      shownCode = "";
      $("#pcode").innerHTML = "";
    }
    // permintaan otomatis dari dashboard bila nomor sudah dikenal & belum ada kode
    let known = "";
    try {
      known = localStorage.getItem(LS) || "";
    } catch {}
    if (
      !s.pairing.code &&
      s.pairing.required &&
      (s.pairing.auto || known) &&
      Date.now() - autoTried > 60e3
    ) {
      autoTried = Date.now();
      requestCode(known || "");
    }
    const note = s.pairing.auto
      ? `Nomor tersimpan: <b>${esc(s.pairing.knownNumber)}</b> — kode dibuat otomatis.`
      : "Nomor akan diingat untuk pairing berikutnya.";
    if (!$("#numNote")) {
      const p = document.createElement("p");
      p.id = "numNote";
      p.className = "small";
      $("#pf").after(p);
    }
    $("#numNote").innerHTML = note;
  }
  const bk = s.backups;
  $("#mig").innerHTML = bk.length
    ? `<div class="tw"><table><tbody>${bk.map(b => `<tr><td>${esc(b.name)}</td><td class="mut small">${esc(b.kind)}<br>${new Date(b.at).toLocaleString("id-ID")}</td></tr>`).join("")}</tbody></table></div>`
    : `<p class="mut">Belum ada cadangan sesi.</p>`;
}
$("#pf").addEventListener("submit", async e => {
  e.preventDefault();
  await requestCode($("#num").value);
});
const reconnect = () =>
  run(() => api("/api/session/reconnect", { method: "POST", body: {} }), "Menghubungkan ulang…");
$("#reconnect").onclick = reconnect;
$("#reconnect2").onclick = reconnect;
$("#relogin").onclick = () =>
  confirm("Logout perangkat ini dan mulai pairing baru? Sesi lama dipindah ke cadangan.") &&
  run(
    () => api("/api/session/logout", { method: "POST", body: { confirm: true } }),
    "Proses logout dimulai…"
  );
$("#restart").onclick = () =>
  confirm("Hentikan proses bot sekarang?") &&
  run(
    () => api("/api/session/restart", { method: "POST", body: { confirm: true } }),
    "Proses dihentikan"
  );
load().catch(() => {});
setInterval(() => load().catch(() => {}), 2500);
setInterval(tickRing, 1000);
