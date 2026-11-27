const box = $("#log"); let paused = false, es = null, lastId = 0, all = [];
const MAX = 2000;
const visible = e => ($("#lv").value === "all" || e.level === $("#lv").value) && (!$("#q").value || e.text.toLowerCase().includes($("#q").value.toLowerCase()));
function line(e) { const d = document.createElement("div"); d.className = `l-${e.level}`; d.innerHTML = `<span class="t">${new Date(e.ts).toLocaleTimeString("id-ID", { hour12: false })}</span>${ansiToHtml(e.raw)}`; return d; }
function render() { box.innerHTML = ""; const f = document.createDocumentFragment(); all.filter(visible).slice(-MAX).forEach(e => f.appendChild(line(e))); box.appendChild(f); box.scrollTop = box.scrollHeight; }
function add(e) {
  if (e.id <= lastId) return; lastId = e.id; all.push(e); if (all.length > MAX) all.shift();
  if (paused || !visible(e)) return;
  const stick = box.scrollTop + box.clientHeight >= box.scrollHeight - 40;
  box.appendChild(line(e)); while (box.childElementCount > MAX) box.firstChild.remove();
  if (stick) box.scrollTop = box.scrollHeight;
}
function connect() {
  es = new EventSource(`/api/logs/stream?since=${lastId}`);
  es.onopen = () => { $("#st").textContent = "live"; $("#st").className = "badge b-ok"; };
  es.onmessage = m => { try { add(JSON.parse(m.data)); } catch {} };
  es.onerror = () => { $("#st").textContent = "terputus — mencoba lagi…"; $("#st").className = "badge b-warn"; };
}
$("#lv").onchange = render; $("#q").oninput = render;
$("#pause").onclick = () => { paused = !paused; $("#pause span").textContent = paused ? "Lanjut" : "Jeda"; $("#pause").firstElementChild.innerHTML = ico(paused ? "play" : "pause"); if (!paused) render(); };
$("#clr").onclick = () => run(async () => { await api("/api/logs/clear", { method: "POST", body: {} }); all = []; render(); }, "Log dibersihkan");
$("#dl").onclick = () => { const b = new Blob([all.map(e => `${new Date(e.ts).toISOString()} [${e.level}] ${e.text}`).join("\n")], { type: "text/plain" }); const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = `bot-log-${Date.now()}.txt`; a.click(); URL.revokeObjectURL(a.href); };
connect();
