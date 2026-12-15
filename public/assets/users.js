let page = 1,
  pages = 1,
  timer;
async function load() {
  const d = await api(
    `/api/users?page=${page}&q=${encodeURIComponent($("#q").value)}&filter=${$("#flt").value}`
  );
  page = d.page;
  pages = d.pages;
  $("#cnt").textContent = `${d.total} user · ${d.premium} premium · ${d.banned} banned`;
  $("#pg").textContent = `${page} / ${pages}`;
  $("#prev").disabled = page <= 1;
  $("#next").disabled = page >= pages;
  const tb = $("#rows");
  tb.innerHTML = "";
  if (!d.users.length) {
    tb.innerHTML = `<tr><td colspan="6" class="empty">Tidak ada user.</td></tr>`;
    return;
  }
  for (const u of d.users) {
    const tr = document.createElement("tr");
    tr.innerHTML = `<td><b>${esc(u.name || "—")}</b><br><span class="mut small">${esc(u.id)}</span></td><td>${u.level ?? "—"}</td><td>${u.exp}</td><td>${u.limit ?? "—"}</td><td>${u.owner ? '<span class="badge b-ok">owner</span> ' : ""}${u.premium ? '<span class="badge b-ok">premium</span> ' : ""}${u.banned ? '<span class="badge b-err">banned</span>' : ""}</td><td></td>`;
    const actionTd = tr.lastElementChild;
    const viewBtn = document.createElement("button");
    viewBtn.className = "btn sm";
    viewBtn.innerHTML = ico("eye");
    viewBtn.title = "Lihat detail";
    viewBtn.onclick = () => openUser(u.id);
    actionTd.appendChild(viewBtn);
    const banBtn = document.createElement("button");
    banBtn.className = `btn sm ${u.banned ? "" : "dng"}`;
    banBtn.style.marginLeft = "6px";
    banBtn.innerHTML = `${ico("ban")}${u.banned ? "Unban" : "Ban"}`;
    banBtn.onclick = async () => {
      if (!u.banned && !confirm(`Ban ${u.name || u.id}?`)) return;
      await run(
        () =>
          api(`/api/users/${encodeURIComponent(u.id)}/ban`, {
            method: "POST",
            body: { value: !u.banned }
          }),
        u.banned ? "Di-unban" : "Di-ban"
      );
      load();
    };
    actionTd.appendChild(banBtn);
    tb.appendChild(tr);
  }
  hydrateIcons(tb);
}
$("#q").oninput = () => {
  clearTimeout(timer);
  timer = setTimeout(() => {
    page = 1;
    load();
  }, 250);
};
$("#flt").onchange = () => {
  page = 1;
  load();
};
$("#prev").onclick = () => {
  page--;
  load();
};
$("#next").onclick = () => {
  page++;
  load();
};
load();

/* ============== Modal detail user ============== */
let um = null;
let uState = { id: null };
function ensureUserModal() {
  if (um) return um;
  um = document.createElement("div");
  um.className = "modal-bd";
  um.innerHTML = `<div class="modal" style="width:min(640px,100%);max-height:86vh" role="dialog" aria-modal="true" aria-label="Detail user">
    <div class="mi"><span id="uTitle" style="font-weight:800">Detail user</span><button class="hd-btn" id="uX" aria-label="Tutup" style="width:34px;height:34px;border-radius:12px;margin-left:auto">${ico("x")}</button></div>
    <div class="ml" id="uBody" style="padding:16px" data-lenis-prevent></div>
  </div>`;
  document.body.appendChild(um);
  um.onclick = e => {
    if (e.target === um) closeUser();
  };
  um.querySelector("#uX").onclick = closeUser;
  return um;
}
function closeUser() {
  if (um) um.style.display = "none";
  document.documentElement.toggleAttribute("data-overlay", false);
}
async function openUser(id) {
  uState = { id };
  const el = ensureUserModal();
  el.style.display = "flex";
  document.documentElement.toggleAttribute("data-overlay", true);
  el.querySelector("#uBody").innerHTML = `<div class="mut">Memuat…</div>`;
  await drawUser();
}
function fmtMoney(n) {
  return new Intl.NumberFormat("id-ID").format(+n || 0);
}
function fmtExpiry(ts) {
  if (!ts) return "—";
  if (ts === Number.MAX_SAFE_INTEGER) return "Permanen";
  return new Date(ts).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });
}
function inventoryHtml(inv) {
  const cats = Object.entries(inv || {}).filter(
    ([, v]) => v && typeof v === "object" && Object.keys(v).length
  );
  if (!cats.length) return `<div class="mut small">Inventory kosong.</div>`;
  return cats
    .map(
      ([cat, items]) =>
        `<div class="setrow" style="align-items:flex-start"><span style="text-transform:capitalize;font-weight:700">${esc(cat)}</span><span class="small" style="text-align:right">${
          Object.entries(items)
            .filter(([, qty]) => qty)
            .map(([k, qty]) => `${esc(k)} <b>${esc(qty)}</b>`)
            .join(", ") || "—"
        }</span></div>`
    )
    .join("");
}
async function drawUser() {
  const body = um.querySelector("#uBody");
  let u;
  try {
    u = await api(`/api/users/${encodeURIComponent(uState.id)}`);
  } catch (e) {
    body.innerHTML = `<div class="empty">${esc(e.message)}</div>`;
    return;
  }
  um.querySelector("#uTitle").textContent = u.name || u.id;
  const isPrem = u.premium;
  body.innerHTML = `<div class="stack" style="gap:16px">
    <div class="setrow"><span>Nomor</span><span class="mut small">${esc(u.id)}</span></div>
    <div class="setrow"><span>Level / EXP</span><span>${u.level ?? "—"} · ${u.exp ?? 0}</span></div>
    <div class="setrow"><span>Limit</span><span>${u.limit ?? "—"}</span></div>
    <div class="setrow"><span>Saldo</span><span>${fmtMoney(u.money)}</span></div>
    <div class="setrow"><span>Total pesan</span><span>${u.totalMessages ?? 0}</span></div>
    <div class="setrow"><span>Status</span><span>${u.banned ? '<span class="badge b-err">banned</span>' : '<span class="badge b-ok">aktif</span>'}</span></div>
    <div class="setrow"><span>Premium</span><span>${isPrem ? `<span class="badge b-ok">aktif</span> s/d ${fmtExpiry(u.premiumExpiredAt)}` : '<span class="mut small">tidak aktif</span>'}</span></div>
    <div class="setrow"><span>Owner access</span><span>${u.ownerAcces ? '<span class="badge b-ok">ya</span>' : '<span class="mut small">tidak</span>'}</span></div>
  </div>
  <div class="row" style="flex-wrap:wrap;margin:16px 0">
    <button class="btn sm" id="u_prem1d">+1 hari</button>
    <button class="btn sm" id="u_prem7d">+7 hari</button>
    <button class="btn sm" id="u_prem30d">+30 hari</button>
    <button class="btn sm" id="u_premPerm">Permanen</button>
    <button class="btn sm dng" id="u_premOff">Cabut premium</button>
  </div>
  <div class="row" style="flex-wrap:wrap;margin-bottom:16px">
    <button class="btn sm ${u.ownerAcces ? "dng" : "pri"}" id="u_owner">${u.ownerAcces ? "Cabut akses owner" : "Jadikan owner"}</button>
    <button class="btn sm ${u.banned ? "" : "dng"}" id="u_ban">${u.banned ? "Unban" : "Ban"}</button>
  </div>
  <div class="mut small" style="margin-bottom:6px">INVENTORY (RPG)</div>
  ${inventoryHtml(u.inventory)}`;
  const premiumAction = async duration => {
    const r = await run(
      () =>
        api(`/api/users/${encodeURIComponent(uState.id)}/premium`, {
          method: "POST",
          body: { duration }
        }),
      "Premium diperbarui"
    );
    if (r) {
      load();
      drawUser();
    }
  };
  body.querySelector("#u_prem1d").onclick = () => premiumAction("1d");
  body.querySelector("#u_prem7d").onclick = () => premiumAction("7d");
  body.querySelector("#u_prem30d").onclick = () => premiumAction("30d");
  body.querySelector("#u_premPerm").onclick = () => premiumAction("permanent");
  body.querySelector("#u_premOff").onclick = async () => {
    if (!confirm("Cabut status premium user ini?")) return;
    const r = await run(
      () =>
        api(`/api/users/${encodeURIComponent(uState.id)}/premium`, {
          method: "POST",
          body: { value: false }
        }),
      "Premium dicabut"
    );
    if (r) {
      load();
      drawUser();
    }
  };
  body.querySelector("#u_owner").onclick = async () => {
    if (
      !u.ownerAcces &&
      !confirm(`Jadikan ${u.name || u.id} sebagai owner bot? Akses penuh tanpa batasan.`)
    )
      return;
    const r = await run(
      () =>
        api(`/api/users/${encodeURIComponent(uState.id)}/owner`, {
          method: "POST",
          body: { value: !u.ownerAcces }
        }),
      u.ownerAcces ? "Akses owner dicabut" : "Dijadikan owner"
    );
    if (r) {
      load();
      drawUser();
    }
  };
  body.querySelector("#u_ban").onclick = async () => {
    if (!u.banned && !confirm(`Ban ${u.name || u.id}?`)) return;
    const r = await run(
      () =>
        api(`/api/users/${encodeURIComponent(uState.id)}/ban`, {
          method: "POST",
          body: { value: !u.banned }
        }),
      u.banned ? "Di-unban" : "Di-ban"
    );
    if (r) {
      load();
      drawUser();
    }
  };
}
