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
      tr.querySelector("button").onclick = () =>
        openGroup(g.id, { name: g.subject, onChange: () => load(false) });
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
