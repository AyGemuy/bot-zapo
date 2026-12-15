let data = null,
  cat = "";
const flagName = {
  owner: "owner",
  premium: "premium",
  limit: "limit",
  group: "grup",
  private: "privat",
  admin: "admin",
  botAdmin: "bot admin",
  register: "daftar"
};
function render() {
  const q = $("#q").value.toLowerCase();
  const list = data.commands.filter(
    c =>
      (!cat || c.category === cat) &&
      (!q || `${c.name} ${c.aliases.join(" ")} ${c.description}`.toLowerCase().includes(q))
  );
  $("#cnt").textContent = `${list.length} / ${data.total}`;
  const tb = $("#rows");
  tb.innerHTML = "";
  if (!list.length) {
    tb.innerHTML = `<tr><td colspan="4" class="empty">Tidak ada hasil.</td></tr>`;
    return;
  }
  const f = document.createDocumentFragment();
  for (const c of list.slice(0, 400)) {
    const tr = document.createElement("tr");
    tr.innerHTML = `<td><b>${esc(c.name)}</b> ${c.flags.map(x => `<span class="badge">${flagName[x] || x}</span>`).join(" ")}</td><td class="mut small">${esc(c.aliases.slice(0, 6).join(", "))}${c.aliases.length > 6 ? " …" : ""}</td><td>${esc(c.category)}</td><td class="mut small">${esc(c.description)}</td>`;
    f.appendChild(tr);
  }
  tb.appendChild(f);
  if (list.length > 400) {
    const tr = document.createElement("tr");
    tr.innerHTML = `<td colspan="4" class="empty">Menampilkan 400 teratas dari ${list.length} — persempit pencarian.</td>`;
    tb.appendChild(tr);
  }
}
function chips() {
  const el = $("#cats");
  el.innerHTML = "";
  for (const c of ["", ...data.categories]) {
    const b = document.createElement("span");
    b.className = `chip ${cat === c ? "on" : ""}`;
    b.textContent = c || "Semua";
    b.onclick = () => {
      cat = c;
      chips();
      render();
    };
    el.appendChild(b);
  }
}
try {
  $("#q").value = new URLSearchParams(location.search).get("q") || "";
} catch {}
api("/api/commands").then(d => {
  data = d;
  chips();
  render();
});
$("#q").oninput = () => data && render();
