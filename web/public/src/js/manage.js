// Dialog kelola: info user (statistik, inventory, aksi ban/premium/owner) dan kelola grup
// (edit nama/deskripsi/foto, daftar anggota berhalaman, kick/promote/demote).
// Aturan keamanan: semua data dinamis lewat esc() / textContent — tidak ada innerHTML dengan data mentah.

/* ---------- dialog dasar ---------- */
const dlgStack = [];
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && dlgStack.length) dlgStack[dlgStack.length - 1].close();
});
function dlg({ title = "", sub = "", wide = false, onClose } = {}) {
  const prevFocus = document.activeElement;
  const bd = document.createElement("div");
  bd.className = "dlg-bd";
  bd.innerHTML = `<div class="dlg${wide ? " wide" : ""}" role="dialog" aria-modal="true"><header class="dlg-h"><div class="dlg-t"><h3></h3><small></small></div><button type="button" class="btn sm" data-x aria-label="Tutup">${ico("x")}</button></header><div class="dlg-b" data-lenis-prevent></div></div>`;
  const box = $(".dlg", bd);
  const self = {
    el: bd,
    body: $(".dlg-b", bd),
    setTitle(t, s = "") {
      $("h3", bd).textContent = t;
      $("small", bd).textContent = s;
    },
    close() {
      const i = dlgStack.indexOf(self);
      if (i < 0) return;
      dlgStack.splice(i, 1);
      bd.remove();
      try {
        prevFocus?.focus?.();
      } catch {}
      onClose?.();
    }
  };
  self.setTitle(title, sub);
  $("[data-x]", bd).onclick = () => self.close();
  bd.addEventListener("mousedown", e => {
    if (e.target === bd) self.close();
  });
  document.body.appendChild(bd);
  dlgStack.push(self);
  $("[data-x]", box).focus();
  return self;
}
const loading = `<div class="empty"><span class="spinner"></span> Memuat…</div>`;
const fmtN = n => (n == null ? "—" : Number(n).toLocaleString("id-ID"));
const fmtD = ts => (ts ? fmtTime(ts) : "—");
const pretty = k =>
  String(k)
    .replace(/_/g, " ")
    .replace(/^./, c => c.toUpperCase());
const tile = (label, value) =>
  `<div class="tilebox"><small>${esc(label)}</small><b>${esc(value ?? "—")}</b></div>`;
function tabBar(items, active) {
  return `<div class="tabs" role="tablist">${items
    .map(
      ([k, label]) =>
        `<button type="button" role="tab" class="chip${k === active ? " on" : ""}" data-tab="${esc(k)}" aria-selected="${k === active}">${esc(label)}</button>`
    )
    .join("")}</div>`;
}
const userBadges = u =>
  [
    u.owner ? '<span class="badge b-warn">owner</span>' : "",
    u.premium?.status || u.premium === true ? '<span class="badge b-ok">premium</span>' : "",
    u.banned ? '<span class="badge b-err">banned</span>' : ""
  ]
    .filter(Boolean)
    .join(" ");

/* ---------- info + aksi user ---------- */
const CAT_LABEL = {
  ores: "Bijih",
  nature: "Alam",
  fruit: "Buah",
  vegetable: "Sayur",
  fish: "Ikan",
  food: "Makanan",
  drink: "Minuman",
  tools: "Alat",
  weapon: "Senjata",
  armor: "Armor",
  crate: "Crate"
};
const PREM_PRESETS = ["1hari", "7hari", "30hari", "3bulan", "12bulan", "permanen"];

function openUser(id, { name = "", onChange } = {}) {
  const d = dlg({ title: name || id.split("@")[0], sub: id, wide: true });
  let U = null,
    tab = "info",
    showEmpty = false;

  const premText = () => {
    const p = U.premium;
    if (!p.status) return "Tidak aktif";
    if (p.permanent) return "Permanen";
    return p.expiredAt ? `s/d ${fmtD(p.expiredAt)}` : "Aktif";
  };

  async function load() {
    d.body.innerHTML = loading;
    try {
      U = await api(`/api/users/${encodeURIComponent(id)}`);
      d.setTitle(U.name || `+${U.number}`, id);
      draw();
    } catch (e) {
      d.body.innerHTML = `<div class="empty">${esc(e.message)}</div>`;
    }
  }
  // jalankan aksi → muat ulang dialog; beritahu halaman induk setelah ada perubahan
  async function act(path, body, okMsg) {
    const r = await run(
      () => api(`/api/users/${encodeURIComponent(id)}/${path}`, { method: "POST", body }),
      okMsg
    );
    if (r) {
      onChange?.();
      await load();
    }
    return r;
  }

  function infoTab() {
    const exp = U.expNeeded ? `${fmtN(U.exp)} / ${fmtN(U.expNeeded)}` : fmtN(U.exp);
    const tiles = [
      ["Level", fmtN(U.level)],
      ["EXP", exp],
      ["Limit", fmtN(U.limit)],
      ["Uang", fmtN(U.money)],
      ["MCoin", fmtN(U.mcoin)],
      ["HP", U.hp == null ? "—" : `${fmtN(U.hp)} / ${fmtN(U.hpMax)}`],
      ["Mana", U.mana == null ? "—" : `${fmtN(U.mana)} / ${fmtN(U.manaMax)}`],
      ["ATK", fmtN(U.atk)],
      ["DEF", fmtN(U.def)],
      ["Perintah dipakai", fmtN(U.hits)],
      ["Premium", premText()],
      ["Terdaftar", U.registered ? (U.registeredAt ? fmtD(U.registeredAt) : "Ya") : "Belum"],
      ["Dibuat", fmtD(U.createdAt)]
    ];
    const eq = Object.entries(U.equipped || {})
      .map(([k, v]) => `${pretty(k)}: ${v ? pretty(v) : "—"}`)
      .join(" · ");
    return `${U.exists ? "" : '<div class="note">User ini belum ada di database bot. Data akan dibuat saat Anda menjalankan aksi (ban / premium / owner).</div>'}
      ${U.banned ? `<div class="note err"><b>Di-ban.</b> Alasan: ${esc(U.banReason || "—")}</div>` : ""}
      <div class="tiles">${tiles.map(([l, v]) => tile(l, v)).join("")}</div>
      ${eq ? `<div class="mut small">Terpasang — ${esc(eq)}</div>` : ""}
      ${
        U.extra.length
          ? `<div class="tw"><table><thead><tr><th>Field lain</th><th>Nilai</th></tr></thead><tbody>${U.extra
              .map(([k, v]) => `<tr><td class="mut small">${esc(k)}</td><td>${esc(v)}</td></tr>`)
              .join("")}</tbody></table></div>`
          : ""
      }`;
  }

  function invTab() {
    const cats = Object.entries(U.inventory || {}).filter(([, v]) => v && typeof v === "object");
    if (!cats.length) return `<div class="empty">User ini belum punya data inventory.</div>`;
    const body = cats
      .map(([cat, items]) => {
        const entries = Object.entries(items).filter(([, n]) => typeof n === "number");
        const shown = showEmpty ? entries : entries.filter(([, n]) => n > 0);
        if (!shown.length) return "";
        const sum = entries.reduce((a, [, n]) => a + n, 0);
        return `<div class="inv-cat"><h5>${esc(CAT_LABEL[cat] || pretty(cat))} · ${fmtN(sum)}</h5><div class="inv-items">${shown
          .map(
            ([k, n]) =>
              `<div class="inv-item${n > 0 ? "" : " zero"}"><span>${esc(pretty(k))}</span><b>${fmtN(n)}</b></div>`
          )
          .join("")}</div></div>`;
      })
      .join("");
    return `<div class="pgbar"><span class="mut small">Total item: <b>${fmtN(U.itemsTotal)}</b></span>
      <label class="row small" style="gap:8px;cursor:pointer"><span class="sw"><input type="checkbox" id="inv_all" ${showEmpty ? "checked" : ""}><span></span></span>Tampilkan item kosong</label></div>
      ${body || '<div class="empty">Inventory kosong.</div>'}`;
  }

  function actTab() {
    const prem = U.premium;
    return `<div class="act-card"><h4>${ico("ban")} Ban ${U.banned ? '<span class="badge b-err">sedang di-ban</span>' : ""}</h4>
        ${
          U.banned
            ? `<div class="mut small">Alasan: ${esc(U.banReason || "—")}</div><div class="row"><button class="btn" id="a_unban">Unban</button></div>`
            : `<div class="row"><input id="ban_reason" class="grow" maxlength="200" placeholder="Alasan (opsional)" autocomplete="off"><button class="btn dng" id="a_ban">${ico("ban")}Ban</button></div>`
        }
      </div>
      <div class="act-card"><h4>${ico("star")} Premium <span class="badge ${prem.status ? "b-ok" : ""}">${esc(premText())}</span></h4>
        <div class="row"><input id="prem_dur" class="grow" list="prem_list" value="30hari" maxlength="12" autocomplete="off" aria-label="Durasi premium"><datalist id="prem_list">${PREM_PRESETS.map(p => `<option value="${p}">`).join("")}</datalist>
        <button class="btn pri" id="a_prem">${prem.status ? "Perpanjang" : "Tambah premium"}</button>${prem.status ? `<button class="btn dng" id="a_unprem">Cabut</button>` : ""}</div>
        <div class="mut small">Format: 12jam, 7hari, 2minggu, 3bulan, atau permanen. Jika masih aktif, durasi ditambahkan ke sisa masa aktif.</div>
      </div>
      <div class="act-card"><h4>${ico("crown")} Owner ${U.owner ? '<span class="badge b-warn">owner</span>' : ""}</h4>
        <div class="mut small">Owner punya akses ke semua perintah khusus owner bot (termasuk eval/exec). Berikan hanya ke orang yang benar-benar dipercaya.</div>
        <div class="row">${
          U.ownerPermanent
            ? `<span class="mut small">Owner utama (developer) — tidak bisa dicabut.</span>`
            : U.owner
              ? `<button class="btn dng" id="a_unowner">Cabut owner</button>`
              : `<button class="btn pri" id="a_owner">Jadikan owner</button>`
        }</div>
      </div>`;
  }

  function draw() {
    const head = `<div class="row" style="flex-wrap:wrap;gap:8px"><b>${esc(U.name || "(tanpa nama)")}</b><span class="mut small">+${esc(U.number)}</span>${userBadges(U)}</div>`;
    d.body.innerHTML =
      head +
      tabBar(
        [
          ["info", "Info"],
          ["inv", "Inventory"],
          ["act", "Aksi"]
        ],
        tab
      ) +
      `<div id="tabBody" class="stack" style="gap:14px">${tab === "info" ? infoTab() : tab === "inv" ? invTab() : actTab()}</div>`;
    $$("[data-tab]", d.body).forEach(
      b =>
        (b.onclick = () => {
          tab = b.dataset.tab;
          draw();
        })
    );
    const on = (sel, fn) => {
      const el = $(sel, d.body);
      if (el) el.onclick = fn;
    };
    const inv = $("#inv_all", d.body);
    if (inv)
      inv.onchange = () => {
        showEmpty = inv.checked;
        draw();
      };
    on("#a_ban", () => {
      if (confirm(`Ban ${U.name || "+" + U.number}?`))
        act("ban", { value: true, reason: $("#ban_reason", d.body).value.trim() }, "User di-ban");
    });
    on("#a_unban", () => act("ban", { value: false }, "User di-unban"));
    on("#a_prem", () => {
      const dur = $("#prem_dur", d.body).value.trim();
      if (!dur) return toast("Isi durasi dulu.", "err");
      act("premium", { duration: dur }, "Premium diperbarui");
    });
    on("#a_unprem", () => {
      if (confirm("Cabut status premium user ini?"))
        act("premium", { remove: true }, "Premium dicabut");
    });
    on("#a_owner", () => {
      if (
        confirm(
          `Jadikan ${U.name || "+" + U.number} sebagai OWNER bot?\n\nOwner bisa menjalankan semua perintah khusus owner.`
        )
      )
        act("owner", { value: true }, "Sekarang jadi owner");
    });
    on("#a_unowner", () => {
      if (confirm(`Cabut akses owner dari ${U.name || "+" + U.number}?`))
        act("owner", { value: false }, "Akses owner dicabut");
    });
  }
  load();
  return d;
}

/* ---------- kelola grup ---------- */
// Kecilkan & potong foto jadi persegi di browser sebelum diunggah (server memotong ulang ke 640x640).
function squareDataUrl(file) {
  return new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onerror = () => reject(new Error("Gagal membaca file."));
    fr.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("File bukan gambar yang valid."));
      img.onload = () => {
        try {
          const side = Math.min(img.width, img.height),
            out = Math.min(640, side);
          const c = document.createElement("canvas");
          c.width = c.height = out;
          c.getContext("2d").drawImage(
            img,
            (img.width - side) / 2,
            (img.height - side) / 2,
            side,
            side,
            0,
            0,
            out,
            out
          );
          resolve(c.toDataURL("image/jpeg", 0.88));
        } catch (e) {
          reject(e);
        }
      };
      img.src = fr.result;
    };
    fr.readAsDataURL(file);
  });
}

function openGroup(id, { name = "", onChange } = {}) {
  const d = dlg({ title: name || "Grup", sub: id, wide: true });
  let G = null,
    tab = "info";
  const M = { page: 1, q: "", role: "", data: null, timer: null };
  const gid = encodeURIComponent(id);
  const touched = () => onChange?.();

  async function load() {
    d.body.innerHTML = loading;
    try {
      G = await api(`/api/groups/${gid}`);
      d.setTitle(G.subject || "(tanpa nama)", id);
      draw();
    } catch (e) {
      d.body.innerHTML = `<div class="empty">${esc(e.message)}</div>`;
    }
  }

  function infoTab() {
    const pic = G.picture
      ? `<img src="${esc(G.picture)}" alt="Foto grup">`
      : `<i data-ico="users"></i>`;
    const flags = [
      G.announce ? "hanya admin kirim pesan" : "semua boleh kirim pesan",
      G.restrict ? "hanya admin edit info" : "semua boleh edit info",
      G.joinApprovalMode ? "persetujuan gabung aktif" : null,
      G.community ? "komunitas" : null,
      G.ephemeral ? `pesan sementara ${Math.round(G.ephemeral / 86400)} hari` : null
    ].filter(Boolean);
    return `${!G.botMember ? '<div class="note err">Bot bukan anggota grup ini.</div>' : ""}
      ${G.botMember && !G.botAdmin && G.restrict ? '<div class="note">Info grup dikunci untuk admin, sedangkan bot bukan admin — perubahan kemungkinan ditolak WhatsApp.</div>' : ""}
      <div class="gprof"><div class="avatar" id="g_pic">${pic}</div>
        <div class="stack grow" style="gap:12px">
          <label class="field"><span>NAMA GRUP</span><input id="g_name" maxlength="100" value="${esc(G.subject)}" autocomplete="off"></label>
          <label class="field"><span>DESKRIPSI</span><textarea id="g_desc" rows="5" maxlength="2048">${esc(G.desc)}</textarea></label>
          <div class="row" style="flex-wrap:wrap"><button class="btn pri" id="g_save">${ico("check")}Simpan</button>
            <label class="btn">${ico("image")}Ganti foto<input type="file" id="g_file" accept="image/png,image/jpeg,image/webp" hidden></label>
            <button class="btn dng" id="g_delpic">${ico("trash")}Hapus foto</button></div>
        </div></div>
      <section class="stack" style="gap:10px;margin:16px 0" id="g_prot">
        <div class="mut small" style="font-weight:800;letter-spacing:.08em">PROTEKSI</div>
        ${(G.protect?.items || []).map(it => `<label class="setrow"><span>${esc(it.name)}${G.protect?.sumber?.[it.key] === "global" ? ' <span class="mut small">· ikut global</span>' : ""}</span><span class="sw"><input type="checkbox" data-p="${esc(it.key)}" ${it.on ? "checked" : ""}><span></span></span></label>`).join("")}
        <div class="row" style="gap:10px;flex-wrap:wrap">
          <label class="field" style="max-width:180px"><span>AMBANG TAGALL (member)</span><input class="inp" id="p_tamax" type="number" min="2" max="100" value="${Number(G.protect?.tagallMax || 5)}"></label>
          <label class="field" style="max-width:180px"><span>MODE VIRTEX</span>
            <select class="inp" id="p_vxlvl">
              <option value="ketat" ${G.protect?.antivirtexLevel === "ketat" ? "selected" : ""}>ketat</option>
              <option value="longgar" ${G.protect?.antivirtexLevel === "longgar" ? "selected" : ""}>longgar</option>
            </select>
          </label>
        </div>
        <div class="field"><span>JENIS LINK YANG DIBLOKIR</span><div class="tabs" id="p_types">${(G.protect?.antilinkTypeOptions || []).map(o => `<label class="chip ${G.protect.antilinkTypes.includes(o.key) ? "on" : ""}"><input type="checkbox" data-t="${esc(o.key)}" ${G.protect.antilinkTypes.includes(o.key) ? "checked" : ""}> ${esc(o.label)}</label>`).join("")}</div></div>
        <label class="field"><span>LINK / KATA KUNCI TAMBAHAN (satu per baris — domain, alamat, atau kata kunci)</span><textarea id="p_list" rows="5" placeholder="contoh.com&#10;t.me/grupku&#10;judi" spellcheck="false">${esc((G.protect?.antilinkList || []).join("\n"))}</textarea></label>
        <div class="mut small">Aktifkan saklar Anti Link agar jenis & daftar di atas diterapkan. Admin & owner tidak terkena.</div>
        <div><button class="btn pri" id="p_save">${ico("check")}Simpan proteksi</button></div>
      </section>
      <div class="tiles">${[
        ["Anggota", fmtN(G.size)],
        ["Admin", fmtN(G.admins)],
        ["Pembuat", G.ownerNumber ? `+${G.ownerNumber}` : "—"],
        ["Dibuat", G.creation ? fmtD(G.creation * 1000) : "—"],
        ["Bot", G.botAdmin ? "Admin" : G.botMember ? "Anggota" : "Bukan anggota"]
      ]
        .map(([l, v]) => tile(l, v))
        .join("")}</div>
      <div class="mut small">${esc(flags.join(" · "))}</div>
      ${G.features.length ? `<div class="row" style="flex-wrap:wrap;gap:6px"><span class="mut small">Fitur bot aktif:</span>${G.features.map(f => `<span class="badge">${esc(f)}</span>`).join(" ")}</div>` : ""}`;
  }
  function bindInfo() {
    hydrateIcons(d.body);
    $("#g_save", d.body).onclick = async () => {
      const body = {};
      const n = $("#g_name", d.body).value.trim(),
        s = $("#g_desc", d.body).value.trim();
      if (n !== G.subject) body.subject = n;
      if (s !== (G.desc || "").trim()) body.desc = s;
      if (!Object.keys(body).length) return toast("Tidak ada perubahan.");
      const r = await run(
        () => api(`/api/groups/${gid}/edit`, { method: "POST", body }),
        "Grup diperbarui"
      );
      if (r) {
        touched();
        load();
      }
    };
    $$("#p_types input", d.body).forEach(i => {
      i.onchange = () => {
        if (i.checked && i.dataset.t === "all")
          $$("#p_types input", d.body).forEach(x => (x.checked = x === i)); // "semua" mencakup yang lain
        else if (i.checked) $("#p_types input[data-t=all]", d.body).checked = false;
        $$("#p_types input", d.body).forEach(x =>
          x.parentElement.classList.toggle("on", x.checked)
        );
      };
    });
    $("#p_save", d.body).onclick = async () => {
      const body = {
        tagallMax: Number($("#p_tamax", d.body).value) || 5,
        antivirtexLevel: $("#p_vxlvl", d.body).value,
        antilinkList: $("#p_list", d.body).value,
        antilinkTypes: $$("#p_types input:checked", d.body).map(i => i.dataset.t)
      };
      // semua saklar anti dikirim sekaligus (daftarnya dari server: G.protect.items)
      $$("#g_prot input[data-p]", d.body).forEach(i => (body[i.dataset.p] = i.checked));
      const r = await run(
        () => api(`/api/groups/${gid}/protect`, { method: "POST", body }),
        "Proteksi disimpan"
      );
      if (r) {
        G.protect = r;
        $("#p_list", d.body).value = r.antilinkList.join("\n");
        $$("#g_prot input[data-p]", d.body).forEach(i => {
          const it = (r.items || []).find(x => x.key === i.dataset.p);
          if (it) i.checked = it.on;
        });
        touched();
      }
    };
    $("#g_file", d.body).onchange = async e => {
      const f = e.target.files[0];
      if (!f) return;
      if (f.size > 8 * 1048576) return toast("Maks 8 MB", "err");
      let url;
      try {
        url = await squareDataUrl(f);
      } catch (err) {
        return toast(err.message, "err");
      }
      const r = await run(
        () => api(`/api/groups/${gid}/picture`, { method: "POST", body: { dataUrl: url } }),
        "Foto grup diganti"
      );
      if (r) {
        touched();
        load();
      }
    };
    $("#g_delpic", d.body).onclick = async () => {
      if (!confirm("Hapus foto grup ini?")) return;
      const r = await run(
        () => api(`/api/groups/${gid}/picture`, { method: "POST", body: { remove: true } }),
        "Foto grup dihapus"
      );
      if (r) {
        touched();
        load();
      }
    };
  }

  /* --- anggota --- */
  async function loadMembers(refresh) {
    const box = $("#memBody", d.body);
    if (!box) return;
    try {
      const q = `page=${M.page}&limit=15&q=${encodeURIComponent(M.q)}&role=${M.role}${refresh ? "&refresh=1" : ""}`;
      M.data = await api(`/api/groups/${gid}/members?${q}`);
      M.page = M.data.page;
      drawMembers();
    } catch (e) {
      box.innerHTML = `<div class="empty">${esc(e.message)}</div>`;
    }
  }
  function drawMembers() {
    const D = M.data,
      box = $("#memBody", d.body);
    if (!box) return;
    $("#memCnt", d.body).textContent =
      `${D.size} anggota · ${D.admins} admin${D.total !== D.size ? ` · ${D.total} cocok` : ""}`;
    $("#pg", d.body).textContent = `${D.page} / ${D.pages}`;
    $("#prev", d.body).disabled = D.page <= 1;
    $("#next", d.body).disabled = D.page >= D.pages;
    if (!D.members.length) {
      box.innerHTML = `<tr><td colspan="3" class="empty">Tidak ada anggota.</td></tr>`;
      return;
    }
    const canAdmin = G.botAdmin;
    box.innerHTML = D.members
      .map((m, i) => {
        const role =
          m.role === "superadmin"
            ? '<span class="badge b-warn">pembuat</span>'
            : m.role === "admin"
              ? '<span class="badge b-ok">admin</span>'
              : '<span class="badge">member</span>';
        const locked = m.role === "superadmin" || m.self;
        const dis =
          !canAdmin || locked
            ? ` disabled title="${m.self ? "Ini bot sendiri" : m.role === "superadmin" ? "Pembuat grup" : "Bot bukan admin"}"`
            : "";
        return `<tr data-i="${i}"><td><b>${esc(m.name || (m.numberKnown ? "+" + m.number : "Tanpa nama"))}</b>${m.numberKnown ? "" : ' <span class="badge" title="Nomor asli belum diketahui (alamat LID)">lid</span>'}<br><span class="mut small">${m.numberKnown ? "+" + esc(m.number) : esc(m.id)}</span> ${m.self ? '<span class="badge">bot</span> ' : ""}${userBadges(m)}</td><td>${role}</td>
        <td><div class="mem-act"><button class="btn sm" data-a="info">${ico("eye")}Info</button><button class="btn sm" data-a="${m.role === "member" ? "promote" : "demote"}"${dis}>${m.role === "member" ? ico("up") + "Admin" : ico("down") + "Turunkan"}</button><button class="btn sm dng" data-a="kick"${dis}>${ico("logout")}Kick</button></div></td></tr>`;
      })
      .join("");
    $$("tr[data-i]", box).forEach(tr => {
      const m = D.members[+tr.dataset.i];
      $$("button", tr).forEach(
        b =>
          (b.onclick = () => {
            const a = b.dataset.a;
            if (a === "info")
              return openUser(m.jid, { name: m.name, onChange: () => loadMembers(false) });
            memberAct(m, a);
          })
      );
    });
  }
  async function memberAct(m, a) {
    const who = m.name || `+${m.number}`;
    const msg = {
      kick: `Keluarkan ${who} dari grup?`,
      promote: `Jadikan ${who} admin grup?`,
      demote: `Turunkan ${who} dari admin?`
    }[a];
    if (!confirm(msg)) return;
    const r = await run(() =>
      api(`/api/groups/${gid}/members/${a}`, { method: "POST", body: { jids: [m.id] } })
    );
    if (!r) return;
    const res = r.results?.[0];
    if (res && !res.ok) toast(res.error || "Gagal.", "err");
    else {
      toast({ kick: "Dikeluarkan", promote: "Jadi admin", demote: "Admin diturunkan" }[a], "ok");
      touched();
    }
    loadMembers(true);
  }
  function memTab() {
    return `${!G.botAdmin ? '<div class="note">Bot bukan admin grup — kick / promote / demote tidak tersedia. Anda tetap bisa melihat anggota dan info user.</div>' : ""}
      <div class="row" style="flex-wrap:wrap"><input id="mq" class="grow" placeholder="Cari nama / nomor…" value="${esc(M.q)}" autocomplete="off">
        <select id="mrole" style="width:auto;flex:none"><option value="">Semua</option><option value="admin"${M.role === "admin" ? " selected" : ""}>Admin saja</option></select>
        <button class="btn" id="mrf">${ico("refresh")}Muat ulang</button></div>
      <div class="pgbar"><span class="mut small" id="memCnt">—</span></div>
      <div class="tw"><table><thead><tr><th>Anggota</th><th>Peran</th><th></th></tr></thead><tbody id="memBody"><tr><td colspan="3" class="empty"><span class="spinner"></span> Memuat…</td></tr></tbody></table></div>
      <div class="pgbar"><span class="mut">Halaman</span><div class="row"><button class="btn sm" id="prev" aria-label="Sebelumnya">‹</button><span id="pg" class="mut">1 / 1</span><button class="btn sm" id="next" aria-label="Berikutnya">›</button></div></div>`;
  }
  function bindMembers() {
    hydrateIcons(d.body);
    $("#mq", d.body).oninput = e => {
      clearTimeout(M.timer);
      M.timer = setTimeout(() => {
        M.q = e.target.value.trim();
        M.page = 1;
        loadMembers(false);
      }, 250);
    };
    $("#mrole", d.body).onchange = e => {
      M.role = e.target.value;
      M.page = 1;
      loadMembers(false);
    };
    $("#mrf", d.body).onclick = () => loadMembers(true);
    $("#prev", d.body).onclick = () => {
      M.page--;
      loadMembers(false);
    };
    $("#next", d.body).onclick = () => {
      M.page++;
      loadMembers(false);
    };
    loadMembers(false);
  }

  function draw() {
    d.body.innerHTML =
      tabBar(
        [
          ["info", "Info & edit"],
          ["mem", `Anggota (${fmtN(G.size)})`]
        ],
        tab
      ) + `<div class="stack" style="gap:14px">${tab === "info" ? infoTab() : memTab()}</div>`;
    $$("[data-tab]", d.body).forEach(
      b =>
        (b.onclick = () => {
          tab = b.dataset.tab;
          draw();
        })
    );
    if (tab === "info") bindInfo();
    else bindMembers();
  }
  load();
  return d;
}
