// Event grup: welcome / leave / promote / demote — varian, kartu, tombol, pratinjau
let D = null,
  act = "add",
  vi = -1; // vi = indeks varian yang diedit (-1 = bawaan)
let draft = null;

const wa = t =>
  esc(t)
    .replace(/\*([^*\n]+)\*/g, "<b>$1</b>")
    .replace(/_([^_\n]+)_/g, "<i>$1</i>")
    .replace(/\n/g, "<br>");
const SAMPLE = {
  user: "@628123456789",
  name: "Budi",
  number: "628123456789",
  group: "Grup Contoh",
  total: 128,
  admin: "@628111222333",
  desc: "Deskripsi grup",
  bot: "Wudysoft",
  date: "29/11/2026",
  time: "21.00 WIB"
};
const fillS = t =>
  String(t ?? "").replace(/\{(\w+)\}/g, (m, k) =>
    k.toLowerCase() in SAMPLE ? SAMPLE[k.toLowerCase()] : m
  );
const ev = () => D.events.find(e => e.action === act);
const fld = (id, label, val = "", ph = "") =>
  `<label class="field"><span>${label}</span><input id="${id}" value="${esc(val)}" placeholder="${esc(ph)}"></label>`;

function curVariant() {
  const e = ev();
  return vi >= 0 && e.variants[vi] ? e.variants[vi] : e.default;
}

function draw() {
  const e = ev(),
    v = draft || curVariant(),
    isDefault = vi < 0;
  const tabs = D.events
    .map(
      x =>
        `<button class="chip ${x.action === act ? "on" : ""}" data-a="${x.action}">${esc(x.label)}${x.enabled ? "" : " · mati"}</button>`
    )
    .join("");
  const list = [
    `<button class="vrow ${vi < 0 ? "on" : ""}" data-i="-1"><b>Bawaan (ikut tema)</b><span class="mut small">${e.variants.length ? "tidak dipakai saat ada varian" : "dipakai sekarang"}</span></button>`
  ]
    .concat(
      e.variants.map(
        (x, i) =>
          `<button class="vrow ${vi === i ? "on" : ""}" data-i="${i}"><b>${esc(x.name)}</b><span class="mut small">${esc((x.title || "").slice(0, 28))}</span></button>`
      )
    )
    .join("");
  const btns = (v.buttons || [])
    .map(
      (b, i) =>
        `<div class="row" data-b="${i}"><input class="grow" data-bt placeholder="Teks tombol" value="${esc(b.text)}"><input class="grow" data-bi placeholder="ID / perintah (mis. .menu)" value="${esc(b.id)}"><button class="btn sm danger" data-bd="${i}">×</button></div>`
    )
    .join("");
  $("#root").innerHTML = `<div class="stack" style="gap:18px">
    ${kc({
      i: "users",
      t: "Event",
      s: "Pilih event yang diatur",
      body: `<div class="tabs" id="tabs">${tabs}</div>
      <div class="row" style="flex-wrap:wrap;gap:18px;margin-top:14px">
        <label class="row small" style="gap:10px"><span class="sw"><input type="checkbox" id="e_on" ${e.enabled ? "checked" : ""}><span></span></span>Event aktif</label>
        <div class="row small" style="gap:8px">Mode kirim <div class="seg" id="e_mode"><button data-v="cta" class="${e.mode === "cta" ? "on" : ""}">Kartu + tombol</button><button data-v="text" class="${e.mode === "text" ? "on" : ""}">Teks biasa</button></div></div>
        <div class="row small" style="gap:8px">Pilih varian <div class="seg" id="e_pick"><button data-v="random" class="${e.pick === "random" ? "on" : ""}">Acak</button><button data-v="first" class="${e.pick === "first" ? "on" : ""}">Pertama</button></div></div>
      </div>
      <div class="mut small" style="margin-top:8px">Pengaturan per-grup (<code>.welcome</code> / <code>.setwelcome</code>) tetap berlaku di atas template ini.</div>`
    })}
    <div class="col2" style="gap:18px;align-items:start">
      ${kc({ i: "list", t: "Varian", s: "Tambah beberapa pesan; bot memilih sesuai mode", actions: `<button class="btn sm" id="addVar">+ Varian</button>`, body: `<div class="vlist">${list}</div>` })}
      ${kc({
        i: "palette",
        t: isDefault ? "Bawaan (hanya baca)" : "Edit varian",
        s: isDefault
          ? "Tekan “Salin ke varian” untuk mengubahnya"
          : "Placeholder: " + D.placeholders.event.map(p => "{" + p + "}").join(" "),
        body: `<div class="stack" style="gap:10px" id="form">
        ${fld("f_name", "NAMA VARIAN", v.name, "Varian 1")}${fld("f_title", "JUDUL", v.title)}${fld("f_sub", "SUBJUDUL", v.subtitle)}
        <label class="field"><span>ISI PESAN</span><textarea id="f_body" rows="8" spellcheck="false">${esc(v.body)}</textarea></label>
        ${fld("f_footer", "FOOTER", v.footer)}
        <label class="row small" style="gap:10px"><span class="sw"><input type="checkbox" id="f_card" ${v.card !== false ? "checked" : ""}><span></span></span>Kartu gambar (avatar + judul)</label>
        <div class="row">${fld("f_ct", "JUDUL KARTU", v.cardTitle)}${fld("f_cs", "STATUS KARTU", v.cardStatus)}</div>
        <div class="row">${fld("f_cm", "PESAN KARTU", v.cardMessage)}${fld("f_ut", "TIPE USER", v.userType)}</div>
        ${fld("f_img", "URL GAMBAR KUSTOM (ganti kartu otomatis)", v.image, "https://…")}
        <div class="mut small">TOMBOL (maks. 5)</div><div class="stack" style="gap:8px" id="btns">${btns}</div><button class="btn sm" id="addBtn" style="align-self:flex-start">+ Tombol</button>
        <div class="tabs" id="ph">${D.placeholders.event.map(p => `<button class="chip" data-v="{${p}}">{${p}}</button>`).join("")}</div>
        <div class="row" style="flex-wrap:wrap">${isDefault ? `<button class="btn pri" id="copyDef">Salin ke varian</button>` : `<button class="btn pri" id="saveVar">Simpan</button><button class="btn danger" id="delVar">Hapus varian</button>`}<button class="btn" id="resetEv">Reset event</button></div>
      </div>`
      })}
    </div>
    ${kc({ i: "send", t: "Pratinjau", s: "Data contoh — tampilan WhatsApp mendekati asli", body: `<div class="wa-bubble" id="prev"></div>` })}
  </div>`;
  hydrateIcons($("#root"));
  if (isDefault) $$("#form input,#form textarea").forEach(x => (x.disabled = true));
  bind();
  preview();
}

function readForm() {
  return {
    id: vi >= 0 ? ev().variants[vi]?.id : undefined,
    name: $("#f_name").value,
    title: $("#f_title").value,
    subtitle: $("#f_sub").value,
    body: $("#f_body").value,
    footer: $("#f_footer").value,
    card: $("#f_card").checked,
    cardTitle: $("#f_ct").value,
    cardStatus: $("#f_cs").value,
    cardMessage: $("#f_cm").value,
    userType: $("#f_ut").value,
    image: $("#f_img").value,
    buttons: $$("#btns [data-b]").map(r => ({
      text: r.querySelector("[data-bt]").value,
      id: r.querySelector("[data-bi]").value
    }))
  };
}
function preview() {
  const v = vi < 0 ? ev().default : readForm(),
    e = ev();
  const btns =
    e.mode === "cta"
      ? `<div class="wa-btns">${(v.buttons || [])
          .filter(b => b.text)
          .map(b => `<span>${esc(fillS(b.text))}</span>`)
          .join("")}</div>`
      : "";
  const card =
    e.mode === "cta" && v.card !== false
      ? `<div class="wa-card"><b>${esc(fillS(v.cardTitle))}</b><span>${esc(fillS(v.userType))} · ${esc(fillS(v.cardStatus))}</span><i>${esc(fillS(v.cardMessage))}</i></div>`
      : "";
  const text =
    e.mode === "text"
      ? [v.title, v.subtitle && `_${v.subtitle}_`, "", v.body, v.footer && "\n" + v.footer]
          .filter(x => x !== undefined && x !== false && x !== "")
          .map(fillS)
          .join("\n")
      : [v.title, v.subtitle && `_${v.subtitle}_`, "", v.body].map(fillS).join("\n");
  $("#prev").innerHTML =
    card +
    wa(text) +
    (e.mode === "cta" && v.footer ? `<div class="wa-foot">${esc(fillS(v.footer))}</div>` : "") +
    btns;
}

async function save(next) {
  return run(() => api(`/api/custom/event/${act}`, { method: "POST", body: next }), "Disimpan");
}
const cfg = () => {
  const e = ev();
  return { enabled: e.enabled, mode: e.mode, pick: e.pick, variants: e.variants };
};

function bind() {
  $$("#tabs .chip").forEach(
    b =>
      (b.onclick = () => {
        act = b.dataset.a;
        vi = -1;
        draft = null;
        draw();
      })
  );
  $$(".vrow").forEach(
    b =>
      (b.onclick = () => {
        vi = +b.dataset.i;
        draft = null;
        draw();
      })
  );
  const flag = async patch => {
    const r = await save({ ...cfg(), ...patch });
    if (r) {
      D = r;
      draw();
    }
  };
  $("#e_on").onchange = e => flag({ enabled: e.target.checked });
  $$("#e_mode button").forEach(b => (b.onclick = () => flag({ mode: b.dataset.v })));
  $$("#e_pick button").forEach(b => (b.onclick = () => flag({ pick: b.dataset.v })));
  $("#addVar").onclick = async () => {
    const e = ev();
    const base = { ...e.default, name: `Varian ${e.variants.length + 1}` };
    delete base.id;
    const r = await save({ ...cfg(), variants: [...e.variants, base] });
    if (r) {
      D = r;
      vi = ev().variants.length - 1;
      draw();
    }
  };
  $("#resetEv").onclick = async () => {
    const r = await run(
      () => api(`/api/custom/event/${act}/reset`, { method: "POST" }),
      "Event direset"
    );
    if (r) {
      D = r;
      vi = -1;
      draw();
    }
  };
  if (vi < 0) {
    $("#copyDef")?.addEventListener("click", () => $("#addVar").click());
    return;
  }
  $$("#form input,#form textarea").forEach(x => x.addEventListener("input", preview));
  $("#addBtn").onclick = () => {
    if ($$("#btns [data-b]").length >= 5) return toast("Maksimal 5 tombol", "err");
    draft = readForm();
    draft.buttons.push({ text: "", id: "" });
    draw();
  };
  $$("[data-bd]").forEach(
    b =>
      (b.onclick = () => {
        draft = readForm();
        draft.buttons.splice(+b.dataset.bd, 1);
        draw();
      })
  );
  $$("#ph .chip").forEach(
    c =>
      (c.onclick = () => {
        const ta = $("#f_body"),
          a = ta.selectionStart ?? ta.value.length;
        ta.value = ta.value.slice(0, a) + c.dataset.v + ta.value.slice(ta.selectionEnd ?? a);
        ta.focus();
        preview();
      })
  );
  $("#saveVar").onclick = async () => {
    const vs = ev().variants.slice();
    vs[vi] = readForm();
    const r = await save({ ...cfg(), variants: vs });
    if (r) {
      D = r;
      draft = null;
      draw();
    }
  };
  $("#delVar").onclick = async () => {
    const vs = ev().variants.filter((_, i) => i !== vi);
    const r = await save({ ...cfg(), variants: vs });
    if (r) {
      D = r;
      vi = -1;
      draft = null;
      draw();
    }
  };
}

api("/api/custom").then(d => {
  D = d;
  draw();
});
