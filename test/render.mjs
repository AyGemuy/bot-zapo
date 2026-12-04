// Uji pemilih engine render: tercepat dulu, hedge saat lambat, fallback saat gagal, cooldown.
import assert from "node:assert/strict";
import http from "node:http";
import { app } from "../core/state.js";
import { renderViaApi, renderHtml, rankVersions, getRenderStats } from "../core/render.js";
let n = 0;
const ok = (v, m) => (assert.ok(v, m), n++, console.log("  ✓ " + m));

// versi → perilaku: ms (latensi) | "fail" (500) | "hang"
let beh = {};
const hits = [];
const srv = http
  .createServer((req, res) => {
    const v = req.url.match(/html2img\/v(\d+)/)?.[1];
    hits.push(v);
    const b = beh[v] ?? 300;
    if (b === "hang") return;
    if (b === "fail") return res.writeHead(500).end("boom");
    setTimeout(
      () =>
        res
          .writeHead(200, { "Content-Type": "application/json" })
          .end(JSON.stringify({ url: `http://x/${v}.png` })),
      b
    );
  })
  .listen(0);
await new Promise(r => srv.on("listening", r));
app.config = { ...(app.config || {}), api: { wudysoft: `http://127.0.0.1:${srv.address().port}` } };

console.log("== render engine ==");
beh = { 5: 900, 1: 100, 2: 400 };
let r = await renderViaApi({ html: "<b>x</b>" }, { timeout: 3000 });
ok(r.url && r.ver === "v5", "belum ada data → v5 dulu");
ok(rankVersions()[0] === "v5", "v5 sempat tercatat 900ms");
// paksa v1 (lebih cepat) dicoba lewat first → belajar
r = await renderViaApi({ html: "<b>x</b>" }, { first: "v1" });
ok(r.ver === "v1" && rankVersions()[0] === "v1", "v1 lebih cepat → jadi peringkat 1");
hits.length = 0;
r = await renderViaApi({ html: "<b>x</b>" });
ok(r.ver === "v1" && hits[0] === "1", "render berikutnya memakai versi tercepat");

console.log("== fallback & cooldown ==");
beh = { 1: "fail", 5: "fail", 2: 200 };
r = await renderViaApi({ html: "x" });
ok(r.url && r.ver !== "v1" && r.ver !== "v5", "gagal → fallback ke versi lain, tidak eror");
ok(rankVersions()[0] === "v2", "1x gagal → versi sehat & cepat naik ke peringkat 1");
await renderViaApi({ html: "x" }, { first: "v1" }); // dipaksa lagi → gagal beruntun
ok(getRenderStats().v1.cooling, "gagal beruntun → cooldown");
ok(
  rankVersions().indexOf("v1") > rankVersions().indexOf("v2"),
  "versi cooldown diurutkan belakang"
);

console.log("== hedge saat lambat ==");
beh = { 2: "hang", 3: 150 };
const best = rankVersions()[0];
beh[best.slice(1)] = "hang";
const t = Date.now();
r = await renderViaApi({ html: "x" });
ok(
  r.url && Date.now() - t < 9000,
  `versi macet tidak menahan render (${Date.now() - t}ms, ${r.ver})`
);

console.log("== semua gagal ==");
beh = new Proxy({}, { get: () => "fail" });
r = await renderViaApi({ html: "x" }, { deadline: 5000 });
ok(r.url === null && typeof r.error === "string", "semua gagal → url null + pesan, tidak melempar");
const rh = await renderHtml("<b>x</b>");
ok(rh.url === null && rh.buffer === null, "renderHtml tetap aman bila semua gagal");
srv.close();
console.log(`\n${n} lulus`);
process.exit(0);
