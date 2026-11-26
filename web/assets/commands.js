let data = null, cat = "";
const flagName = { owner: "owner", premium: "premium", limit: "limit", group: "grup", private: "privat", admin: "admin", botAdmin: "bot admin", register: "daftar" };
function render() {
  const q = $("#q").value.toLowerCase();
  const list = data.commands.filter(c => (!cat || c.category === cat) && (!q || `${c.name} ${c.aliases.join(" ")} ${c.description}`.toLowerCase().includes(q)));
  $("#cnt").textContent = `${list.length} / ${data.total}`;
  const tb = $("#rows"); tb.innerHTML = "";
  if (!list.length) { tb.innerHTML = `<tr><td colspan="4" class="empty">Tidak ada hasil.</td></tr>`; return; }
  for (const c of list) {
    const tr = document.createElement("tr");
    tr.innerHTML = `<td><b>${esc(c.name)}</b> ${c.flags.map(f => `<span class="badge">${flagName[f] || f}</span>`).join(" ")}</td><td class="mut small">${esc(c.aliases.slice(0, 6).join(", "))}${c.aliases.length > 6 ? " …" : ""}</td><td>${esc(c.category)}</td><td class="mut small">${esc(c.description)}</td>`;
    tb.appendChild(tr);
  }
}
function chips() {
  const el = $("#cats"); el.innerHTML = "";
  for (const c of ["", ...data.categories]) {
    const b = document.createElement("span"); b.className = `chip ${cat === c ? "on" : ""}`; b.textContent = c || "Semua";
    b.onclick = () => { cat = c; chips(); render(); }; el.appendChild(b);
  }
}
api("/api/commands").then(d => { data = d; chips(); render(); });
$("#q").oninput = () => data && render();
