// Uji pemilih engine render: tercepat dulu, hedge saat lambat, fallback saat gagal, cooldown.
import assert from "node:assert/strict";
import http from "node:http";
import { app } from "../src/core/state.js";
import { normalizeBase, apiBase } from "../src/render/api-base.js";
import {
  renderViaApi,
  renderHtml,
  rankVersions,
  getRenderStats,
  getRedirectCache
} from "../src/render/index.js";
let n = 0;
const ok = (v, m) => (assert.ok(v, m), n++, console.log("  ✓ " + m));

// versi → perilaku: ms (latensi) | "fail" (500) | "hang"
let beh = {};
const hits = [];
const srv = http
  .createServer((req, res) => {
    const v = req.url.match(/html2img\/v(\d+)/)?.[1];
    hits.push(req.url.startsWith("/real") ? "real" + v : v);
    if (typeof beh.redirect === "number" && (beh.all || !req.url.startsWith("/real")))
      return res
        .writeHead(beh.redirect, {
          Location: typeof beh.loc === "function" ? beh.loc(req.url) : "/real" + req.url
        })
        .end();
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

console.log("== redirect 308 ==");
beh = { redirect: 308, 5: 100 };
hits.length = 0;
r = await renderViaApi({ html: "x" }, { first: "v5" });
ok(
  r.url && r.ver === "v5" && hits.join() === "5,real5",
  "308 diikuti (POST + body dipertahankan) → sukses"
);
hits.length = 0;
r = await renderViaApi({ html: "x" }, { first: "v5" });
ok(r.url && hits.join() === "real5", "tujuan redirect diingat → langsung ke alamat akhir");
ok(
  Object.values(getRedirectCache()).some(u => /\/real\/api\/tools\/html2img\/v5$/.test(u)),
  "cache redirect tersedia"
);
beh = {
  redirect: 301,
  loc: u => "http://" + app.config.api.wudysoft.replace(/^https?:\/\//, "") + "/real" + u,
  7: 100
};
r = await renderViaApi({ html: "x" }, { first: "v7" });
ok(r.url && r.ver === "v7", "301 dengan Location absolut");
beh = { redirect: 308, all: true, loc: u => u, 2: 100 }; // loop tak berujung (juga di alamat yang pernah diingat)
r = await renderViaApi({ html: "x" }, { first: "v2", deadline: 6000 });
ok(r.url === null && /redirect/.test(r.error), "loop redirect dihentikan & dilaporkan");
beh = { redirect: 308, all: true, loc: () => "", 3: 100 };
r = await renderViaApi({ html: "x" }, { first: "v3", deadline: 4000 });
ok(
  r.url === null && /Location|redirect/.test(r.error),
  "308 tanpa Location → dilaporkan, tidak melempar"
);

console.log("== satu config domain API ==");
ok(normalizeBase("wudysoft.my.id") === "https://wudysoft.my.id", "domain polos → https://domain");
ok(
  normalizeBase("https://wudysoft.my.id/") === "https://wudysoft.my.id",
  "garis miring akhir dibuang"
);
ok(
  normalizeBase("api-wudysoft.netlify.app/api/") === "https://api-wudysoft.netlify.app",
  "domain netlify + /api dinormalkan"
);
ok(
  normalizeBase("http://127.0.0.1:8080") === "http://127.0.0.1:8080",
  "skema http eksplisit dipertahankan"
);
ok(normalizeBase("") === "https://wudysoft.my.id", "kosong → domain bawaan");
const keep = app.config.api.wudysoft;
app.config.api.wudysoft = "baru.example.com";
ok(apiBase() === "https://baru.example.com", "apiBase() membaca app.config.api.wudysoft");
app.config.api.wudysoft = keep;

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
