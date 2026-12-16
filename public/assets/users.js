let page = 1,
  pages = 1,
  timer;
async function load() {
  const d = await api(
    `/api/users?page=${page}&q=${encodeURIComponent($("#q").value)}&filter=${$("#flt").value}`
  );
  page = d.page;
  pages = d.pages;
  $("#cnt").textContent =
    `${d.total} user · ${d.premium} premium · ${d.banned} banned · ${d.owners} owner`;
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
    tr.innerHTML = `<td><b>${esc(u.name || "—")}</b><br><span class="mut small">${esc(u.id)}</span></td><td>${u.level ?? "—"}</td><td>${u.exp}</td><td>${u.limit ?? "—"}</td><td>${u.owner ? '<span class="badge b-warn">owner</span> ' : ""}${u.premium ? '<span class="badge b-ok">premium</span> ' : ""}${u.banned ? '<span class="badge b-err">banned</span>' : ""}</td><td><div class="row" style="justify-content:flex-end;flex-wrap:nowrap"><button class="btn sm" data-a="info">${ico("eye")}Info</button><button class="btn sm ${u.banned ? "" : "dng"}" data-a="ban">${ico("ban")}${u.banned ? "Unban" : "Ban"}</button></div></td>`;
    tr.querySelector('[data-a="info"]').onclick = () =>
      openUser(u.id, { name: u.name, onChange: load });
    tr.querySelector('[data-a="ban"]').onclick = async () => {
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
    tb.appendChild(tr);
  }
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
