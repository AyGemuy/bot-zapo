let timer;
async function load(refresh) {
  if (refresh) $("#rf").disabled = true;
  try {
    const d = await api(
      `/api/groups?q=${encodeURIComponent($("#q").value)}${refresh ? "&refresh=1" : ""}`
    );
    $("#src").textContent =
      `${d.total} grup · ${d.source === "live" ? "WhatsApp (live)" : "database"}`;
    const tb = $("#rows");
    tb.innerHTML = "";
    if (!d.groups.length) {
      tb.innerHTML = `<tr><td colspan="5" class="empty">Tidak ada grup.</td></tr>`;
      return;
    }
    for (const g of d.groups) {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td><b>${esc(g.subject || "(tanpa nama)")}</b>${g.community ? ' <span class="badge">komunitas</span>' : ""}${g.announce ? ' <span class="badge">admin-only</span>' : ""}</td><td>${g.size ?? "—"}</td><td class="mut small">${esc(g.id)}</td><td class="small">${g.features.map(f => `<span class="badge">${esc(f)}</span>`).join(" ")}</td><td><button class="btn sm">${ico("sliders")}Kelola</button></td>`;
      tr.querySelector("button").onclick = () => openGroup(g.id);
      tb.appendChild(tr);
    }
  } catch (e) {
    toast(e.message, "err");
  } finally {
    $("#rf").disabled = false;
  }
}
$("#q").oninput = () => {
  clearTimeout(timer);
  timer = setTimeout(() => load(false), 250);
};
$("#rf").onclick = () => load(true);
load(false);

/* ============== Modal kelola 1 grup ============== */
let gm = null; // elemen modal (singleton, dibuat sekali)
let gState = { jid: null, page: 1, mq: "" };
let mTimer;
function ensureGroupModal() {
  if (gm) return gm;
  gm = document.createElement("div");
  gm.className = "modal-bd";
  gm.innerHTML = `<div class="modal" style="width:min(760px,100%);max-height:86vh" role="dialog" aria-modal="true" aria-label="Kelola grup">
    <div class="mi"><span id="gTitle" style="font-weight:800">Kelola grup</span><button class="hd-btn" id="gX" aria-label="Tutup" style="width:34px;height:34px;border-radius:12px;margin-left:auto">${ico("x")}</button></div>
    <div class="ml" id="gBody" style="padding:16px" data-lenis-prevent></div>
  </div>`;
  document.body.appendChild(gm);
  gm.onclick = e => {
    if (e.target === gm) closeGroup();
  };
  gm.querySelector("#gX").onclick = closeGroup;
  return gm;
}
function closeGroup() {
  if (gm) gm.style.display = "none";
  document.documentElement.toggleAttribute("data-overlay", false);
}
async function openGroup(jid) {
  gState = { jid, page: 1, mq: "" };
  const el = ensureGroupModal();
  el.style.display = "flex";
  document.documentElement.toggleAttribute("data-overlay", true);
  el.querySelector("#gBody").innerHTML = `<div class="mut">Memuat info grup…</div>`;
  await drawGroup();
}
function groupDetailHtml(g) {
  const pic = g.picture ? `<img src="${g.picture}" alt="Foto grup">` : ico("users", 40);
  return `<div class="prof" style="margin-bottom:18px">
    <div class="avatar" id="gAvatar">${pic}</div>
    <div class="stack grow" style="gap:12px">
      <label class="field"><span>NAMA GRUP</span><input id="g_subject" value="${esc(g.subject || "")}" maxlength="100"></label>
      <label class="field"><span>DESKRIPSI</span><textarea id="g_desc" rows="3" maxlength="2048">${esc(g.desc || "")}</textarea></label>
      <div class="row" style="flex-wrap:wrap">
        <button class="btn pri" id="gSave">${ico("save")}Simpan</button>
        <label class="btn">${ico("image")}Ganti foto<input type="file" id="g_file" accept="image/png,image/jpeg,image/webp" hidden></label>
        <button class="btn danger" id="gDelPic">Hapus foto</button>
      </div>
      <div class="mut small">${g.size ?? "—"} anggota · ${g.announce ? "Hanya admin bisa kirim pesan" : "Semua anggota bisa kirim pesan"}${g.community ? " · Komunitas" : ""}</div>
    </div>
  </div>
  <div class="row" style="margin-bottom:10px"><input id="m_q" placeholder="Cari anggota…" class="grow" autocomplete="off"><button class="btn sm" id="mRefresh">${ico("refresh")}</button></div>
  <div class="tw"><table><thead><tr><th>Anggota</th><th>Nomor</th><th>Peran</th><th></th></tr></thead><tbody id="mRows"></tbody></table></div>
  <div class="row" style="justify-content:space-between;margin-top:10px"><span class="mut small">Halaman</span><div class="row"><button class="btn sm" id="mPrev">‹</button><span id="mPg" class="mut small">1 / 1</span><button class="btn sm" id="mNext">›</button></div></div>`;
}
async function drawGroup() {
  const body = gm.querySelector("#gBody");
  let g;
  try {
    g = await api(`/api/groups/${encodeURIComponent(gState.jid)}`);
  } catch (e) {
    body.innerHTML = `<div class="empty">${esc(e.message)}</div>`;
    return;
  }
  gm.querySelector("#gTitle").textContent = g.subject || "Kelola grup";
  body.innerHTML = groupDetailHtml(g);
  hydrateIcons(body);
  body.querySelector("#gSave").onclick = async () => {
    const r = await run(
      () =>
        api(`/api/groups/${encodeURIComponent(gState.jid)}`, {
          method: "POST",
          body: {
            subject: body.querySelector("#g_subject").value,
            description: body.querySelector("#g_desc").value
          }
        }),
      "Grup diperbarui"
    );
    if (r) {
      load(false);
      drawGroup();
    }
  };
  body.querySelector("#g_file").onchange = e => {
    const f = e.target.files[0];
    if (!f) return;
    if (f.size > 8 * 1048576) return toast("Maks 8 MB", "err");
    const fr = new FileReader();
    fr.onload = async () => {
      const r = await run(
        () =>
          api(`/api/groups/${encodeURIComponent(gState.jid)}/picture`, {
            method: "POST",
            body: { dataUrl: fr.result }
          }),
        "Foto grup diganti"
      );
      if (r) {
        load(false);
        drawGroup();
      }
    };
    fr.readAsDataURL(f);
  };
  body.querySelector("#gDelPic").onclick = async () => {
    const r = await run(
      () =>
        api(`/api/groups/${encodeURIComponent(gState.jid)}/picture`, {
          method: "POST",
          body: { remove: true }
        }),
      "Foto grup dihapus"
    );
    if (r) {
      load(false);
      drawGroup();
    }
  };
  body.querySelector("#m_q").oninput = () => {
    clearTimeout(mTimer);
    mTimer = setTimeout(() => {
      gState.mq = body.querySelector("#m_q").value;
      gState.page = 1;
      drawMembers();
    }, 250);
  };
  body.querySelector("#mRefresh").onclick = () => drawMembers(true);
  body.querySelector("#mPrev").onclick = () => {
    gState.page--;
    drawMembers();
  };
  body.querySelector("#mNext").onclick = () => {
    gState.page++;
    drawMembers();
  };
  await drawMembers();
}
async function drawMembers(refresh) {
  const body = gm.querySelector("#gBody");
  const tb = body.querySelector("#mRows");
  if (!tb) return;
  tb.innerHTML = `<tr><td colspan="4" class="empty">Memuat…</td></tr>`;
  let d;
  try {
    d = await api(
      `/api/groups/${encodeURIComponent(gState.jid)}/members?page=${gState.page}&q=${encodeURIComponent(gState.mq)}${refresh ? "&refresh=1" : ""}`
    );
  } catch (e) {
    tb.innerHTML = `<tr><td colspan="4" class="empty">${esc(e.message)}</td></tr>`;
    return;
  }
  gState.page = d.page;
  body.querySelector("#mPg").textContent = `${d.page} / ${d.pages}`;
  body.querySelector("#mPrev").disabled = d.page <= 1;
  body.querySelector("#mNext").disabled = d.page >= d.pages;
  tb.innerHTML = "";
  if (!d.members.length) {
    tb.innerHTML = `<tr><td colspan="4" class="empty">Tidak ada anggota.</td></tr>`;
    return;
  }
  for (const m of d.members) {
    const roleBadge =
      m.admin === "superadmin"
        ? '<span class="badge b-ok">Superadmin</span>'
        : m.admin === "admin"
          ? '<span class="badge b-ok">Admin</span>'
          : '<span class="mut small">Anggota</span>';
    const tr = document.createElement("tr");
    tr.innerHTML = `<td><b>${esc(m.name || "—")}</b></td><td class="mut small">${esc(m.number || "—")}</td><td>${roleBadge}</td><td></td>`;
    const actionTd = tr.lastElementChild;
    if (m.admin !== "superadmin") {
      const kickBtn = document.createElement("button");
      kickBtn.className = "btn sm dng";
      kickBtn.innerHTML = `${ico("ban")}Kick`;
      kickBtn.onclick = async () => {
        if (!confirm(`Keluarkan ${m.name || m.number} dari grup?`)) return;
        const r = await run(
          () =>
            api(`/api/groups/${encodeURIComponent(gState.jid)}/member-action`, {
              method: "POST",
              body: { id: m.id, action: "kick" }
            }),
          "Dikeluarkan dari grup"
        );
        if (r) {
          load(false);
          drawMembers(true);
        }
      };
      actionTd.appendChild(kickBtn);
      const roleBtn = document.createElement("button");
      roleBtn.className = "btn sm";
      roleBtn.style.marginLeft = "6px";
      roleBtn.textContent = m.admin === "admin" ? "Turunkan" : "Jadikan admin";
      roleBtn.onclick = async () => {
        const r = await run(
          () =>
            api(`/api/groups/${encodeURIComponent(gState.jid)}/member-action`, {
              method: "POST",
              body: { id: m.id, action: m.admin === "admin" ? "demote" : "promote" }
            }),
          m.admin === "admin" ? "Admin dicabut" : "Dijadikan admin"
        );
        if (r) drawMembers(true);
      };
      actionTd.appendChild(roleBtn);
    }
    tb.appendChild(tr);
  }
  hydrateIcons(tb);
}
