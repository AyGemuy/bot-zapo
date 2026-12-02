function render(d) {
  const tg = $("#tg");
  tg.innerHTML = "";
  for (const t of d.toggles) {
    const row = document.createElement("div");
    row.className = "setrow";
    row.innerHTML = `<span>${esc(t.label)}<br><span class="mut small">${esc(t.key)}</span></span><label class="sw"><input type="checkbox" ${t.value ? "checked" : ""} aria-label="${esc(t.label)}"><span></span></label>`;
    row.querySelector("input").onchange = async e => {
      const r = await run(
        () =>
          api("/api/settings", { method: "POST", body: { key: t.key, value: e.target.checked } }),
        "Disimpan"
      );
      if (!r) e.target.checked = !e.target.checked;
    };
    tg.appendChild(row);
  }
  const i = d.info;
  $("#info").innerHTML = [
    ["Nama", i.name],
    ["Versi", i.version],
    ["Footer", i.footer],
    ["Owner", (i.owner || []).join(", ")],
    ["Cooldown", i.cooldown + " dtk"],
    ["Limit default", i.defaultLimit],
    ["Web", d.web ? `:${d.web.port} (${d.web.host})` : "—"],
    ["Node", d.env.node],
    ["Zona waktu", d.env.tz]
  ]
    .map(([k, v]) => `<div class="kv"><span>${k}</span><span>${esc(v)}</span></div>`)
    .join("");
}
api("/api/settings").then(render);
