function render(d) {
  const tg = $("#tg");
  tg.innerHTML = "";
  for (const t of d.toggles) {
    const row = document.createElement("div");
    row.className = "setrow";
    row.innerHTML = `<span>${esc(t.label)}<br><span class="mut small">${esc(t.help || "")}</span></span><label class="sw"><input type="checkbox" ${t.value ? "checked" : ""} aria-label="${esc(t.label)}"><span></span></label>`;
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
  const bt = d.buttonText;
  if (bt && $("#bt")) {
    const L = { split: "Bawaan (body + footer)", body: "Semua di body", footer: "Teks di footer" };
    const opts = (cur, def) =>
      (def ? `<option value="">Ikuti global</option>` : "") +
      bt.modes
        .map(m => `<option value="${m}" ${m === cur ? "selected" : ""}>${L[m]}</option>`)
        .join("");
    $("#bt").innerHTML =
      `<div class="setrow"><span>Penempatan teks tombol<br><span class="mut small">berlaku untuk semua plugin</span></span><select id="btMode" aria-label="Mode global">${opts(bt.mode)}</select></div>
<div class="setrow"><span>Per perintah<br><span class="mut small">mis. menu, profile, daily</span></span><span class="btrow"><input id="btCmd" placeholder="perintah" aria-label="Perintah"><select id="btCmdMode" aria-label="Mode perintah">${opts("", true)}</select><button class="btn" id="btAdd">Simpan</button></span></div>
<div id="btList">${Object.entries(bt.commands)
        .map(
          ([c, m]) =>
            `<div class="kv"><span>.${esc(c)}</span><span>${L[m] || m} <button class="btn sm" data-del="${esc(c)}">Hapus</button></span></div>`
        )
        .join("")}</div>`;
    $("#btMode").onchange = async e => {
      const r = await run(
        () =>
          api("/api/settings", {
            method: "POST",
            body: { key: "buttonText", value: e.target.value }
          }),
        "Disimpan"
      );
      if (r) render(r);
    };
    $("#btAdd").onclick = async () => {
      const r = await run(
        () =>
          api("/api/settings", {
            method: "POST",
            body: { key: "buttonTextCmd", command: $("#btCmd").value, value: $("#btCmdMode").value }
          }),
        "Disimpan"
      );
      if (r) render(r);
    };
    document.querySelectorAll("#btList [data-del]").forEach(b => {
      b.onclick = async () => {
        const r = await run(
          () =>
            api("/api/settings", {
              method: "POST",
              body: { key: "buttonTextCmd", command: b.dataset.del, value: "" }
            }),
          "Dihapus"
        );
        if (r) render(r);
      };
    });
  }
  // Proteksi global: daftar anti dari server, satu simpan untuk semuanya
  if (d.protect && $("#protect")) {
    const box = $("#protect");
    box.innerHTML = "";
    const state = {};
    for (const it of d.protect.items) {
      state[it.key] = it.value;
      const row = document.createElement("div");
      row.className = "setrow";
      row.innerHTML = `<span>${esc(it.name)}<br><span class="mut small">${esc(it.desc || "")}</span></span><label class="sw"><input type="checkbox" data-p="${esc(it.key)}" ${it.value ? "checked" : ""} aria-label="${esc(it.name)}"><span></span></label>`;
      row.querySelector("input").onchange = async e => {
        const body = { ...state, [it.key]: e.target.checked };
        const r = await run(
          () => api("/api/settings", { method: "POST", body: { key: "protect", value: body } }),
          "Proteksi global disimpan"
        );
        if (!r) e.target.checked = !e.target.checked;
        else {
          state[it.key] = e.target.checked;
          const it2 = (r.protect?.items || []).find(x => x.key === it.key);
          if (it2) state[it.key] = it2.value;
        }
      };
      box.appendChild(row);
    }
    const tune = document.createElement("div");
    tune.className = "row";
    tune.style.cssText = "gap:10px;flex-wrap:wrap;margin-top:10px";
    tune.innerHTML = `<label class="field" style="max-width:200px"><span>AMBANG TAGALL (member)</span><input class="inp" id="pr_max" type="number" min="2" max="100" value="${Number(d.protect.tagallMax || 5)}"></label>
      <label class="field" style="max-width:200px"><span>MODE VIRTEX</span><select class="inp" id="pr_lvl">
        <option value="ketat" ${d.protect.antivirtexLevel !== "longgar" ? "selected" : ""}>ketat</option>
        <option value="longgar" ${d.protect.antivirtexLevel === "longgar" ? "selected" : ""}>longgar</option>
      </select></label>
      <button class="btn pri" id="pr_save">Simpan pengaturan</button>`;
    box.appendChild(tune);
    $("#pr_save", box).onclick = async () => {
      const body = {
        ...state,
        tagallMax: Number($("#pr_max", box).value) || 5,
        antivirtexLevel: $("#pr_lvl", box).value
      };
      await run(
        () => api("/api/settings", { method: "POST", body: { key: "protect", value: body } }),
        "Proteksi global disimpan"
      );
    };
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
