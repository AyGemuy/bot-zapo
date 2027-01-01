// Tema bot + tampilan menu + mode menu
let D = null,
  editId = null;

const spaced = s =>
  String(s)
    .toUpperCase()
    .split(/\s+/)
    .map(w => [...w].join(" "))
    .join("  ");
const ttl = (t, th) =>
  th.titleStyle === "spaced" ? spaced(t) : th.titleStyle === "bold" ? `*${t}*` : t;
const head = (t, th) => `${th.dash ? th.dash + "  " : ""}${ttl(t, th)}`;
const box = (rows, th) =>
  rows
    .map(([l, v], i) => {
      const m = rows.length === 1 || i === rows.length - 1 ? th.end : i === 0 ? th.top : th.mid;
      return `${m}${m ? "  " : ""}${th.bullet ? th.bullet + "  " : ""}*${l}* : ${v}`;
    })
    .join("\n");
const qt = (t, th) =>
  `${th.quoteOpen}${th.quoteOpen ? " " : ""}${t}${th.quoteClose ? " " : ""}${th.quoteClose}`;
const wa = t =>
  esc(t)
    .replace(/\*([^*\n]+)\*/g, "<b>$1</b>")
    .replace(/_([^_\n]+)_/g, "<i>$1</i>");
const themeNow = () => D.themes.find(t => t.id === D.activeTheme) || D.themes[0];
const readTheme = () => ({
  id: $("#t_id").value,
  name: $("#t_name").value,
  titleStyle: $("#t_style").value,
  dash: $("#t_dash").value,
  top: $("#t_top").value,
  mid: $("#t_mid").value,
  end: $("#t_end").value,
  bullet: $("#t_bullet").value,
  quoteOpen: $("#t_qo").value,
  quoteClose: $("#t_qc").value,
  footer: $("#t_footer").value
});

const fld = (id, label, val = "", ph = "", extra = "") =>
  `<label class="field"><span>${label}</span><input id="${id}" value="${esc(val)}" placeholder="${esc(ph)}" ${extra}></label>`;

function themeCard() {
  const cards = D.themes
    .map(
      t =>
        `<button class="tcard ${t.id === D.activeTheme ? "on" : ""} ${t.id === editId ? "edit" : ""}" data-id="${esc(t.id)}"><b>${esc(t.name)}</b><span class="mut small">${t.builtin ? "bawaan" : "kustom"}${t.id === D.activeTheme ? " · aktif" : ""}</span></button>`
    )
    .join("");
  const t = D.themes.find(x => x.id === editId) || {
    id: "",
    name: "",
    titleStyle: "spaced",
    dash: "–",
    top: "┌",
    mid: "│",
    end: "└",
    bullet: "◦",
    quoteOpen: "“",
    quoteClose: "”",
    footer: ""
  };
  const isNew = !D.themes.some(x => x.id === editId);
  return kc({
    i: "palette",
    t: "Tema bot",
    s: "Gaya judul, kotak, dan kutipan di menu & event",
    id: "themeCard",
    actions: `<button class="btn sm" id="newTheme">+ Tema baru</button>`,
    body: `<div class="tgrid">${cards}</div><div class="col2" style="margin-top:16px;gap:16px">
      <div class="stack" style="gap:10px">
        <div class="row">${fld("t_name", "NAMA", t.name, "Tema saya")}${fld("t_id", "ID", t.id, "tema-saya", isNew ? "" : "readonly")}</div>
        <label class="field"><span>GAYA JUDUL</span><select id="t_style"><option value="spaced">S P A C E D</option><option value="bold">*Tebal*</option><option value="plain">Biasa</option></select></label>
        <div class="row">${fld("t_dash", "AWALAN JUDUL", t.dash, "–")}${fld("t_bullet", "BULLET", t.bullet, "◦")}</div>
        <div class="row">${fld("t_top", "KOTAK ATAS", t.top)}${fld("t_mid", "TENGAH", t.mid)}${fld("t_end", "BAWAH", t.end)}</div>
        <div class="row">${fld("t_qo", "KUTIP BUKA", t.quoteOpen)}${fld("t_qc", "KUTIP TUTUP", t.quoteClose)}</div>
        ${fld("t_footer", "FOOTER MENU (kosong = footer bot)", t.footer)}
        <div class="row" style="flex-wrap:wrap"><button class="btn pri" id="saveTheme">Simpan</button><button class="btn" id="useTheme" ${isNew ? "disabled" : ""}>Jadikan aktif</button><button class="btn" id="dupTheme" ${isNew ? "disabled" : ""}>Duplikat</button><button class="btn danger" id="delTheme" ${isNew ? "disabled" : ""}>${t.builtin ? "Reset" : "Hapus"}</button></div>
      </div>
      <div><div class="mut small" style="margin-bottom:6px">PRATINJAU</div><div class="wa-bubble" id="tPrev"></div></div></div>`
  });
}

function menuCard() {
  const m = D.menu;
  return kc({
    i: "list",
    t: "Tampilan & mode menu",
    s: "Teks menu, mode daftar/tombol/teks, banner, kategori",
    id: "menuCard",
    body: `<div class="col2" style="gap:16px"><div class="stack" style="gap:12px">
      <div><div class="mut small" style="margin-bottom:6px">MODE MENU</div><div class="seg" id="mMode">${Object.entries(
        D.menuModes
      )
        .map(
          ([k, v]) => `<button data-v="${k}" class="${m.mode === k ? "on" : ""}">${esc(v)}</button>`
        )
        .join("")}</div></div>
      <div class="row">${fld("m_listTitle", "TEKS TOMBOL DAFTAR", m.listTitle)}${fld("m_listHeading", "JUDUL DAFTAR", m.listHeading)}</div>
      <div class="row">${fld("m_icon", "IKON KATEGORI", m.categoryIcon)}${fld("m_max", "MAKS TOMBOL (mode tombol)", m.maxButtons, "", 'type="number" min="1" max="10"')}</div>
      <div><div class="mut small" style="margin-bottom:6px">HEADER PESAN MENU</div><div class="seg wrap" id="mHeader">${Object.entries(
        D.menu.headers
      )
        .map(
          ([k, v]) =>
            `<button data-v="${k}" class="${m.header === k ? "on" : ""}">${esc(v)}</button>`
        )
        .join("")}</div></div>
      <div class="row">${fld("m_videoUrl", "URL VIDEO / GIF (header video, kosong = banner)", m.videoUrl, "https://…/menu.mp4")}<label class="setrow" style="flex:none"><span>Putar sebagai GIF</span><span class="sw"><input type="checkbox" id="m_gif" ${m.gif ? "checked" : ""}><span></span></span></label></div>
      <div class="row">${fld("m_docName", "NAMA DOKUMEN (header dokumen)", m.docName)}${fld("m_locName", "NAMA LOKASI (header lokasi)", m.locName)}</div>
      <div class="row">${fld("m_docPages", "HALAMAN DOKUMEN (0 = bawaan)", m.docPages, "", 'type="number" min="0" max="9999"')}${fld("m_docSize", "UKURAN DOKUMEN (MB, 0 = acak)", m.docSize, "", 'type="number" min="0" step="0.1"')}<label class="setrow" style="flex:none"><span>Pratinjau gambar dokumen</span><span class="sw"><input type="checkbox" id="m_docThumb" ${m.docThumb !== false ? "checked" : ""}><span></span></span></label><label class="setrow" style="flex:none"><span>Lokasi tanpa gambar</span><span class="sw"><input type="checkbox" id="m_locBlank" ${m.locBlank ? "checked" : ""}><span></span></span></label></div>
      <div class="row">${fld("m_locAddress", "ALAMAT LOKASI (header lokasi / legacy)", m.locAddress)}${fld("m_legacyBtns", "TOMBOL LEGACY (Teks|perintah, maks 3 — pakai header Legacy)", (m.legacyButtons || []).join(", "), "Menu Lengkap|.allmenu, Ping|.ping")}</div>
      <div class="row">${fld("m_offerText", "TEKS OFFER", m.offerText)}${fld("m_offerCode", "KODE SALIN OFFER", m.offerCode)}${fld("m_offerUrl", "URL OFFER", m.offerUrl, "https://…")}</div>
      <div class="row"><label class="field"><span>TEMA MENU</span><select id="m_theme"><option value="">Ikut tema aktif</option>${D.themes.map(t => `<option value="${esc(t.id)}" ${m.theme === t.id ? "selected" : ""}>${esc(t.name)}</option>`).join("")}</select></label>
        <label class="field"><span>FONT MENU</span><select id="m_font"><option value="">Ikut font global</option>${D.style.fonts.map(f => `<option value="${esc(f.id)}" ${m.font === f.id ? "selected" : ""}>${esc(f.name)}</option>`).join("")}</select></label></div>
      <div><div class="mut small" style="margin-bottom:6px">GAYA DAFTAR PERINTAH (allmenu)</div><div class="seg wrap" id="mList">${Object.entries(
        D.menu.lists
      )
        .map(
          ([k, v]) =>
            `<button data-v="${k}" class="${m.listStyle === k ? "on" : ""}">${esc(v)}</button>`
        )
        .join("")}</div></div>
      <label class="setrow"><span>Badge Ⓛ Ⓟ Ⓞ pada perintah</span><span class="sw"><input type="checkbox" id="m_badges" ${m.showBadges ? "checked" : ""}><span></span></span></label>
      <label class="setrow"><span>Tampilkan banner</span><span class="sw"><input type="checkbox" id="m_banner" ${m.showBanner ? "checked" : ""}><span></span></span></label>
      ${fld("m_bannerUrl", "URL BANNER KUSTOM (opsional)", m.bannerUrl, "https://…")}
      <label class="setrow"><span>Tombol “All Menu”</span><span class="sw"><input type="checkbox" id="m_all" ${m.showAllMenu ? "checked" : ""}><span></span></span></label>
      <div><div class="mut small" style="margin-bottom:6px">KATEGORI DITAMPILKAN</div><div class="tabs" id="m_cats">${D.categories.map(c => `<label class="chip ${m.hiddenCategories.includes(c) ? "" : "on"}"><input type="checkbox" hidden data-c="${esc(c)}" ${m.hiddenCategories.includes(c) ? "" : "checked"}>${esc(c)}</label>`).join("")}</div></div>
      <details class="stack" style="gap:8px" ${m.sub.style !== "commands" ? "open" : ""}><summary class="mut small" style="cursor:pointer">SUB-DAFTAR — gaya daftar perintah per kategori (list dalam list)</summary>
        <div><div class="mut small" style="margin-bottom:6px">SUB-DAFTAR (isi kategori saat dipilih)</div><div class="seg wrap" id="mSub">${Object.entries(
          D.menu.subStyles
        )
          .map(
            ([k, v]) =>
              `<button data-v="${k}" class="${m.sub.style === k ? "on" : ""}">${esc(v)}</button>`
          )
          .join("")}</div></div>
        <div class="row">${fld("m_subPer", "PERINTAH PER SECTION", m.sub.perSection, "", 'type="number" min="0" max="50"')}${fld("m_subTitle", "JUDUL BARIS", m.sub.rowTitle, "{prefix}{cmd} {badges}")}${fld("m_subDesc", "DESKRIPSI BARIS", m.sub.rowDesc, "{desc}")}</div>
        <label class="setrow"><span>Tombol navigasi (All Menu / Menu Utama) di sub-daftar</span><span class="sw"><input type="checkbox" id="m_subNav" ${m.sub.nav ? "checked" : ""}><span></span></span></label>
        <div class="mut small">Placeholder baris: {prefix} {cmd} {desc} {badges} {category} {n}. Pengelompokan daftar utama: <code>layout.list.perSection</code> pada JSON layout.</div></details>
      <details class="stack" id="m_adv" style="gap:8px" ${m.layout.enabled ? "open" : ""}><summary class="mut small" style="cursor:pointer">LAYOUT LANJUTAN — meniru menu “kaya” (video/musik, teks di footer, banyak daftar & tombol URL, offer, tap-target, kutipan produk)</summary>
        <label class="setrow"><span>Aktifkan layout lanjutan</span><span class="sw"><input type="checkbox" id="m_layoutOn" ${m.layout.enabled ? "checked" : ""}><span></span></span></label>
        <div class="row" style="flex-wrap:wrap;gap:8px"><label class="field" style="min-width:220px"><span>PRESET (isi otomatis, lalu Simpan)</span><select id="m_preset"><option value="">— pilih preset —</option>${Object.entries(
          m.presets
        )
          .map(([k, v]) => `<option value="${esc(k)}">${esc(v.label)}</option>`)
          .join(
            ""
          )}</select></label><button class="btn" id="m_presetApply">Terapkan preset</button></div>
        <label class="field"><span>LAYOUT (JSON) — textIn · music · quote · forward · offer · sheet · tap · list · selects · buttons · raw</span><textarea id="m_layout" rows="16" spellcheck="false">${esc(JSON.stringify(m.layout, null, 2))}</textarea></label>
        <div class="mut small">Placeholder: {bot} {user} {name} {prefix} {greeting} {categories} {commands} {limit} {level} {status}; baris kategori: {icon} {name} {Name} {NAME} {count}. Bisa juga diisi di <code>config.menu</code>.</div></details>
      <label class="field"><span>TEMPLATE TEKS MENU (kosong = bawaan tema)</span><textarea id="m_tpl" rows="12" spellcheck="false" placeholder="Kosongkan untuk memakai template bawaan">${esc(m.template)}</textarea></label>
      <div class="tabs" id="m_vars">${D.placeholders.menu.map(v => `<button class="chip" data-v="{${v}}">{${v}}</button>`).join("")}</div>
      <div class="row" style="flex-wrap:wrap"><button class="btn pri" id="saveMenu">Simpan menu</button><button class="btn" id="tplDefault">Isi template bawaan</button><button class="btn" id="tplClear">Kosongkan template</button></div>
    </div><div><div class="mut small" style="margin-bottom:6px">PRATINJAU LANGSUNG (data contoh)</div><div class="seg" id="mView" style="margin-bottom:8px"><button data-v="main" class="on">.menu</button><button data-v="all">.allmenu</button><button data-v="cat">.allmenu kategori</button></div><div class="wa-bubble" id="mPrev"></div><div class="mut small" id="mModeNote" style="margin-top:8px"></div></div></div>`
  });
}

const SAMPLE = {
  greeting: "selamat malam",
  user: "@628123456789",
  name: "Budi",
  bot: "bot-zapo",
  version: "1.0.0",
  prefix: ".",
  runtime: "2 jam 14 menit",
  categories: 12,
  commands: 405,
  limit: 25,
  level: 7,
  status: "Premium",
  footer: "bot-zapo",
  date: "29/11/2026",
  time: "21.00 WIB"
};
const fillS = t => String(t).replace(/\{(\w+)\}/g, (m, k) => (k in SAMPLE ? SAMPLE[k] : m));

function previewTheme() {
  const th = readTheme();
  $("#tPrev").innerHTML = wa(
    `${head("Welcome", th)}\n_Member Baru di Grup Contoh_\n\nHalo @628123, selamat datang.\n\n${box(
      [
        ["User", "@628123"],
        ["Members", "128 Anggota"],
        ["Group", "Grup Contoh"]
      ],
      th
    )}\n\n${qt("Patuhi tata tertib yang berlaku.", th)}`
  ).replace(/\n/g, "<br>");
}
const readMenu = () => ({
  variant: D.menu.variant,
  compose: D.menu.compose,
  textIn: D.menu.textIn,
  mode: $("#mMode .on")?.dataset.v,
  listTitle: $("#m_listTitle").value,
  listHeading: $("#m_listHeading").value,
  categoryIcon: $("#m_icon").value,
  maxButtons: +$("#m_max").value,
  showBanner: $("#m_banner").checked,
  header: $("#mHeader .on")?.dataset.v,
  bannerUrl: $("#m_bannerUrl").value,
  showAllMenu: $("#m_all").checked,
  template: $("#m_tpl").value,
  hiddenCategories: $$("#m_cats input")
    .filter(i => !i.checked)
    .map(i => i.dataset.c),
  docName: $("#m_docName").value,
  locName: $("#m_locName").value,
  docPages: +$("#m_docPages").value || 0,
  docSize: +$("#m_docSize").value || 0,
  docThumb: $("#m_docThumb").checked,
  locBlank: $("#m_locBlank").checked,
  locAddress: $("#m_locAddress").value,
  legacyButtons: $("#m_legacyBtns").value,
  offerText: $("#m_offerText").value,
  offerCode: $("#m_offerCode").value,
  offerUrl: $("#m_offerUrl").value,
  theme: $("#m_theme").value,
  font: $("#m_font").value,
  listStyle: $("#mList .on")?.dataset.v,
  showBadges: $("#m_badges").checked,
  videoUrl: $("#m_videoUrl").value,
  gif: $("#m_gif").checked,
  sub: {
    style: $("#mSub .on")?.dataset.v || "commands",
    perSection: +$("#m_subPer").value,
    rowTitle: $("#m_subTitle").value,
    rowDesc: $("#m_subDesc").value,
    nav: $("#m_subNav").checked
  },
  layout: readLayout()
});
function readLayout() {
  let l = {};
  try {
    l = JSON.parse($("#m_layout").value || "{}");
    $("#m_layout").style.outline = "";
  } catch {
    $("#m_layout").style.outline = "2px solid #e5484d"; // JSON salah: tandai, pakai layout tersimpan
    return D.menu.layout;
  }
  return { ...l, enabled: $("#m_layoutOn").checked };
}
let previewCustom = false;
let pvTimer = 0,
  pvSeq = 0;
function previewMenu() {
  clearTimeout(pvTimer);
  $("#mPrev")?.classList.add("busy");
  pvTimer = setTimeout(async () => {
    const seq = ++pvSeq,
      view = $("#mView .on")?.dataset.v || "main";
    const r = await api("/api/custom/menu/preview", {
      method: "POST",
      body: {
        // saat mengedit pengaturan lanjutan, pratinjau menampilkan hasil "Kustom"
        menu: { ...readMenu(), variant: previewCustom && ($("#m_tpl").value.trim() || $("#m_layoutOn").checked) ? "custom" : D.menu.variant },
        kind: view === "main" ? "main" : "all",
        cat: view === "cat" ? "Group" : "",
        theme: $("#t_id") ? readTheme() : undefined // tema yang sedang diedit ikut tampil langsung
      }
    }).catch(() => null);
    if (seq !== pvSeq) return;
    $("#mPrev")?.classList.remove("busy");
    if (!r) return;
    const hdr = r.headerLabel
      ? `<div class="wa-hdr wa-hdr-${esc(r.header)}">${esc(r.headerLabel)}</div>`
      : "";
    const btns = r.buttons.length
      ? `<div class="wa-btns">${r.buttons.map(b => `<span>${b.name === "single_select" ? "☰ " : ""}${esc(b.label)}</span>`).join("")}</div>`
      : "";
    $("#mPrev").innerHTML =
      hdr +
      wa(r.text).replace(/\n/g, "<br>") +
      `<div class="wa-foot">${esc(r.footer)}</div>` +
      btns;
    $("#mModeNote").textContent =
      `Tema: ${r.theme} · Font: ${r.font}${r.header === "offer" ? " · Offer tampil sebagai penawaran terbatas di WhatsApp" : ""}`;
  }, 40);
}

function bind() {
  previewCustom = false;
  for (const ev of ["input", "change", "click"])
    $$("#menuCard").forEach(c => c.addEventListener(ev, e => e.target.closest("#mView") || (previewCustom = true), true));
  $$("#themeCard .tcard").forEach(
    b =>
      (b.onclick = () => {
        editId = b.dataset.id;
        draw();
      })
  );
  $("#newTheme").onclick = () => {
    editId = "__new";
    draw();
    $("#t_name").focus();
  };
  const t = D.themes.find(x => x.id === editId);
  if (t) $("#t_style").value = t.titleStyle;
  else $("#t_style").value = "spaced";
  $$("#themeCard input,#themeCard select").forEach(el => {
    el.addEventListener("input", previewTheme);
    el.addEventListener("input", () => $("#menuCard") && previewMenu()); // menu ikut berubah saat tema diedit
    el.addEventListener("change", () => $("#menuCard") && previewMenu());
  });
  previewTheme();
  $("#saveTheme").onclick = async () => {
    const body = readTheme();
    if (!body.id) body.id = body.name;
    const r = await run(() => api("/api/custom/theme", { method: "POST", body }), "Tema disimpan");
    if (r) {
      D = r;
      editId = body.id
        .toLowerCase()
        .replace(/[^a-z0-9_-]+/g, "-")
        .replace(/^-+|-+$/g, "");
      draw();
    }
  };
  $("#useTheme").onclick = async () => {
    const r = await run(
      () => api("/api/custom/theme-active", { method: "POST", body: { id: editId } }),
      "Tema diaktifkan"
    );
    if (r) {
      D = r;
      ST = structuredClone(r.style); // tema konsol ikut berganti bila sinkron aktif
      draw();
    }
  };
  $("#dupTheme").onclick = () => {
    const t0 = readTheme();
    editId = "__new";
    draw();
    $("#t_name").value = t0.name + " salinan";
    $("#t_id").value = "";
    $("#t_style").value = t0.titleStyle;
    for (const [k, id] of [
      ["dash", "t_dash"],
      ["top", "t_top"],
      ["mid", "t_mid"],
      ["end", "t_end"],
      ["bullet", "t_bullet"],
      ["quoteOpen", "t_qo"],
      ["quoteClose", "t_qc"],
      ["footer", "t_footer"]
    ])
      $("#" + id).value = t0[k];
    previewTheme();
  };
  $("#delTheme").onclick = async () => {
    const r = await run(
      () => api("/api/custom/theme/" + encodeURIComponent(editId), { method: "DELETE" }),
      "Selesai"
    );
    if (r) {
      D = r;
      if (!D.themes.some(x => x.id === editId)) editId = D.activeTheme;
      draw();
    }
  };

  $$("#mMode button").forEach(
    b =>
      (b.onclick = () => {
        $$("#mMode button").forEach(x => x.classList.toggle("on", x === b));
        previewMenu();
      })
  );
  for (const id of ["#mHeader", "#mList", "#mView", "#mSub"])
    $$(id + " button").forEach(
      b =>
        (b.onclick = () => {
          $$(id + " button").forEach(x => x.classList.toggle("on", x === b));
          previewMenu();
        })
    );
  $$("#menuCard select").forEach(el => el.addEventListener("change", previewMenu));
  $$("#m_cats input").forEach(
    i =>
      (i.onchange = () => {
        i.parentElement.classList.toggle("on", i.checked);
        previewMenu();
      })
  );
  $$("#menuCard input:not([hidden]),#menuCard textarea").forEach(el => {
    el.addEventListener("input", previewMenu);
    el.addEventListener("change", previewMenu);
  });
  $$("#m_vars .chip").forEach(
    c =>
      (c.onclick = () => {
        const ta = $("#m_tpl"),
          a = ta.selectionStart ?? ta.value.length;
        ta.value = ta.value.slice(0, a) + c.dataset.v + ta.value.slice(ta.selectionEnd ?? a);
        ta.focus();
        previewMenu();
      })
  );
  const applyPreset = id => {
    const p = D.menu.presets[id];
    if (!p) return toast?.("Pilih preset dulu");
    const pm = p.menu,
      on = (sel, v) =>
        $$(sel + " button").forEach(x => x.classList.toggle("on", x.dataset.v === v));
    on("#mMode", pm.mode || "list");
    on("#mHeader", pm.header || "image");
    on("#mSub", pm.sub?.style || "commands");
    $("#m_gif").checked = pm.gif !== false;
    $("#m_subPer").value = pm.sub?.perSection ?? 8;
    $("#m_subTitle").value = pm.sub?.rowTitle || "";
    $("#m_subDesc").value = pm.sub?.rowDesc || "";
    $("#m_subNav").checked = pm.sub?.nav !== false;
    $("#m_layoutOn").checked = Boolean(pm.layout);
    $("#m_layout").value = JSON.stringify(pm.layout || D.menu.layout, null, 2);
    previewMenu();
  };
  $("#m_presetApply").onclick = () => applyPreset($("#m_preset").value);
  $("#m_layoutOn").addEventListener("change", previewMenu);
  $("#tplDefault").onclick = () => {
    $("#m_tpl").value = D.menu.defTpl;
    previewMenu();
  };
  $("#tplClear").onclick = () => {
    $("#m_tpl").value = "";
    previewMenu();
  };
  $("#saveMenu").onclick = async () => {
    const cur = readMenu();
    // gaya template dipertahankan; hanya teks menu / layout buatan sendiri yang butuh gaya "Kustom"
    const body = cur.template.trim() || cur.layout?.enabled ? { ...cur, variant: "custom", compose: false } : cur;
    const r = await run(() => api("/api/custom/menu", { method: "POST", body }), "Menu disimpan");
    if (r) {
      D = r;
      draw();
    }
  };
  previewMenu();
}

// ── Reply / Quote: normal | fake | random untuk semua balasan perintah ──
let CN = null;
const CN_LABELS = {
  keepAliveMs: "KEEP-ALIVE (ms)",
  deadSocketMs: "BATAS SOCKET MATI (ms)",
  iqTimeoutMs: "TIMEOUT IQ (ms)",
  mediaTimeoutMs: "TIMEOUT MEDIA (ms)",
  ackTimeoutMs: "TIMEOUT ACK KIRIM (ms)",
  maxAttempts: "MAKS PERCOBAAN KIRIM",
  retryDelayMs: "JEDA ULANG KIRIM (ms)"
};
function connectionCard() {
  const lim = D.connection.limits;
  return kc({
    i: "wifi",
    t: "Koneksi",
    s: "Socket zapo-js & identitas perangkat — berlaku setelah bot restart / sambung ulang",
    id: "connectionCard",
    body: `<div class="row" style="gap:12px;flex-wrap:wrap;margin-bottom:12px">
      <label class="field"><span>BROWSER</span><select id="cnBrowser">${D.connection.browsers.map(b => `<option ${b === CN.device.browser ? "selected" : ""}>${esc(b)}</option>`).join("")}</select></label>
      <label class="field"><span>NAMA OS</span><input id="cnOs" value="${esc(CN.device.osName)}"></label>
      <label class="field"><span>VERSI OS</span><input id="cnOsv" value="${esc(CN.device.osVersion)}"></label></div>
      <div class="row" style="gap:12px;flex-wrap:wrap">${Object.keys(CN_LABELS).map(k => `<label class="field"><span>${CN_LABELS[k]}</span><input type="number" data-cn="${k}" min="${lim[k][0]}" max="${lim[k][1]}" value="${CN.socket[k] ?? ""}" placeholder="bawaan zapo"></label>`).join("")}</div>
      <label class="row small" style="gap:10px;margin:12px 0"><span class="sw"><input type="checkbox" id="cnOnline" ${CN.socket.markOnline ? "checked" : ""}><span></span></span>Tandai online saat tersambung</label>
      <div class="mut small" style="margin-bottom:10px">Kosongkan angka untuk memakai bawaan zapo-js. Ganti identitas perangkat tidak memutus sesi yang sudah tertaut; baru berlaku untuk pairing berikutnya. Pilih browser Android agar View Once diterima (berlaku setelah restart, tanpa pairing ulang; cadangkan session dulu).</div>
      <button class="btn pri" id="cnSave">Simpan</button>`
  });
}
function bindConnection() {
  $("#cnBrowser").onchange = e => (CN.device.browser = e.target.value);
  $("#cnOs").oninput = e => (CN.device.osName = e.target.value);
  $("#cnOsv").oninput = e => (CN.device.osVersion = e.target.value);
  $("#cnOnline").onchange = e => (CN.socket.markOnline = e.target.checked);
  $$("[data-cn]").forEach(i => (i.oninput = () => (CN.socket[i.dataset.cn] = i.value === "" ? null : Number(i.value))));
  $("#cnSave").onclick = async () => {
    const r = await run(() => api("/api/custom/connection", { method: "POST", body: { socket: CN.socket, device: CN.device } }), "Koneksi disimpan (berlaku setelah restart)");
    if (r) { D = r; CN = structuredClone(r.connection); draw(); }
  };
}
let BT = null;
function mapRows(obj, attr, modes) {
  const opts = sel => Object.entries(modes).map(([k, v]) => `<option value="${k}" ${sel === k ? "selected" : ""}>${esc(v)}</option>`).join("");
  return Object.entries(obj).map(([k, v]) => `<div class="row" style="gap:8px;margin-bottom:6px"><code style="min-width:90px">${esc(k)}</code><select data-${attr}="${esc(k)}">${opts(v)}</select><button class="btn sm danger" data-${attr}del="${esc(k)}">×</button></div>`).join("") || '<div class="mut small">Belum ada.</div>';
}
function buttonsCard() {
  const M = D.buttons.modes;
  const opts = (sel, m = M) => Object.entries(m).map(([k, v]) => `<option value="${k}" ${sel === k ? "selected" : ""}>${esc(v)}</option>`).join("");
  return kc({
    i: "sliders",
    t: "Tombol",
    s: "Tipe tombol bawaan, per kategori, dan per perintah",
    id: "buttonsCard",
    body: `<div class="row" style="gap:12px;flex-wrap:wrap;margin-bottom:12px">
      <label class="field"><span>TIPE BAWAAN</span><select id="btMode">${opts(BT.mode)}</select></label>
      <label class="row small" style="gap:10px"><span class="sw"><input type="checkbox" id="btHor" ${BT.horizontal ? "checked" : ""}><span></span></span>Tombol horizontal otomatis</label>
      <label class="row small" style="gap:10px"><span class="sw"><input type="checkbox" id="btSheet" ${BT.sheet ? "checked" : ""}><span></span></span>Bottom sheet (daftar dalam daftar)</label></div>
      <b class="small">Per kategori</b><div style="margin:8px 0">${mapRows(BT.categories, "bc", M)}</div>
      <div class="row" style="gap:8px;margin-bottom:12px"><input id="btcName" placeholder="kategori, mis. Game" style="max-width:160px"><select id="btcMode">${opts("list")}</select><button class="btn sm" id="btcAdd">+ Tambah</button></div>
      <b class="small">Per perintah</b><div style="margin:8px 0">${mapRows(BT.plugins, "bp", M)}</div>
      <div class="row" style="gap:8px;margin-bottom:12px"><input id="btpName" placeholder="perintah, mis. menu" style="max-width:160px"><select id="btpMode">${opts("list")}</select><button class="btn sm" id="btpAdd">+ Tambah</button></div>
      <div class="mut small" style="margin-bottom:10px">Chat: <code>.btntype list|type|legacy|reset &lt;perintah&gt;</code> (menimpa pengaturan ini).</div>
      <button class="btn pri" id="btSave">Simpan</button>`
  });
}
function bindButtons() {
  $("#btMode").onchange = e => (BT.mode = e.target.value);
  $("#btHor").onchange = e => (BT.horizontal = e.target.checked);
  $("#btSheet").onchange = e => (BT.sheet = e.target.checked);
  for (const [attr, key] of [["bc", "categories"], ["bp", "plugins"]]) {
    $$(`[data-${attr}]`).forEach(s => (s.onchange = () => (BT[key][s.dataset[attr]] = s.value)));
    $$(`[data-${attr}del]`).forEach(b => (b.onclick = () => { delete BT[key][b.dataset[attr + "del"]]; draw(); }));
  }
  $("#btcAdd").onclick = () => { const n = $("#btcName").value.trim(); if (n) { BT.categories[n] = $("#btcMode").value; draw(); } };
  $("#btpAdd").onclick = () => { const n = $("#btpName").value.trim().toLowerCase(); if (n) { BT.plugins[n] = $("#btpMode").value; draw(); } };
  $("#btSave").onclick = async () => {
    const r = await run(() => api("/api/custom/buttons", { method: "POST", body: BT }), "Tombol disimpan");
    if (r) { D = r; BT = structuredClone(r.buttons); draw(); }
  };
}
let RS = null;
function respondCard() {
  const opts = sel =>
    Object.entries(D.respond.modes)
      .map(([k, v]) => `<option value="${k}" ${sel === k ? "selected" : ""}>${esc(v)}</option>`)
      .join("");
  const rows = Object.entries(RS.plugins)
    .map(
      ([k, v]) =>
        `<div class="row" style="gap:8px;margin-bottom:6px"><code style="min-width:90px">${esc(k)}</code><select data-rk="${esc(k)}">${opts(v)}</select><button class="btn sm danger" data-rdel="${esc(k)}">×</button></div>`
    )
    .join("");
  return kc({
    i: "send",
    t: "Gaya Respons",
    s: "Jenis respon media fitur seperti .sc: normal, annotation, atau rich",
    id: "respondCard",
    body: `<label class="field"><span>BAWAAN</span><select id="rsDef">${opts(RS.default)}</select></label>
      <label class="field" style="margin-top:12px"><span>TIPE PENGIRIMAN MEDIA (gambar / video / audio / dokumen)</span><select id="rsMedia">${opts(RS.media || "normal")}</select></label>
      <div style="margin:12px 0">${rows || '<div class="mut small">Belum ada pengecualian per perintah.</div>'}</div>
      <b class="small">Media per perintah</b>
      <div style="margin:8px 0">${mapRows(RS.mediaPlugins || {}, "rm", D.respond.modes)}</div>
      <div class="row" style="gap:8px;margin-bottom:12px"><input id="rsmName" placeholder="perintah media, mis. ytmp3" style="max-width:190px"><select id="rsmMode">${opts("rich")}</select><button class="btn sm" id="rsmAdd">+ Tambah</button></div>
      <div class="row" style="gap:8px;margin-bottom:12px"><input id="rsName" placeholder="perintah, mis. sc" style="max-width:160px"><select id="rsMode">${opts("rich")}</select><button class="btn sm" id="rsAdd">+ Tambah</button></div>
      <div class="mut small" style="margin-bottom:10px">Perintah chat: <code>.respon normal|annotation|rich [perintah]</code> · media: <code>.respon media normal|annotation|rich [perintah]</code></div>
      <button class="btn pri" id="rsSave">Simpan</button>`
  });
}
function bindRespond() {
  $("#rsDef").onchange = e => (RS.default = e.target.value);
  $("#rsMedia").onchange = e => (RS.media = e.target.value);
  $$("[data-rk]").forEach(s => (s.onchange = () => (RS.plugins[s.dataset.rk] = s.value)));
  $$("[data-rdel]").forEach(
    b =>
      (b.onclick = () => {
        delete RS.plugins[b.dataset.rdel];
        draw();
      })
  );
  RS.mediaPlugins ||= {};
  $$("[data-rm]").forEach(s => (s.onchange = () => (RS.mediaPlugins[s.dataset.rm] = s.value)));
  $$("[data-rmdel]").forEach(b => (b.onclick = () => { delete RS.mediaPlugins[b.dataset.rmdel]; draw(); }));
  $("#rsmAdd").onclick = () => { const n = $("#rsmName").value.trim().toLowerCase(); if (n) { RS.mediaPlugins[n] = $("#rsmMode").value; draw(); } };
  $("#rsAdd").onclick = () => {
    const n = $("#rsName").value.trim().toLowerCase();
    if (!n) return;
    RS.plugins[n] = $("#rsMode").value;
    draw();
  };
  $("#rsSave").onclick = async () => {
    const r = await run(
      () => api("/api/custom/respond", { method: "POST", body: RS }),
      "Gaya respons disimpan"
    );
    if (r) {
      D = r;
      RS = structuredClone(r.respond);
      draw();
    }
  };
}
let Q = null;
function quoteCard() {
  const fakes = Q.fakes || [];
  const sel = Math.min(Math.max(Number(Q.sel) || 0, 0), Math.max(0, fakes.length - 1));
  const rows = fakes
    .map(
      (f, i) =>
        `<div class="qrow ${i === sel ? "on" : ""}" data-i="${i}" data-sel="${i}"><label class="sw"><input type="checkbox" data-k="enabled" ${f.enabled ? "checked" : ""} aria-label="aktif"><span></span></label>
    <select data-k="kind" aria-label="jenis">${Object.entries(D.quote.kinds)
      .map(([k, v]) => `<option value="${k}" ${f.kind === k ? "selected" : ""}>${esc(v)}</option>`)
      .join("")}</select>
    <input data-k="name" placeholder="Nama pengirim" value="${esc(f.name)}"><input class="wide" data-k="text" placeholder="Isi / teks" value="${esc(f.text)}"><button class="btn sm danger" data-del="${i}" aria-label="hapus">×</button></div>`
    )
    .join("");
  const f = fakes[sel] || {
    id: "",
    name: "{bot}",
    kind: "text",
    number: "",
    text: "{text}",
    ext: "pdf",
    thumb: "",
    media: "",
    time: "",
    date: "",
    forwarded: false,
    viewOnce: false,
    enabled: true
  };
  const docLike = f.kind === "document" || f.kind === "image" || f.kind === "video";
  return kc({
    i: "send",
    t: "Reply / Quote",
    s: "Mode kutipan + fake quote kustom penuh (nama, jam, tanggal, media, diteruskan, sekali lihat)",
    id: "quoteCard",
    actions: `<button class="btn sm" id="qAdd">+ Fake quote</button>`,
    body: `<div class="row" style="flex-wrap:wrap;gap:18px;margin-bottom:14px"><div class="seg" id="qMode">${Object.entries(
      D.quote.modes
    )
      .map(
        ([k, v]) =>
          `<button data-v="${k}" class="${Q.mode === k ? "on" : ""}">${esc(v.split(" (")[0])}</button>`
      )
      .join("")}</div>
      <label class="row small" style="gap:10px"><span class="sw"><input type="checkbox" id="qIncl" ${Q.includeNormal ? "checked" : ""}><span></span></span>Mode acak ikut menyertakan reply normal</label></div>
      <div class="col2" style="gap:16px;align-items:start">
        <div class="stack" style="gap:10px">
          <div class="qlist">${rows || '<div class="mut small">Belum ada fake quote.</div>'}</div>
          <div class="mut small">Placeholder: ${D.quote.vars.map(v => "<code>{" + v + "}</code>").join(" ")} · Perintah chat: <code>.setquote list</code></div>
          <div class="card" style="padding:12px;border:1px solid var(--line);border-radius:12px">
            <div class="mut small" style="margin-bottom:8px">DETAIL FAKE TERPILIH${f.id ? ` · <code>${esc(f.id)}</code>` : ""}</div>
            <div class="row">${fld("q_dName", "NAMA PENGIRIM", f.name, "{bot}")}${fld("q_dNumber", "NOMOR (kosong = bot)", f.number, "628…")}</div>
            <label class="field"><span>JENIS</span><select id="q_dKind">${Object.entries(D.quote.kinds)
              .map(([k, v]) => `<option value="${k}" ${f.kind === k ? "selected" : ""}>${esc(v)}</option>`)
              .join("")}</select></label>
            <label class="field"><span>TEKS / CAPTION</span><textarea id="q_dText" rows="2" spellcheck="false">${esc(f.text)}</textarea></label>
            <div class="row">${fld("q_dTime", "JAM (HH:MM)", f.time, "21:45")}${fld("q_dDate", "TANGGAL (YYYY-MM-DD)", f.date, "2026-12-31")}</div>
            ${f.kind === "document" ? `<label class="field"><span>EKSTENSI DOKUMEN</span><select id="q_dExt">${(D.quote.exts || [])
              .map(x => `<option value="${x}" ${f.ext === x ? "selected" : ""}>${esc(x)}</option>`)
              .join("")}</select></label>` : ""}
            ${docLike ? fld("q_dMedia", "URL GAMBAR / VIDEO KUTIPAN", f.media || "", "https://…/foto.jpg") : ""}
            <div class="row" style="gap:14px;flex-wrap:wrap">
              <label class="row small" style="gap:8px"><span class="sw"><input type="checkbox" id="q_dFwd" ${f.forwarded ? "checked" : ""}><span></span></span>Diteruskan</label>
              <label class="row small" style="gap:8px"><span class="sw"><input type="checkbox" id="q_dOnce" ${f.viewOnce ? "checked" : ""}><span></span></span>Sekali lihat</label>
            </div>
            <div class="row" style="gap:8px;margin-top:10px"><button class="btn" id="q_dApply">Terapkan ke detail</button></div>
          </div>
        </div>
        <div>
          <div class="mut small" style="margin-bottom:6px">PRATINJAU KUTIPAN</div>
          <div class="wa-bubble" id="qPrev">${quotePreviewHtml(f)}</div>
          <div class="mut small" style="margin-top:8px">Kutipan ini menempel di balasan bot saat mode <b>fake</b> / <b>acak</b>.</div>
          <button class="btn pri" id="qSave" style="margin-top:12px">Simpan</button>
        </div>
      </div>`
  });
}

/** Pratinjau balon kutipan WhatsApp dari satu fake quote. */
function quotePreviewHtml(f) {
  const kind = D.quote.kinds[f.kind] || f.kind;
  const name = fillS(f.name || "{bot}");
  const text = fillS(f.text || "");
  const time = f.time || "21.45";
  const lines = [];
  if (f.forwarded) lines.push('<div class="mut small" style="font-style:italic">↪ Diteruskan</div>');
  lines.push(`<div style="font-weight:700;color:#53bdeb">${esc(name)}</div>`);
  if (f.viewOnce) lines.push('<div class="mut small">📷 Pesan sekali lihat</div>');
  if (f.kind === "image" || f.kind === "video")
    lines.push(
      `<div style="border-radius:10px;overflow:hidden;margin:6px 0;background:#1f2c34;min-height:88px;display:flex;align-items:center;justify-content:center">${
        f.media
          ? `<img src="${esc(f.media)}" alt="pratinjau" style="max-width:100%;display:block" onerror="this.replaceWith(document.createTextNode('🖼 pratinjau media'))">`
          : `<span class="mut small">🖼 ${esc(kind)}</span>`
      }</div>`
    );
  if (f.kind === "document")
    lines.push(`<div class="mut small" style="margin:6px 0">📄 ${esc(name)}.${esc(f.ext || "pdf")} · 2,4 MB</div>`);
  if (f.kind === "location") lines.push('<div class="mut small" style="margin:6px 0">📍 Lokasi dibagikan</div>');
  if (f.kind === "contact") lines.push('<div class="mut small" style="margin:6px 0">👤 Kartu kontak</div>');
  if (f.kind === "order") lines.push('<div class="mut small" style="margin:6px 0">🧾 Pesanan</div>');
  if (text) lines.push(`<div>${esc(text).replace(/\n/g, "<br>")}</div>`);
  lines.push(`<div class="mut small" style="text-align:right">${esc(time)} ✓✓</div>`);
  return `<div style="border-left:3px solid #53bdeb;padding:6px 10px;border-radius:8px;background:rgba(255,255,255,.04)">${lines.join("")}</div>`;
}

function bindQuote() {
  $$("#qMode button").forEach(
    b =>
      (b.onclick = () => {
        Q.mode = b.dataset.v;
        $$("#qMode button").forEach(x => x.classList.toggle("on", x === b));
      })
  );
  $("#qIncl").onchange = e => (Q.includeNormal = e.target.checked);
  $$(".qrow").forEach(r =>
    $$("[data-k]", r).forEach(el =>
      el.addEventListener(
        el.type === "checkbox" || el.tagName === "SELECT" ? "change" : "input",
        () => {
          Q.fakes[+r.dataset.i][el.dataset.k] = el.type === "checkbox" ? el.checked : el.value;
          if (el.dataset.k === "kind") draw(); // kolom ekstensi/preview mengikuti jenis
        }
      )
    )
  );
  $$("[data-sel]").forEach(
    r =>
      (r.onclick = ev => {
        if (ev.target.closest("[data-k],[data-del]")) return; // klik kolom = edit, bukan pilih
        Q.sel = +r.dataset.sel;
        draw();
      })
  );
  $$("[data-del]").forEach(
    b =>
      (b.onclick = () => {
        Q.fakes.splice(+b.dataset.del, 1);
        Q.sel = 0;
        draw();
      })
  );
  $("#qAdd").onclick = () => {
    Q.fakes.push({
      id: "",
      name: "{bot}",
      kind: "text",
      number: "",
      text: "{text}",
      ext: "pdf",
      thumb: "",
      media: "",
      time: "",
      date: "",
      forwarded: false,
      viewOnce: false,
      enabled: true
    });
    Q.sel = Q.fakes.length - 1;
    draw();
  };
  // detail → fake terpilih
  const sel = Math.min(Number(Q.sel) || 0, Math.max(0, Q.fakes.length - 1));
  const f = Q.fakes[sel];
  if (f) {
    const bind = (id, key, cast = v => v) => {
      const el = $(id);
      if (!el) return;
      el.addEventListener(el.type === "checkbox" ? "change" : "input", () => {
        f[key] = cast(el.type === "checkbox" ? el.checked : el.value);
        const pv = $("#qPrev");
        if (pv) pv.innerHTML = quotePreviewHtml(f);
      });
    };
    bind("#q_dName", "name");
    bind("#q_dNumber", "number");
    bind("#q_dText", "text");
    bind("#q_dTime", "time");
    bind("#q_dDate", "date");
    bind("#q_dMedia", "media");
    bind("#q_dFwd", "forwarded");
    bind("#q_dOnce", "viewOnce");
    const k = $("#q_dKind");
    if (k) k.onchange = () => { f.kind = k.value; draw(); };
    const ex = $("#q_dExt");
    if (ex) ex.onchange = () => { f.ext = ex.value; };
    const apply = $("#q_dApply");
    if (apply)
      apply.onclick = () => {
        $("#qPrev").innerHTML = quotePreviewHtml(f);
        if (typeof toast === "function") toast("Detail diterapkan — klik Simpan untuk menyimpan");
      };
  }
  $("#qSave").onclick = async () => {
    const r = await run(
      () => api("/api/custom/quote", { method: "POST", body: Q }),
      "Reply disimpan"
    );
    if (r) {
      D = r;
      Q = structuredClone(r.quote);
      Q.sel = sel;
      draw();
    }
  };
}

// ── Gaya font + sinkron tema ke semua plugin ──
let ST = null;
function styleCard() {
  const fonts = ST.fonts
    .map(
      f =>
        `<button class="fontopt ${ST.font === f.id ? "on" : ""}" data-f="${f.id}"><b>${esc(f.name)}</b><span>${esc(f.sample)}</span></button>`
    )
    .join("");
  return kc({
    i: "palette",
    t: "Gaya Font & Sinkron Plugin",
    s: "Tema aktif + font berlaku untuk semua balasan plugin",
    id: "styleCard",
    body: `<label class="row small" style="gap:10px;margin-bottom:12px"><span class="sw"><input type="checkbox" id="stTheme" ${ST.themeOnPlugins ? "checked" : ""}><span></span></span>Terapkan tema aktif ke semua plugin (judul, kotak ┌│└, bullet)</label>
      <label class="row small" style="gap:10px;margin-bottom:12px"><span class="sw"><input type="checkbox" id="stSync" ${ST.syncConsole ? "checked" : ""}><span></span></span>Samakan tema konsol/log dengan tema bot (ganti tema bot = log ikut berganti)</label>
      <label class="row small" style="gap:10px;margin-bottom:12px"><span class="sw"><input type="checkbox" id="stTidy" ${ST.tidyText ? "checked" : ""}><span></span></span>Rapikan sintaks WhatsApp otomatis (**tebal** → *tebal*, judul KAPITAL, spasi/baris berlebih)</label>
      <label class="field" style="max-width:320px;margin-bottom:12px"><span>TEMA KONSOL / LOG TERMINAL${ST.syncConsole ? " (otomatis mengikuti tema bot)" : ""}</span><select id="stConsole">${ST.consoleThemes.map(t => `<option value="${esc(t.id)}" ${ST.consoleTheme === t.id ? "selected" : ""}>${esc(t.name)}</option>`).join("")}</select></label>
      <div class="fontgrid">${fonts}</div>
      <div class="mut small" style="margin:14px 0 6px">TEMA & FONT PER KATEGORI (kosong = ikut global)</div>
      <div class="catgrid">${ST.categories
        .map(
          c => `<div class="catrow"><b>${esc(c)}</b>
        <select data-ct="${esc(c)}"><option value="">Tema global</option>${D.themes.map(t => `<option value="${esc(t.id)}" ${ST.categoryThemes?.[c] === t.id ? "selected" : ""}>${esc(t.name)}</option>`).join("")}</select>
        <select data-cf="${esc(c)}"><option value="">Font global</option>${ST.fonts.map(f => `<option value="${esc(f.id)}" ${ST.categoryFonts?.[c] === f.id ? "selected" : ""}>${esc(f.id)}</option>`).join("")}</select></div>`
        )
        .join("")}</div>
      <div class="mut small" style="margin:10px 0">Perintah chat: <code>.setstyle tema neoxr</code> · <code>.setstyle font bold</code>. Perintah, URL, mention & blok kode tidak diubah.</div>
      <button class="btn pri" id="stSave">Simpan</button>`
  });
}
function bindStyle() {
  $$(".fontopt").forEach(
    b =>
      (b.onclick = () => {
        ST.font = b.dataset.f;
        $$(".fontopt").forEach(x => x.classList.toggle("on", x === b));
      })
  );
  $("#stConsole").onchange = e => {
    ST.consoleTheme = e.target.value;
    ST.syncConsole = false; // memilih manual = melepas sinkron
    $("#stSync").checked = false;
  };
  $("#stSync").onchange = e => (ST.syncConsole = e.target.checked);
  $("#stTidy").onchange = e => (ST.tidyText = e.target.checked);
  $("#stTheme").onchange = e => (ST.themeOnPlugins = e.target.checked);
  $$("[data-ct]").forEach(
    el =>
      (el.onchange = () => {
        (ST.categoryThemes ||= {})[el.dataset.ct] = el.value;
        if (!el.value) delete ST.categoryThemes[el.dataset.ct];
      })
  );
  $$("[data-cf]").forEach(
    el =>
      (el.onchange = () => {
        (ST.categoryFonts ||= {})[el.dataset.cf] = el.value;
        if (!el.value) delete ST.categoryFonts[el.dataset.cf];
      })
  );
  $("#stSave").onclick = async () => {
    const r = await run(
      () =>
        api("/api/custom/style", {
          method: "POST",
          body: {
            consoleTheme: ST.consoleTheme,
            syncConsole: ST.syncConsole,
            tidyText: ST.tidyText,
            font: ST.font,
            themeOnPlugins: ST.themeOnPlugins,
            categoryThemes: ST.categoryThemes || {},
            categoryFonts: ST.categoryFonts || {}
          }
        }),
      "Gaya disimpan"
    );
    if (r) {
      D = r;
      ST = structuredClone(r.style);
      draw();
    }
  };
}
/* ---------- Reaksi status & loading (mode react / edit / off) ---------- */
let RX = null;
const RX_ROWS = [
  ["wait", "Menunggu", "Perintah sedang diproses", ["⏳", "⌛", "🕒", "🔄", "💭"]],
  ["success", "Sukses", "Perintah selesai", ["✅", "☑️", "✔️", "🎉", "👍"]],
  ["error", "Error", "Perintah gagal", ["❌", "💥", "😵", "👎"]],
  ["warn", "Peringatan", "Input kurang / ditolak", ["⚠️", "❗", "🤔", "🙏"]],
  ["info", "Info", "Informasi / petunjuk", ["ℹ️", "💡", "📢", "📌"]],
  ["deny", "Ditolak", "Akses / limit ditolak", ["🚫", "⛔", "🔒", "✋"]],
  ["search", "Mencari", "Pencarian", ["🔍", "🔎", "🕵️", "📡"]],
  ["think", "Berpikir", "AI sedang menjawab", ["💭", "🤔", "🧠", "✨"]],
  ["download", "Unduh", "Mengunduh / mengirim file", ["📥", "⬇️", "📦", "🚚"]]
];
const RX_MODES = [
  ["react", "Reaksi emoji", "Emoji pada pesan perintah (⏳ → ✅)"],
  ["edit", "Loading edit pesan", "Satu pesan yang di-edit: tulisan + bar animasi"],
  ["normal", "Pesan teks biasa", "Pesan \"Sedang memproses…\" dikirim dan dibiarkan"],
  ["timed", "Teks, hapus setelah durasi", "Pesan tunggu dihapus otomatis N ms setelah selesai (atur di Hapus setelah)"],
  ["off", "Mati", "Tanpa reaksi / loading sama sekali"]
];
const rxPreviewText = () => {
  const L = RX.loading,
    f = [...(L.fill || "")][0],
    e = [...(L.empty || "")][0],
    base = RX.barStyles[L.style] || RX.barStyles.block,
    w = Math.max(4, Math.min(30, +L.width || 10)),
    n = Math.round(w * 0.4);
  const bar = (f || base[0]).repeat(n) + (e || base[1]).repeat(w - n);
  return String(L.template || "")
    .replace(/\{icon\}/g, RX.wait)
    .replace(/\{text\}/g, L.text)
    .replace(/\{dots\}/g, "..")
    .replace(/\{bar\}/g, bar)
    .replace(/\{pct\}/g, "40")
    .replace(/\{sec\}/g, "3");
};
function reactionCard() {
  const rows = RX_ROWS.map(
    ([k, label, hint, presets]) =>
      `<div class="rxrow"><label class="field" style="width:110px;flex:none"><span>${label.toUpperCase()}</span><input data-rx="${k}" maxlength="16" value="${esc(RX[k])}" style="font-size:1.25rem;text-align:center" autocomplete="off"></label><div class="stack" style="gap:6px;min-width:0"><span class="mut small">${hint}</span><div class="row" style="gap:6px;flex-wrap:wrap">${presets.map(e => `<button type="button" class="btn sm" data-rxp="${k}" data-e="${e}">${e}</button>`).join("")}</div></div></div>`
  ).join("");
  const L = RX.loading,
    inp = (k, label, extra = "") =>
      `<label class="field"><span>${label}</span><input data-lo="${k}" value="${esc(L[k] ?? "")}" ${extra} autocomplete="off"></label>`;
  const finishVal = typeof L.finish === "string" ? L.finish : "delete";
  return kc({
    i: "sliders",
    t: "Reaksi & Loading",
    s: "Pilih metode indikator proses: reaksi emoji, loading edit pesan, atau mati",
    id: "rxCard",
    body: `<div class="field" style="margin-bottom:12px"><span>METODE</span><div class="row" style="gap:8px;flex-wrap:wrap">${RX_MODES.map(([v, l, h]) => `<label class="btn sm ${RX.mode === v ? "pri" : ""}" title="${esc(h)}" style="cursor:pointer"><input type="radio" name="rxMode" value="${v}" ${RX.mode === v ? "checked" : ""} style="display:none">${l}</label>`).join("")}</div><span class="mut small" id="rxModeHint">${esc(RX_MODES.find(m => m[0] === RX.mode)[2])}</span></div>
      <label class="row small" style="gap:10px;margin-bottom:14px"><span class="sw"><input type="checkbox" id="rxAuto" ${RX.auto ? "checked" : ""}><span></span></span>Otomatis: bot memulai indikator saat perintah mulai & menutupnya saat selesai / gagal (untuk fitur yang belum mengatur sendiri)</label>
      <div class="stack" style="gap:12px" id="rxEmoji">${rows}</div>
      <div class="mut small" style="margin:12px 0">Berlaku untuk semua plugin tanpa diubah: reaksi ⏳ ✅ ❌ ⚠️ ℹ️ 🚫 🔍 💭 📥 bawaan plugin diganti emoji di atas. Emoji lain tidak diubah.</div>
      <div id="rxLoading" class="stack" style="gap:10px;border-top:1px solid var(--line,#ffffff18);padding-top:14px">
        <b class="small">Loading edit pesan</b>
        <div class="grid2" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px">
          ${inp("text", "TULISAN LOADING")}
          <label class="field"><span>GAYA BAR</span><select data-lo="style">${RX.barStyleIds.map(id => `<option value="${id}" ${id === L.style ? "selected" : ""}>${id}${RX.barStyles[id] ? "  " + RX.barStyles[id].join("") : ""}</option>`).join("")}</select></label>
          ${inp("fill", "ISI (CUSTOM / TIMPA)", 'maxlength="2"')}
          ${inp("empty", "KOSONG (CUSTOM / TIMPA)", 'maxlength="2"')}
          ${inp("width", "PANJANG BAR (4-30)", 'type="number" min="4" max="30"')}
          ${inp("interval", "INTERVAL EDIT (ms, min 800)", 'type="number" min="800"')}
          ${inp("maxEdits", "MAKS EDIT", 'type="number" min="1"')}
          <label class="field"><span>JENIS PESAN TUNGGU</span><select data-lo="kind">${[
            ["text", "Teks + bar (di-edit)"],
            ["plain", "Satu baris teks"],
            ["sticker", "Stiker"]
          ]
            .map(([v, l]) => `<option value="${v}" ${v === (L.kind || "text") ? "selected" : ""}>${l}</option>`)
            .join("")}</select></label>
          ${inp("sticker", "STIKER (URL / path, jenis Stiker)")}
          ${inp("deleteAfter", "HAPUS SETELAH (ms, 0 = tidak)", 'type="number" min="0"')}
          <label class="field"><span>SETELAH SELESAI</span><select data-lo="finish">${[
            ["delete", "Hapus pesan"],
            ["edit", "Ubah jadi teks hasil"],
            ["keep", "Biarkan (bar 100%)"]
          ]
            .map(
              ([v, l]) => `<option value="${v}" ${v === finishVal ? "selected" : ""}>${l}</option>`
            )
            .join("")}</select></label>
        </div>
        ${inp("template", "TEMPLATE  ({icon} {text} {dots} {bar} {pct} {sec})")}
        <div class="grid2" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px">
          ${["search", "think", "download"].map(k => `<label class="field"><span>TEKS ${k.toUpperCase()}</span><input data-lot="${k}" value="${esc(L.texts[k] || "")}" autocomplete="off"></label>`).join("")}
          ${["success", "error", "warn"].map(k => `<label class="field"><span>HASIL ${k.toUpperCase()}</span><input data-lod="${k}" value="${esc(L.done[k] || "")}" autocomplete="off"></label>`).join("")}
        </div>
        <div><span class="mut small">PRATINJAU</span><pre id="rxPrev" style="margin:4px 0 0;white-space:pre-wrap">${esc(rxPreviewText())}</pre></div>
      </div>
      <div class="row" style="gap:8px;margin-top:14px"><button class="btn pri" id="rxSave">Simpan</button><button class="btn" id="rxReset">Kembalikan bawaan</button></div>`
  });
}
function bindReactions() {
  const prev = () => ($("#rxPrev").textContent = rxPreviewText());
  const vis = () => {
    $("#rxEmoji").style.display = RX.mode === "off" ? "none" : "";
    $("#rxLoading").style.display = ["edit", "timed"].includes(RX.mode) ? "" : "none";
    $("#rxModeHint").textContent = RX_MODES.find(m => m[0] === RX.mode)[2];
    $$("label[title] > input[name=rxMode]").forEach(i =>
      i.parentElement.classList.toggle("pri", i.checked)
    );
  };
  $$("input[name=rxMode]").forEach(
    i =>
      (i.onchange = () => {
        RX.mode = i.value;
        RX.enabled = i.value !== "off";
        vis();
      })
  );
  vis();
  $("#rxAuto").onchange = e => (RX.auto = e.target.checked);
  $$("[data-rx]").forEach(el => (el.oninput = () => (RX[el.dataset.rx] = el.value.trim())));
  $$("[data-rxp]").forEach(
    b =>
      (b.onclick = () => {
        RX[b.dataset.rxp] = b.dataset.e;
        $(`[data-rx="${b.dataset.rxp}"]`).value = b.dataset.e;
        prev();
      })
  );
  $$("[data-lo]").forEach(el => {
    const h = () => {
      RX.loading[el.dataset.lo] = el.value;
      prev();
    };
    el.oninput = h;
    el.onchange = h;
  });
  $$("[data-lot]").forEach(
    el => (el.oninput = () => (RX.loading.texts[el.dataset.lot] = el.value))
  );
  $$("[data-lod]").forEach(el => (el.oninput = () => (RX.loading.done[el.dataset.lod] = el.value)));
  const send = async (body, msg) => {
    const r = await run(() => api("/api/custom/reactions", { method: "POST", body }), msg);
    if (r) {
      D = r;
      RX = structuredClone(r.reactions);
      draw();
    }
  };
  $("#rxSave").onclick = () => {
    const L = RX.loading;
    send(
      {
        mode: RX.mode,
        auto: RX.auto,
        ...Object.fromEntries(RX_ROWS.map(([k]) => [k, RX[k]])),
        loading: {
          text: L.text,
          template: L.template,
          style: L.style,
          fill: L.fill,
          empty: L.empty,
          width: L.width,
          interval: L.interval,
          maxEdits: L.maxEdits,
          finish: L.finish,
          kind: L.kind,
          sticker: L.sticker,
          deleteAfter: L.deleteAfter,
          texts: L.texts,
          done: L.done
        }
      },
      "Reaksi disimpan"
    );
  };
  $("#rxReset").onclick = () => send({ reset: true }, "Reaksi dikembalikan ke bawaan");
}
/* ---------- Merek di pesan (author / watermark / footer) ---------- */
let BR = null;
const BR_ROWS = [
  [
    "footer",
    "Footer bermerek",
    "Baris kecil “nama • …” di bawah pesan tombol. Footer berisi petunjuk milik fitur tidak ikut hilang."
  ],
  [
    "title",
    "Judul & subjudul bermerek",
    "“– nama • assistant / Bot Assistant” di header setiap pesan tombol."
  ],
  [
    "forwarded",
    "Label “Diteruskan” + nama saluran",
    "Penanda diteruskan dari saluran bot yang menempel di setiap balasan."
  ]
];
function brandCard() {
  return kc({
    i: "shield",
    t: "Merek di Pesan",
    s: "Atur seberapa banyak nama / watermark tampil — bawaan: minimal",
    id: "brCard",
    body: `<div class="stack" style="gap:12px">${BR_ROWS.map(
      ([k, label, hint]) =>
        `<label class="row" style="gap:12px;align-items:flex-start"><span class="sw"><input type="checkbox" data-br="${k}" ${BR[k] ? "checked" : ""}><span></span></span><span><b>${label}</b><br><span class="mut small">${hint}</span></span></label>`
    ).join("")}</div>
      <div class="mut small" style="margin:12px 0">Nama bot, footer, dan watermark diubah di menu Profil. Berlaku untuk semua plugin tanpa diubah.</div>
      <div class="row" style="gap:8px"><button class="btn pri" id="brSave">Simpan</button><button class="btn" id="brReset">Kembalikan bawaan</button></div>`
  });
}
function bindBrand() {
  $$("[data-br]").forEach(el => (el.onchange = () => (BR[el.dataset.br] = el.checked)));
  const send = async (body, msg) => {
    const r = await run(() => api("/api/custom/brand", { method: "POST", body }), msg);
    if (r) {
      D = r;
      BR = structuredClone(r.brand);
      draw();
    }
  };
  $("#brSave").onclick = () =>
    send(
      { footer: BR.footer, title: BR.title, forwarded: BR.forwarded },
      "Pengaturan merek disimpan"
    );
  $("#brReset").onclick = () => send({ reset: true }, "Dikembalikan ke bawaan");
}
/* ---------- Gaya offer (kawai / cool / neon / minimal / kustom) ---------- */
let OF = null;
function offerCard() {
  const o = OF;
  const presets = D.offerPresets || {};
  return kc({
    i: "tag",
    t: "Gaya Offer",
    s: "Label penawaran di pesan bertombol — preset kawai, cool, neon, minimal, atau tulis sendiri",
    id: "ofCard",
    body: `<div class="col2" style="gap:16px;align-items:start">
      <div class="stack" style="gap:10px">
        <div><div class="mut small" style="margin-bottom:6px">PRESET</div><div class="tabs" id="ofPreset">${Object.entries(presets)
          .map(([id, p]) => `<button class="chip ${o.preset === id ? "on" : ""}" data-v="${esc(id)}">${esc(p.label)}</button>`)
          .join("")}</div><div class="mut small" id="ofDesc" style="margin-top:6px">${esc(presets[o.preset]?.desc || "")}</div></div>
        <div class="row"><label class="row small" style="gap:10px"><span class="sw"><input type="checkbox" id="ofOn" ${o.on ? "checked" : ""}><span></span></span>Offer aktif</label>
          <label class="field" style="max-width:220px"><span>BERLAKU UNTUK</span><select id="ofScope"><option value="menu" ${o.scope === "menu" ? "selected" : ""}>Menu saja</option><option value="semua" ${o.scope === "semua" ? "selected" : ""}>Semua pesan bertombol</option></select></label></div>
        ${fld("ofText", "TEKS OFFER", o.text, "Promo manis buat {name}")}
        <div class="row">${fld("ofCode", "KODE SALIN", o.code, "PROMO")}${fld("ofDays", "BERAKHIR (HARI, 0 = tanpa batas)", o.days, "", 'type="number" min="0" max="365"')}</div>
        ${fld("ofUrl", "URL TUJUAN", o.url, "https://…")}
        <div class="mut small">Placeholder: <code>{name}</code> nama bot · <code>{code}</code> kode otomatis · <code>{link}</code> link saluran</div>
        <div class="row" style="gap:8px"><button class="btn pri" id="ofSave">Simpan offer</button></div>
      </div>
      <div><div class="mut small" style="margin-bottom:6px">PRATINJAU LABEL</div><div class="wa-bubble" id="ofPrev"></div>
        <div class="mut small" style="margin-top:8px">Label ini muncul di atas tombol (limited_time_offer) pada menu & pesan bertombol.</div></div>
    </div>`
  });
}
function offerPreview() {
  const el = $("#ofPrev");
  if (!el) return;
  const emoji = (D.offerPresets?.[OF.preset]?.emoji || "").trim();
  const text = fillS(OF.text || "");
  const shown = emoji && !text.startsWith(emoji) ? `${emoji} ${text}` : text;
  el.innerHTML = `<div style="border:1px dashed var(--line);border-radius:12px;padding:10px;text-align:center">
    <div style="font-weight:700">${esc(shown || "—")}</div>
    <div class="mut small" style="margin-top:4px">Salin kode: <code>${esc(fillS(OF.code || "—"))}</code>${OF.days ? ` · ${OF.days} hari` : ""}</div>
    <div style="margin-top:10px;display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><span class="chip on">Menu</span><span class="chip on">All Menu</span><span class="chip on">Owner</span></div>
  </div>`;
}
function bindOffer() {
  $$("#ofPreset button").forEach(
    b =>
      (b.onclick = () => {
        OF.preset = b.dataset.v;
        const p = D.offerPresets?.[OF.preset] || {};
        if (OF.preset !== "custom") {
          OF.text = String(p.text || "").replaceAll("{name}", SAMPLE.bot);
          OF.code = String(p.code || "").replaceAll("{code}", SAMPLE.bot);
          $("#ofText").value = OF.text;
          $("#ofCode").value = OF.code;
        }
        $("#ofDesc").textContent = p.desc || "";
        $$("#ofPreset button").forEach(x => x.classList.toggle("on", x === b));
        offerPreview();
      })
  );
  $("#ofOn").onchange = e => (OF.on = e.target.checked);
  $("#ofScope").onchange = e => (OF.scope = e.target.value);
  ["ofText", "ofCode", "ofUrl"].forEach(id => {
    const el = $(id);
    if (el)
      el.oninput = () => {
        OF[id === "ofText" ? "text" : id === "ofCode" ? "code" : "url"] = el.value;
        if (id !== "ofUrl") offerPreview();
      };
  });
  const days = $("#ofDays");
  if (days) days.oninput = () => (OF.days = +days.value || 0);
  $("#ofSave").onclick = async () => {
    const r = await run(
      () =>
        api("/api/custom/offer", {
          method: "POST",
          body: { preset: OF.preset, text: OF.text, code: OF.code, url: OF.url, days: OF.days, on: OF.on, scope: OF.scope }
        }),
      "Gaya offer disimpan"
    );
    if (r) {
      D = r;
      OF = structuredClone(r.offer);
      draw();
    }
  };
  offerPreview();
}

/* ---------- Template kustom (simpan tampilan sekarang) ---------- */
let PK = null;
let MD = null;

/** Kartu status modul modern: similarity, chokidar, SQLite/better-sqlite3, Turso. */
function modCard() {
  const m = MD;
  const ok = b => (b ? '<span class="pill ok">aktif</span>' : '<span class="pill">tidak ada</span>');
  const rows = !m
    ? '<div class="mut small">Memuat status modul…</div>'
    : [
        ["similarity", `${ok(m.similarity.installed)} <span class="mut small">${m.similarity.installed ? `v${m.similarity.version} · skor ${m.similarity.provider === "similarity" ? "Dice + Damerau" : "Damerau"}` : "pakai Damerau bawaan"}</span>`],
        ["chokidar", `${ok(m.chokidar.installed)} <span class="mut small">${m.chokidar.installed ? `v${m.chokidar.version} · ${esc(m.chokidar.watchMode)}` : "pakai fs.watch"}</span>`],
        ["better-sqlite3", `<span class="pill ok">${esc(m.sqlite.driver)}</span> <span class="mut small">${Number(m.sqlite.rows).toLocaleString("id-ID")} baris${m.sqlite.dirty ? " · belum tersinkron" : ""}</span>`],
        ["Turso", `${ok(m.turso.configured && m.turso.ok)} <span class="mut small">${m.turso.configured ? (m.turso.ok ? `tersambung · ${m.turso.latencyMs} ms${m.turso.replica ? " · replica" : ""}` : `gagal: ${esc(m.turso.error || "-")}`) : "belum diatur, pakai SQLite lokal"}</span>`],
        ["Template menu", `<span class="pill ok">${m.templates.total}</span> <span class="mut small">${m.templates.ready} siap pakai</span>`]
      ]
        .map(([k, v]) => `<div class="row" style="gap:10px;justify-content:space-between"><b>${k}</b><span style="text-align:right">${v}</span></div>`)
        .join("");
  return kc({
    i: "cpu",
    t: "Modul modern",
    s: "Pustaka yang dipakai bot saat ini, sama dengan .modul di chat",
    id: "modCard",
    actions: `<button class="btn sm" id="modRefresh">Cek ulang</button>`,
    body: `<div class="stack" style="gap:8px">${rows}</div>
      <div class="mut small" style="margin-top:8px">Node ${esc(m?.node || "-")} · ${esc(m?.platform || "-")}</div>`
  });
}

let AS = null;

/** Kartu sinkron API otomatis: spesifikasi dibaca dari server, tanpa berkas data manual. */
function apiSyncCard() {
  const a = AS;
  const d = a?.spec;
  const l = a?.learn;
  const ok = b => (b ? '<span class="pill ok">ya</span>' : '<span class="pill">belum</span>');
  const umur = m => (m == null ? "belum pernah" : m < 90 ? `${m} menit lalu` : `${Math.round(m / 60)} jam lalu`);
  const rows = !a
    ? '<div class="mut small">Memuat status sinkron API…</div>'
    : [
        ["Sumber", `<span class="mut small">${esc(d.base || "-")}</span>`],
        ["Rute server", `<span class="pill ok">${Number(d.routes).toLocaleString("id-ID")}</span> <span class="mut small">${Number(d.families).toLocaleString("id-ID")} keluarga · ${Number(d.versions).toLocaleString("id-ID")} versi</span>`],
        ["Diperbarui", `<span class="mut small">${esc(umur(d.ageMinutes))}${d.refreshing ? " · sedang menyegarkan" : ""}</span>`],
        ["Versi menjawab", `<span class="pill ok">${Number(l?.ok || 0)}</span> <span class="mut small">${Number(l?.dead || 0)} versi mati · ${Number(l?.params || 0)} param dipelajari</span>`],
        ["Obrolan AI", `<span class="pill ok">${Number(l?.chats || 0)}</span> <span class="mut small">dikenali otomatis dari plugin</span>`],
        ["Berkas manual", `${ok(false)} <span class="mut small">api-spec.json & chat-specs.json tidak dipakai lagi</span>`]
      ]
        .map(([k, v]) => `<div class="row" style="gap:10px;justify-content:space-between"><b>${k}</b><span style="text-align:right">${v}</span></div>`)
        .join("");
  return kc({
    i: "refresh",
    t: "Sinkron API otomatis",
    s: "Spesifikasi endpoint dibaca dari server saat bot jalan, lalu versi yang hidup dipelajari dari panggilan sungguhan",
    id: "asCard",
    actions: `<button class="btn sm" id="asRefresh">Segarkan sekarang</button>`,
    body: `<div class="stack" style="gap:8px">${rows}</div>
      <div class="mut small" style="margin-top:8px">Di chat: .apisync status · .apisync cari &lt;kata&gt; · .apisync segarkan</div>`
  });
}

let HT = null;

/** Kartu tampilan HTML: semua berkas di data/html/ (kartu rich, papan game, kartu RPG). */
function htmlCard() {
  const h = HT;
  const rows = !h
    ? '<div class="mut small">Memuat daftar HTML…</div>'
    : h.folders
        .map(
          f =>
            `<div class="row" style="gap:10px;justify-content:space-between"><b>${esc(f.folder)}</b><span class="mut small">${f.files} berkas · ${(f.bytes / 1024).toFixed(1)} KB</span></div>`
        )
        .join("");
  const list = !h
    ? ""
    : h.files
        .map(
          f =>
            `<div class="row" data-htrow="${esc(f.name.toLowerCase())}" style="gap:8px;justify-content:space-between"><span><b>${esc(f.name)}</b> <span class="mut small">· ${(f.bytes / 1024).toFixed(1)} KB · ${f.mode === "js" ? "template JS" : "mustache"}</span></span><button class="btn sm" data-htopen="${esc(f.name)}">Edit</button></div>`
        )
        .join("");
  return kc({
    i: "code",
    t: "Tampilan HTML",
    s: "Kartu rich, papan game, dan kartu RPG tersimpan sebagai berkas di data/html/ — bisa diedit langsung dari sini",
    id: "htCard",
    actions: `<button class="btn sm" id="htReload">Muat ulang</button>`,
    body: `<div class="stack" style="gap:8px">${rows}</div>
      <div class="mut small" style="margin-top:8px">${h ? `${h.total} berkas · ${(h.bytes / 1024).toFixed(1)} KB` : ""} · daftar dibaca otomatis oleh data/html/index.js</div>
      <div class="row" style="gap:8px;margin-top:12px;align-items:center;justify-content:space-between">
        <div class="mut small">BERKAS</div>
        <input class="inp" id="htSearch" placeholder="Cari nama berkas…" style="max-width:260px" />
      </div>
      <div class="stack" style="gap:6px;max-height:260px;overflow:auto" id="htList">${list || '<div class="mut small">Belum ada berkas.</div>'}</div>
      <div id="htEdit" class="stack" style="gap:8px;margin-top:12px;display:none">
        <div class="row" style="gap:8px;align-items:center;justify-content:space-between"><b id="htName">-</b><span class="mut small" id="htMeta"></span></div>
        <textarea class="inp" id="htBody" rows="12" spellcheck="false" style="font-family:ui-monospace,Menlo,monospace;font-size:12px"></textarea>
        <div class="row" style="gap:8px"><button class="btn sm pri" id="htSave">Simpan</button><button class="btn sm" id="htCancel">Tutup</button></div>
      </div>
      <div class="mut small" style="margin-top:8px">Di chat: .html list · .html lihat &lt;nama&gt; · .html simpan &lt;nama&gt; (balas kode HTML)</div>`
  });
}

function bindHtmlCard() {
  const reload = $("#htReload");
  if (reload)
    reload.onclick = async () => {
      HT = await run(() => api("/api/html"), "");
      if (HT && D) draw();
    };
  const search = $("#htSearch");
  if (search)
    search.oninput = () => {
      const q = search.value.trim().toLowerCase();
      $$("[data-htrow]").forEach(r => {
        r.style.display = !q || r.dataset.htrow.includes(q) ? "" : "none";
      });
    };
  const open = async name => {
    const r = await run(() => api(`/api/html/${encodeURIComponent(name)}`), "");
    if (!r?.ok) return;
    const box = $("#htEdit");
    if (!box) return;
    box.style.display = "";
    $("#htName").textContent = r.name;
    $("#htMeta").textContent = `${(r.bytes / 1024).toFixed(1)} KB · ${r.lines} baris · ${r.mode === "js" ? "template JS" : "mustache"} · ${r.vars.length} variabel`;
    $("#htBody").value = r.body;
  };
  $$("[data-htopen]").forEach(b => (b.onclick = () => open(b.dataset.htopen)));
  const cancel = $("#htCancel");
  if (cancel) cancel.onclick = () => ($("#htEdit").style.display = "none");
  const save = $("#htSave");
  if (save)
    save.onclick = async () => {
      const name = $("#htName").textContent;
      const body = $("#htBody").value;
      save.disabled = true;
      const r = await run(() => api("/api/html", { method: "POST", body: { name, body } }), `Tersimpan: ${name}`);
      save.disabled = false;
      if (r?.ok) {
        HT = await run(() => api("/api/html"), "");
        if (HT && D) draw();
      }
    };
}

function packCard() {
  const mine = PK?.mine || [];
  const packs = PK?.packs || [];
  return kc({
    i: "layers",
    t: "Template Kustom",
    s: "Simpan kombinasi tampilan sekarang sebagai template sendiri, lalu pakai kapan saja",
    id: "pkCard",
    actions: `<button class="btn sm" id="pkSaveCur">+ Simpan tampilan ini</button>`,
    body: `<div class="col2" style="gap:16px;align-items:start">
      <div class="stack" style="gap:10px">
        <div class="row">${fld("pkId", "ID TEMPLATE", "", "gayaku")}${fld("pkLabel", "NAMA", "", "Gaya Saya")}</div>
        <div class="mut small">Template menyimpan tema, bingkai pesan, header, mode tombol, offer, posisi teks, susunan & isi tombol.</div>
        <div class="mut small" style="margin-top:4px">TEMPLATE SAYA (${mine.length})</div>
        <div class="stack" style="gap:8px">${
          mine
            .map(
              m => `<div class="row" style="gap:8px;justify-content:space-between"><span><b>${esc(m.label)}</b> <span class="mut small">· ${esc(m.info)}</span></span>
          <span class="row" style="gap:6px"><button class="btn sm" data-pkview="${esc(m.id)}">Lihat</button><button class="btn sm pri" data-pk="${esc(m.id)}">Pakai</button><button class="btn sm danger" data-pkdel="${esc(m.id)}">×</button></span></div>`
            )
            .join("") || '<div class="mut small">Belum ada template kustom.</div>'
        }</div>
        <div class="row" style="gap:8px;margin-top:8px;align-items:center;justify-content:space-between">
          <div class="mut small" id="pkCount">TEMPLATE BAWAAN (${packs.filter(p => !p.custom).length})</div>
          <input class="inp" id="pkSearch" placeholder="Cari template… (mis. siap gambar daftar)" style="max-width:280px" />
        </div>
        <div class="stack" style="gap:6px" id="pkList">${packs
          .filter(p => !p.custom)
          .map(
            p =>
              `<div class="row" data-pkrow="${esc((p.id + " " + p.label + " " + p.info).toLowerCase())}" style="gap:8px;justify-content:space-between"><span>${PK?.active === p.id ? "✓ " : ""}<b>${esc(p.label)}</b> <span class="mut small">· ${esc(p.info)}</span></span><span class="row" style="gap:6px"><button class="btn sm" data-pkview="${esc(p.id)}">Lihat</button><button class="btn sm pri" data-pk="${esc(p.id)}">Pakai</button></span></div>`
          )
          .join("")}</div>
      </div>
      <div><div class="mut small" style="margin-bottom:6px">PRATINJAU TEMPLATE</div><div class="wa-bubble" id="pkPrev"><div class="mut small">Pilih template untuk melihat pratinjau.</div></div>
        <div class="mut small" style="margin-top:8px">Sama dengan hasil <code>.setmenu paket &lt;id&gt;</code> di chat.</div></div>
    </div>`
  });
}
function bindPack() {
  // pencarian template: 160+ template, saring baris tanpa memuat ulang kartu
  const search = $("#pkSearch");
  if (search) {
    const rows = $$("[data-pkrow]");
    search.oninput = () => {
      const q = search.value.trim().toLowerCase();
      let shown = 0;
      rows.forEach(r => {
        const hit = !q || q.split(/\s+/).every(w => r.dataset.pkrow.includes(w));
        r.style.display = hit ? "" : "none";
        if (hit) shown++;
      });
      const count = $("#pkCount");
      if (count) count.textContent = q ? `HASIL PENCARIAN (${shown})` : `TEMPLATE BAWAAN (${rows.length})`;
    };
  }
  bindHtmlCard();
  const asRefresh = $("#asRefresh");
  if (asRefresh)
    asRefresh.onclick = async () => {
      asRefresh.disabled = true;
      AS = await run(() => api("/api/api-sync/refresh", { method: "POST" }), "");
      if (AS) {
        AS = await run(() => api("/api/api-sync"), "");
        if (D) draw();
      }
      asRefresh.disabled = false;
    };
  const refresh = $("#modRefresh");
  if (refresh)
    refresh.onclick = async () => {
      MD = await run(() => api("/api/modules"), "");
      if (MD) draw();
    };
  const preview = async id => {
    const el = $("#pkPrev");
    if (el) el.innerHTML = '<div class="mut small">Memuat pratinjau…</div>';
    const r = await run(() => api("/api/custom/pack/preview", { method: "POST", body: { id } }), "");
    if (el && r?.preview) el.innerHTML = `<div class="mut small" style="margin-bottom:6px"><b>${esc(r.label)}</b></div>${fmtPreview(r.preview)}`;
  };
  $$("[data-pk]").forEach(
    b =>
      (b.onclick = async () => {
        const r = await run(() => api("/api/custom/pack", { method: "POST", body: { id: b.dataset.pk } }), `Template ${b.dataset.pk} dipakai`);
        if (r) {
          PK = r;
          draw();
        }
      })
  );
  $$("[data-pkdel]").forEach(
    b =>
      (b.onclick = async () => {
        const r = await run(
          () => api(`/api/custom/pack/custom/${encodeURIComponent(b.dataset.pkdel)}`, { method: "DELETE" }),
          "Template dihapus"
        );
        if (r) {
          PK = r;
          draw();
        }
      })
  );
  const save = $("#pkSaveCur");
  if (save)
    save.onclick = async () => {
      const id = $("#pkId").value.trim();
      if (!id) return toast("Isi ID template dulu", "warn");
      const r = await run(
        () =>
          api("/api/custom/pack/custom", {
            method: "POST",
            body: { id, label: $("#pkLabel").value.trim() || id, current: true }
          }),
        "Template kustom disimpan"
      );
      if (r) {
        PK = r;
        draw();
      }
    };
  // tombol "Lihat" = pratinjau; "Pakai" = terapkan
  $$("[data-pkview]").forEach(b => (b.onclick = () => preview(b.dataset.pk)));
}

/** pratinjau menu (dari /api/custom/pack/preview) → HTML balon WhatsApp */
function fmtPreview(d) {
  const body = String(d?.text ?? "").trim();
  const footer = d?.footer ?? "";
  const offer = d?.offer
    ? `<div style="text-align:center;font-weight:700;margin-bottom:8px">${esc(d.offer)}</div>`
    : "";
  const btns = (d?.buttons ?? [])
    .slice(0, 8)
    .map(b => `<span class="chip on">${esc(b.label ?? b.text ?? "")}</span>`)
    .join(" ");
  return `<div class="wa-bubble pv-bubble">${offer}${esc(body).replace(/\n/g, "<br>")}${
    footer ? `<div class="wa-foot">${esc(footer)}</div>` : ""
  }${btns ? `<div class="tabs" style="margin-top:10px">${btns}</div>` : ""}</div>`;
}

let advOpen = false;
function draw() {
  advOpen = $("#advBox")?.open ?? advOpen;
  $("#root").innerHTML =
    `<details class="adv" id="advBox" ${advOpen ? "open" : ""}><summary>Pengaturan lanjutan (tema, detail menu, tombol, font)</summary><div class="stack" style="gap:18px">${themeCard()}${menuCard()}${buttonsCard()}${styleCard()}${brandCard()}</div></details><div class="stack" style="gap:18px;margin-top:18px">${quoteCard()}${offerCard()}${apiSyncCard()}${htmlCard()}${packCard()}${modCard()}${respondCard()}${reactionCard()}${connectionCard()}</div>`;
  hydrateIcons($("#root"));
  bind();
  bindQuote();
  bindOffer();
  bindPack();
  bindRespond();
  bindButtons();
  bindConnection();
  bindReactions();
  bindBrand();
  bindStyle();
}
api("/api/custom/pack").then(p => {
  PK = p;
  if (D) draw();
}).catch(() => {});
api("/api/modules").then(m => {
  MD = m;
  if (D) draw();
}).catch(() => {});
api("/api/api-sync").then(a => {
  AS = a;
  if (D) draw();
}).catch(() => {});
api("/api/html").then(h => {
  HT = h;
  if (D) draw();
}).catch(() => {});
api("/api/custom").then(d => {
  D = d;
  OF = structuredClone(d.offer);
  Q = structuredClone(d.quote);
  Q.sel = 0;
  RS = structuredClone(d.respond);
  BT = structuredClone(d.buttons);
  CN = structuredClone(d.connection);
  ST = structuredClone(d.style);
  RX = structuredClone(d.reactions);
  BR = structuredClone(d.brand);
  editId = d.activeTheme;
  draw();
});
