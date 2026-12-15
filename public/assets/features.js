// Saklar fitur: kategori & perintah
let F = null,
  q = "";
const open = new Set();

function draw() {
  const ql = q.trim().toLowerCase();
  const total = F.categories.reduce((n, c) => n + c.commands.length, 0),
    off =
      F.disabledCommands.length +
      F.categories.filter(c => c.disabled).reduce((n, c) => n + c.commands.length, 0);
  const cats = F.categories
    .map(c => {
      const cmds = c.commands.filter(
        x => !ql || x.name.toLowerCase().includes(ql) || c.name.toLowerCase().includes(ql)
      );
      if (ql && !cmds.length) return "";
      const disabledN = c.commands.filter(x => x.disabled).length;
      return `<details class="fcat" ${open.has(c.name) || ql ? "open" : ""} data-c="${esc(c.name)}"><summary><span class="fname">${esc(c.name)}<span class="mut small"> · ${c.commands.length} perintah${disabledN ? ` · ${disabledN} mati` : ""}</span></span><label class="sw" onclick="event.stopPropagation()"><input type="checkbox" data-cat="${esc(c.name)}" ${c.disabled ? "" : "checked"} aria-label="${esc(c.name)}"><span></span></label></summary>
      <div class="fcmds">${cmds.map(x => `<div class="setrow ${c.disabled ? "dim" : ""}"><span>.${esc(x.name)}<br><span class="mut small">${esc((x.description || "").slice(0, 80))}</span></span><label class="sw"><input type="checkbox" data-cmd="${esc(x.name)}" ${x.disabled ? "" : "checked"} aria-label="${esc(x.name)}"><span></span></label></div>`).join("")}</div></details>`;
    })
    .join("");
  $("#root").innerHTML = kc({
    i: "power",
    t: "Fitur",
    s: `${total} perintah · ${off} dimatikan`,
    id: "fcard",
    body: `<div class="input-ico" style="margin-bottom:14px"><i data-ico="search"></i><input id="fq" placeholder="Cari perintah atau kategori…" value="${esc(q)}"></div><div class="fcats">${cats || '<div class="mut">Tidak ada hasil.</div>'}</div>`,
    foot: "Owner tetap bisa memakai fitur yang dimatikan. Perubahan berlaku langsung."
  });
  hydrateIcons($("#root"));
  const fq = $("#fq");
  fq.oninput = () => {
    q = fq.value;
    const pos = fq.selectionStart;
    draw();
    const n = $("#fq");
    n.focus();
    n.setSelectionRange(pos, pos);
  };
  $$("details.fcat").forEach(d =>
    d.addEventListener("toggle", () => {
      d.open ? open.add(d.dataset.c) : open.delete(d.dataset.c);
    })
  );
  $$("[data-cat]").forEach(i => (i.onchange = () => set("category", i.dataset.cat, !i.checked)));
  $$("[data-cmd]").forEach(i => (i.onchange = () => set("command", i.dataset.cmd, !i.checked)));
}
async function set(type, name, disabled) {
  const r = await run(
    () => api("/api/features", { method: "POST", body: { type, name, disabled } }),
    disabled ? "Dimatikan" : "Dihidupkan"
  );
  if (r) F = r;
  draw();
}
api("/api/features").then(d => {
  F = d;
  draw();
});
