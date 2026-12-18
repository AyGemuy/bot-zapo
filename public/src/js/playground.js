// Playground: form dibuat dari parameter endpoint (path dari ?path=), jalankan lewat proxy server (wajib login).
const { $, esc, req, nav, copy, highlight, fmtBytes, session } = St;
nav("play");

const id = new URLSearchParams(location.search).get("path") || "";
const LONG = /^(prompt|text|code|html|content|message|question|input|query|q|description)$/i;
let entry = null;
let authed = false;

const values = () => {
  const p = {};
  for (const el of document.querySelectorAll("#form [data-p]")) {
    const v = el.value.trim();
    if (v) p[el.dataset.p] = v;
  }
  return p;
};
const opts = () => ({ method: $("#fm").value, version: +($("#fv").value || 0) || 0 });
function buildUrl() {
  const { method, version } = opts();
  const base = `${entry.url}${version ? "/v" + version : ""}`;
  return method === "GET" ? `${base}?${new URLSearchParams(values())}` : base;
}
function buildCurl() {
  const { method } = opts();
  return method === "GET"
    ? `curl "${buildUrl()}"`
    : `curl -X POST "${buildUrl()}" -H "Content-Type: application/json" -d '${JSON.stringify(values())}'`;
}

async function pick() {
  $("#pick").hidden = false;
  const q = $("#pq");
  const run = async () => {
    const d = await req(
      `/api/docs/tree?${new URLSearchParams({ q: q.value.trim(), size: 12 })}`
    ).catch(() => null);
    if (!d) return;
    const rows = d.items.filter(i => i.type === "file");
    $("#pres").innerHTML = q.value.trim()
      ? rows
          .map(
            i =>
              `<a class="st-item file" href="/playground?path=${encodeURIComponent(i.id)}"><span class="tx"><div class="nm">/api/${esc(i.id)}</div><div class="sb"><span class="st-m ${i.method === "POST" ? "post" : ""}">${i.method}</span>${i.params} param</div></span><span class="st-tryl">Pilih ▸</span></a>`
          )
          .join("") || '<p class="st-meta">Tidak ada hasil.</p>'
      : '<p class="st-meta">Ketik untuk mencari, atau <a href="/docs" style="color:var(--a2)">jelajahi Docs</a>.</p>';
  };
  let t;
  q.addEventListener("input", () => (clearTimeout(t), (t = setTimeout(run, 250))));
  run();
}

function form() {
  const fields = entry.params
    .map(p => {
      const need = entry.required.includes(p);
      const area = LONG.test(p);
      return `<div class="st-field"><label for="f_${esc(p)}"><span>${esc(p)}</span>${need ? "<b>wajib</b>" : "<span>opsional</span>"}</label>${
        area
          ? `<textarea id="f_${esc(p)}" data-p="${esc(p)}" rows="3"></textarea>`
          : `<input id="f_${esc(p)}" data-p="${esc(p)}" />`
      }</div>`;
    })
    .join("");
  $("#form").innerHTML = `${fields || '<p class="st-meta">Endpoint ini tanpa parameter.</p>'}
    <div class="st-row">
      <div class="st-field" style="flex:1 1 120px"><label for="fm">Metode</label><select id="fm"><option>GET</option><option>POST</option></select></div>
      <div class="st-field" style="flex:1 1 120px"><label for="fv">Versi (opsional)</label><input id="fv" type="number" min="0" max="999" placeholder="mis. 2" /></div>
    </div>`;
  $("#fm").value = entry.method;
  for (const [k, v] of new URLSearchParams(location.search)) {
    if (k === "path") continue;
    const el = document.querySelector(`#form [data-p="${CSS.escape(k)}"]`);
    if (el) el.value = v;
  }
}

function blobUrl(b64, type) {
  const bin = atob(b64);
  const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return URL.createObjectURL(new Blob([arr], { type }));
}
function show(r) {
  const ct = r.contentType.split(";")[0];
  let body = "";
  if (r.truncated) body = '<p class="st-meta">Respons terlalu besar untuk ditampilkan.</p>';
  else if (r.text != null) {
    let txt = r.text;
    let lang = "text";
    if (/json/.test(ct))
      try {
        txt = JSON.stringify(JSON.parse(txt), null, 2);
        lang = "json";
      } catch {}
    body = `<pre class="st-pre" style="max-height:480px">${highlight(txt, lang)}</pre>`;
    const urls = [...new Set(txt.match(/https?:\/\/[^\s"'<>\\]+/g) || [])].slice(0, 8);
    if (urls.length)
      body += `<h4 class="st-meta" style="margin:12px 0 4px">Tautan di respons</h4><div class="st-tags">${urls.map(u => `<a class="st-tag" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(u.length > 60 ? u.slice(0, 58) + "…" : u)}</a>`).join("")}</div>`;
  } else if (/^image\//.test(ct))
    body = `<img class="st-media" alt="hasil" src="data:${esc(ct)};base64,${r.base64}" />`;
  else if (/^audio\//.test(ct))
    body = `<audio class="st-media" controls src="${blobUrl(r.base64, ct)}"></audio>`;
  else if (/^video\//.test(ct))
    body = `<video class="st-media" controls src="${blobUrl(r.base64, ct)}"></video>`;
  else
    body = `<a class="btn" download="hasil" href="${blobUrl(r.base64, ct)}">Unduh (${fmtBytes(r.size)})</a>`;
  $("#res").innerHTML =
    `<div class="st-row" style="margin-bottom:10px"><span class="st-stat ${r.ok ? "ok" : "bad"}">${r.status}</span><span class="st-stat">${r.ms} ms</span><span class="st-stat">${fmtBytes(r.size)}</span><span class="st-stat">${esc(ct)}</span></div>${body}`;
}

async function run() {
  if (!authed)
    return void (location.href = `/login?next=${encodeURIComponent(location.pathname + location.search)}`);
  const btn = $("#run");
  btn.disabled = true;
  btn.textContent = "Menjalankan…";
  $("#res").innerHTML = '<p class="st-meta">Menunggu respons…</p>';
  try {
    show(
      await req("/api/docs/try", {
        method: "POST",
        body: { id: entry.id, params: values(), ...opts() }
      })
    );
  } catch (e) {
    $("#res").innerHTML = `<div class="st-note">${esc(e.message)}</div>`;
  }
  btn.disabled = false;
  btn.textContent = "Jalankan";
}

(async () => {
  authed = (await session()).authed;
  if (!id) return pick();
  try {
    entry = await req(`/api/docs/entry?id=${encodeURIComponent(id)}`);
  } catch {
    $("#sub").textContent = "Endpoint tidak ditemukan.";
    return pick();
  }
  document.title = `Playground • /api/${entry.id}`;
  $("#sub").textContent = `Coba /api/${entry.id} — ${entry.params.length} parameter`;
  $("#ttl").textContent = `/api/${entry.id}`;
  $("#adoc").href = `/docs/${entry.id}`;
  $("#work").hidden = false;
  if (!authed)
    $("#auth").innerHTML =
      `<div class="st-note">Menjalankan endpoint butuh login dashboard. <a href="/login?next=${encodeURIComponent(location.pathname + location.search)}">Masuk dulu</a> — form dan salin cURL tetap bisa dipakai.</div>`;
  form();
  $("#run").onclick = run;
  $("#curl").onclick = () => copy(buildUrl(), "URL disalin");
  $("#ccurl").onclick = () => copy(buildCurl(), "cURL disalin");
  document.addEventListener("keydown", e => (e.ctrlKey || e.metaKey) && e.key === "Enter" && run());
})();
