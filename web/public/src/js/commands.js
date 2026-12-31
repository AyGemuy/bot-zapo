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
  register: "daftar",
  nsfw: "18+"
};
let flagF = "";
let onlySelect = false;
function render() {
  const q = $("#q").value.toLowerCase();
  const list = data.commands.filter(
    c =>
      (!cat || c.category === cat) &&
      (!flagF || c.flags.includes(flagF)) &&
      (!onlySelect || c.select) &&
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
    tr.style.cursor = "pointer";
    tr.title = "Klik untuk menyalin perintah";
    tr.onclick = () =>
      navigator.clipboard?.writeText(`.${c.name}`).then(() => toast(`Disalin: .${c.name}`, "ok"));
    tr.innerHTML = `<td><b>${esc(c.name)}</b> ${c.select ? `<span class="badge b-ok">pilih</span>` : ""}${c.flags.map(x => `<span class="badge">${flagName[x] || x}</span>`).join(" ")}${c.needs.map(x => `<span class="badge b-ok">butuh ${esc(x)}</span>`).join(" ")}${c.cooldown ? `<span class="badge">cd ${c.cooldown}s</span>` : ""}${c.example ? `<br><code class="mut small">${esc(c.example)}</code>` : ""}</td><td class="mut small">${esc(c.aliases.slice(0, 6).join(", "))}${c.aliases.length > 6 ? " …" : ""}</td><td>${esc(c.category)}</td><td class="mut small">${esc(c.description)}</td>`;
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
  const chipsList = ["", ...data.categories];
  for (const c of chipsList) {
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
{
  const bar = $("#cats");
  const sel = document.createElement("select");
  sel.style.cssText = "width:auto;flex:none;margin-left:8px";
  sel.innerHTML = `<option value="">Semua akses</option>${Object.entries(flagName)
    .map(([k, v]) => `<option value="${k}">${v}</option>`)
    .join("")}`;
  sel.onchange = () => {
    flagF = sel.value;
    data && render();
  };
  bar.after(sel);
  const pick = document.createElement("span");
  pick.className = "chip";
  pick.textContent = "Punya pilihan";
  pick.title = "Perintah dengan tombol pilihan (single_select)";
  pick.onclick = () => {
    onlySelect = !onlySelect;
    pick.classList.toggle("on", onlySelect);
    data && render();
  };
  sel.after(pick);
}
