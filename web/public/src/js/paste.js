// Paste baru + daftar paste (wajib login untuk membuat; tautan hasilnya publik).
const { $, esc, req, nav, copy, highlight, session, toast } = St;
nav("paste");

const LANGS = [
  "text",
  "javascript",
  "typescript",
  "json",
  "python",
  "html",
  "css",
  "bash",
  "php",
  "java",
  "c",
  "cpp",
  "csharp",
  "go",
  "rust",
  "sql",
  "yaml",
  "markdown"
];
$("#lang").innerHTML = LANGS.map(l => `<option>${l}</option>`).join("");

function guess(c) {
  if (/^\s*[{[][\s\S]*[}\]]\s*$/.test(c) && /"\s*:/.test(c)) return "json";
  if (/^\s*<(!doctype|html|div|head|body)/i.test(c)) return "html";
  if (/^#!.*\b(ba)?sh\b|^\s*(echo|sudo|apt|npm|cd) /m.test(c)) return "bash";
  if (/^\s*(def |import \w+$|from \w+ import|print\()/m.test(c)) return "python";
  if (/^\s*(SELECT|INSERT|UPDATE|CREATE TABLE)\b/im.test(c)) return "sql";
  if (/\b(const|let|function|=>|require\(|import .* from)\b/.test(c)) return "javascript";
  if (/[.#][\w-]+\s*\{[^}]*:/.test(c)) return "css";
  return "text";
}
let langTouched = false;
const prev = () => {
  const c = $("#code").value;
  const n = c ? c.split("\n").length : 0;
  $("#cnt").textContent = `${n} baris · ${c.length} huruf`;
  $("#prev").innerHTML = c
    ? `<pre class="st-pre" style="max-height:420px">${highlight(c.slice(0, 20000), $("#lang").value)}</pre>`
    : '<p class="st-meta">Pratinjau dengan highlight muncul di sini.</p>';
};
$("#code").addEventListener("input", () => {
  if (!langTouched) $("#lang").value = guess($("#code").value);
  prev();
});
$("#lang").addEventListener("change", () => ((langTouched = true), prev()));
$("#code").addEventListener("keydown", e => {
  if (e.key !== "Tab") return;
  e.preventDefault();
  const t = e.target;
  const s = t.selectionStart;
  t.setRangeText("  ", s, t.selectionEnd, "end");
  prev();
});
$("#clr").onclick = () => {
  $("#code").value = "";
  $("#title").value = "";
  prev();
};

let authed = false;
async function mine() {
  if (!authed) return;
  const d = await req("/api/paste").catch(() => ({ items: [] }));
  $("#mine").innerHTML = d.items.length
    ? d.items
        .slice(0, 20)
        .map(
          i =>
            `<div class="st-item"><span class="tx"><div class="nm"><a href="/p/${i.key}">${esc(i.title)}</a></div><div class="sb"><span class="st-stat">${esc(i.lang)}</span>${i.lines} baris · ${i.views}× dilihat</div></span><button class="btn sm" data-c="${i.key}" type="button">Salin</button><button class="btn sm dng" data-d="${i.key}" type="button">Hapus</button></div>`
        )
        .join("")
    : '<p class="st-meta">Belum ada paste.</p>';
}
$("#mine").addEventListener("click", async e => {
  const c = e.target.closest("[data-c]");
  if (c) return copy(`${location.origin}/p/${c.dataset.c}`, "Tautan disalin");
  const d = e.target.closest("[data-d]");
  if (d && confirm("Hapus paste ini?")) {
    await req(`/api/paste/${d.dataset.d}`, { method: "DELETE" }).catch(x => toast(x.message));
    mine();
  }
});
$("#form").addEventListener("submit", async e => {
  e.preventDefault();
  if (!authed) return void (location.href = `/login?next=/paste`);
  const b = $("#go");
  b.disabled = true;
  try {
    const r = await req("/api/paste", {
      method: "POST",
      body: {
        title: $("#title").value,
        lang: $("#lang").value,
        code: $("#code").value,
        expire: $("#exp").value
      }
    });
    location.href = r.url;
  } catch (x) {
    toast(x.message);
    b.disabled = false;
  }
});
(async () => {
  authed = (await session()).authed;
  if (!authed)
    $("#auth").innerHTML =
      '<div class="st-note">Membagikan paste butuh login dashboard. <a href="/login?next=/paste">Masuk dulu</a>. Tautan paste yang sudah dibuat bisa dibuka siapa saja.</div>';
  prev();
  mine();
})();
