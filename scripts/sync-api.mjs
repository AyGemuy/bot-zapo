// Segarkan cache spesifikasi API tanpa menyalakan bot.
//   npm run sync:api            ambil rute dari server, tulis cache (dipakai bot saat start)
//   npm run sync:api -- --uji   sekalian uji tiap keluarga yang punya contoh tautan
// Cache: src/storage/data/api-spec-auto.json (+ api-index-auto.json), hasil belajar: api-learned.json.
import { app } from "@/core/state.js";

app.db ??= {};

const discovery = await import("@/api/api-discovery.js");
const learn = await import("@/api/api-learn.js");

const args = process.argv.slice(2);
const t0 = Date.now();
const r = await discovery.refresh({ force: true });
if (!r.ok) {
  console.log(`gagal menyegarkan: ${r.error}`);
  process.exit(1);
}
const s = discovery.stats();
const l = learn.summary();
console.log(`rute      : ${s.routes}`);
console.log(`keluarga  : ${s.families} (${s.versions} versi)`);
console.log(`sumber    : ${s.base}`);
console.log(`durasi    : ${Date.now() - t0} ms`);
console.log(
  `belajar   : ${l.ok} keluarga punya versi hidup · ${l.dead} versi mati · ${l.chats} obrolan AI`
);

if (args.includes("--uji")) {
  const http = (await import("@/core/http.js")).default;
  const { apiBase } = await import("@/render/api-base.js");
  const urls = JSON.parse(
    (await import("node:fs")).readFileSync(new URL("./download-urls.json", import.meta.url), "utf8")
  );
  const sample = urls.url ?? urls;
  let ok = 0;
  let bad = 0;
  for (const [id, url] of Object.entries(sample)) {
    const fam = discovery.family(`download/${id}`) ?? discovery.family(id);
    if (!fam) continue;
    let hit = 0;
    for (const ver of fam.versions) {
      try {
        const res = await http.request({
          url: `${apiBase()}/api/${fam.id}${ver ? `/v${ver}` : ""}`,
          method: "GET",
          params: { url },
          responseType: "arraybuffer",
          timeout: 45e3
        });
        const text = Buffer.from(res.data).toString("utf8");
        if (res.status === 200 && !/"error"\s*:/i.test(text.slice(0, 400))) {
          learn.noteOk(fam.id, ver);
          hit++;
        }
      } catch (e) {
        if ([404, 410].includes(Number(e?.status))) learn.noteDead(fam.id, ver);
      }
    }
    if (hit) ok++;
    else bad++;
    console.log(`${hit ? "ok " : "—  "} ${fam.id} · ${hit} versi menjawab`);
  }
  learn.flush();
  console.log(`\nuji: ${ok} keluarga menjawab, ${bad} tidak`);
}

learn.flush();
process.exit(0);
