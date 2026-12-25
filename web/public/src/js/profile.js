// Profil bot + privasi WhatsApp
const LABELS = {
  lastSeen: "Terakhir dilihat",
  online: "Status online",
  profilePicture: "Foto profil",
  about: "Info / bio",
  readReceipts: "Tanda dibaca (centang biru)",
  groupAdd: "Siapa boleh menambah ke grup",
  callAdd: "Siapa boleh menelepon",
  messages: "Pesan dari orang tak dikenal"
};
const VAL = {
  all: "Semua orang",
  contacts: "Kontak saya",
  contact_blacklist: "Kontak kecuali…",
  none: "Tidak ada",
  match_last_seen: "Sama dengan terakhir dilihat",
  known: "Dikenal"
};
let P = null,
  PR = null;

function profileCard() {
  const pic = P.picture ? `<img src="${P.picture}" alt="Foto profil">` : `<i data-ico="bot"></i>`;
  return kc({
    i: "user",
    t: "Profil bot",
    s: P.jid ? P.jid.split("@")[0] : "Belum terhubung",
    id: "profCard",
    body: `<div class="prof"><div class="avatar" id="avatar">${pic}</div><div class="stack grow" style="gap:12px">
      <label class="field"><span>NAMA WHATSAPP (push name)</span><input id="p_name" value="${esc(P.name || "")}" maxlength="25" ${P.connected ? "" : "disabled"}></label>
      <label class="field"><span>INFO / BIO</span><textarea id="p_about" rows="2" maxlength="139" ${P.connected ? "" : "disabled"}>${esc(P.about || "")}</textarea></label>
      <div class="row" style="flex-wrap:wrap"><button class="btn pri" id="saveProf" ${P.connected ? "" : "disabled"}>Simpan profil</button><label class="btn" ${P.connected ? "" : 'style="opacity:.5;pointer-events:none"'}>Ganti foto<input type="file" id="p_file" accept="image/png,image/jpeg,image/webp" hidden></label><button class="btn danger" id="delPic" ${P.connected ? "" : "disabled"}>Hapus foto</button></div>
      ${P.connected ? "" : '<div class="mut small">Bot belum terhubung — hubungkan dulu di halaman Start & Pairing.</div>'}
    </div></div>`
  });
}
function brandCard() {
  return kc({
    i: "bot",
    t: "Identitas di pesan bot",
    s: "Nama & footer yang dipakai menu dan event (tanpa perlu terhubung)",
    id: "brandCard",
    body: `<div class="stack" style="gap:12px"><label class="field"><span>NAMA BOT</span><input id="c_name" value="${esc(P.cfg.name || P.configName || "")}" maxlength="40"></label><label class="field"><span>FOOTER</span><input id="c_footer" value="${esc(P.cfg.footer || P.configFooter || "")}" maxlength="200"></label><button class="btn pri" id="saveBrand" style="align-self:flex-start">Simpan</button></div>`
  });
}
function privacyCard() {
  if (!PR)
    return kc({
      i: "shield",
      t: "Privasi",
      s: "Pengaturan privasi akun WhatsApp",
      body: `<div class="mut">${P.connected ? "Memuat…" : "Hubungkan bot untuk mengatur privasi."}</div>`
    });
  const rows = Object.keys(PR.spec)
    .map(
      k =>
        `<div class="setrow"><span>${esc(LABELS[k] || k)}</span><select data-k="${k}" style="max-width:260px">${PR.spec[k].map(v => `<option value="${v}" ${PR.settings[k] === v ? "selected" : ""}>${esc(VAL[v] || v)}</option>`).join("")}${PR.spec[k].includes(PR.settings[k]) ? "" : `<option selected value="">${esc(PR.settings[k] ?? "—")}</option>`}</select></div>`
    )
    .join("");
  const bl = PR.blocklist.length
    ? PR.blocklist
        .map(
          j =>
            `<div class="setrow"><span>${esc(String(j).split("@")[0])}</span><button class="btn sm" data-un="${esc(j)}">Buka blokir</button></div>`
        )
        .join("")
    : '<div class="mut small">Tidak ada kontak diblokir.</div>';
  return kc({
    i: "shield",
    t: "Privasi",
    s: "Perubahan langsung dikirim ke WhatsApp",
    id: "privCard",
    body:
      rows +
      `<div class="mut small" style="margin:16px 0 4px">DAFTAR BLOKIR (${PR.blocklist.length})</div>${bl}`
  });
}
function draw() {
  $("#root").innerHTML =
    `<div class="col2" style="gap:18px;align-items:start"><div class="stack" style="gap:18px">${profileCard()}${brandCard()}</div>${privacyCard()}</div>`;
  hydrateIcons($("#root"));
  $("#saveBrand").onclick = async () => {
    const r = await run(
      () =>
        api("/api/profile", {
          method: "POST",
          body: { cfgName: $("#c_name").value, cfgFooter: $("#c_footer").value }
        }),
      "Disimpan"
    );
    if (r) load(false);
  };
  if (P.connected) {
    $("#saveProf").onclick = async () => {
      const r = await run(
        () =>
          api("/api/profile", {
            method: "POST",
            body: { name: $("#p_name").value, about: $("#p_about").value }
          }),
        "Profil diperbarui"
      );
      if (r) load(false);
    };
    $("#p_file").onchange = e => {
      const f = e.target.files[0];
      if (!f) return;
      if (f.size > 8 * 1048576) return toast("Maks 8 MB", "err");
      const fr = new FileReader();
      fr.onload = async () => {
        const r = await run(
          () => api("/api/profile/picture", { method: "POST", body: { dataUrl: fr.result } }),
          "Foto diganti"
        );
        if (r) load(false);
      };
      fr.readAsDataURL(f);
    };
    $("#delPic").onclick = async () => {
      const r = await run(
        () => api("/api/profile/picture", { method: "POST", body: { remove: true } }),
        "Foto dihapus"
      );
      if (r) load(false);
    };
  }
  $$("#privCard select").forEach(
    s =>
      (s.onchange = async () => {
        const r = await run(
          () => api("/api/privacy", { method: "POST", body: { key: s.dataset.k, value: s.value } }),
          "Privasi diperbarui"
        );
        if (r) {
          PR = r;
          draw();
        } else loadPriv();
      })
  );
  $$("#privCard [data-un]").forEach(
    b =>
      (b.onclick = async () => {
        const r = await run(
          () => api("/api/privacy/unblock", { method: "POST", body: { jid: b.dataset.un } }),
          "Blokir dibuka"
        );
        if (r) {
          PR = r;
          draw();
        }
      })
  );
}
async function loadPriv() {
  if (!P.connected) return;
  try {
    PR = await api("/api/privacy");
  } catch (e) {
    toast(e.message, "err");
  }
  draw();
}
async function load(withPriv = true) {
  P = await api("/api/profile");
  draw();
  if (withPriv) loadPriv();
}
load();
