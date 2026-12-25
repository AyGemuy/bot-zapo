// Tampilan paste publik: kode bernomor baris + highlight, salin/raw/unduh, sorot baris lewat #L5.
const { $, esc, req, nav, copy, codeBlock, markLines, fmtBytes, session } = St;
nav("paste");
const key = location.pathname.split("/")[2];
const ago = t => new Date(t).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });
(async () => {
  let v;
  try {
    v = await req(`/api/paste/${encodeURIComponent(key)}`);
  } catch (e) {
    $("#ttl").textContent = "Paste tidak ditemukan";
    $("#sub").textContent = e.message;
    return;
  }
  document.title = `${v.title} • Paste`;
  $("#ttl").textContent = v.title;
  const n = v.code.split("\n").length;
  $("#sub").innerHTML =
    `<span class="st-stat">${esc(v.lang)}</span> ${n} baris · ${fmtBytes(v.code.length)} · ${v.views}× dilihat · dibuat ${ago(v.createdAt)}${v.expiresAt ? " · kedaluwarsa " + ago(v.expiresAt) : ""}`;
  $("#act").innerHTML =
    `<button class="btn pri" id="a1" type="button">Salin kode</button><button class="btn" id="a2" type="button">Salin tautan</button><a class="btn" href="/p/${esc(v.key)}/raw">Raw</a><button class="btn" id="a3" type="button">Unduh</button><a class="btn" href="/paste">Paste baru</a>`;
  $("#a1").onclick = () => copy(v.code, "Kode disalin");
  $("#a2").onclick = () => copy(location.origin + "/p/" + v.key, "Tautan disalin");
  $("#a3").onclick = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([v.code], { type: "text/plain" }));
    a.download = v.title.replace(/[^\w.-]+/g, "_") || "paste.txt";
    a.click();
  };
  $("#code").innerHTML = codeBlock(v.code, v.lang);
  markLines($("#code"));
  addEventListener("hashchange", () => markLines($("#code")));
  session();
})();
