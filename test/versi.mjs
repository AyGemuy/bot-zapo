// Uji plugin .versi: format info npm, perbandingan versi, fallback offline, validasi nama paket.
import fs from "fs";
import os from "os";
import path from "path";
process.chdir(path.resolve(path.dirname(new URL(import.meta.url).pathname), ".."));
const mod = await import(new URL("../src/plugins/info/versi.js", import.meta.url));
const plug = mod.default,
  { cmpVer, formatInfo, fetchInfo } = mod.__test;
let pass = 0,
  fail = 0;
const ok = (c, n) => {
  c ? (pass++, console.log("  ✓", n)) : (fail++, console.log("  ✗", n));
};
const meta = {
  name: "zapo-js",
  description: "Lib",
  "dist-tags": { latest: "9.9.9", next: "10.0.0-rc.1" },
  maintainers: [{ name: "vini" }],
  time: {
    created: "2026-03-17T00:00:00Z",
    modified: "2026-11-26T00:00:00Z",
    "9.9.9": "2026-11-26T00:00:00Z"
  },
  versions: {
    "9.9.8": {},
    "9.9.9": {
      description: "Lib",
      license: "MIT",
      author: "A <a@b.c> (https://x)",
      engines: { node: ">=20.9.0" },
      peerDependencies: { ws: "^8" },
      dist: { unpackedSize: 2097152, fileCount: 10 },
      homepage: "https://h",
      repository: { url: "git+https://github.com/o/r.git" },
      bugs: { url: "https://i" },
      types: "i.d.ts",
      type: "module",
      keywords: ["wa"]
    }
  }
};
const calls = [];
const fetcher = async url => {
  calls.push(url);
  if (url.includes("/downloads/"))
    return {
      ok: true,
      status: 200,
      json: async () => ({ downloads: url.includes("week") ? 1234 : 5678 })
    };
  if (url.includes("tidak-ada")) return { ok: false, status: 404 };
  return { ok: true, status: 200, json: async () => meta };
};
ok(
  cmpVer("1.12.0", "1.12.2") < 0 &&
    cmpVer("1.12.2", "1.12.2") === 0 &&
    cmpVer("2.0.0", "1.99.9") > 0,
  "cmpVer"
);
const d = await fetchInfo("zapo-js", { fetcher, noCache: true });
const t = formatInfo(d, { node: "22.1.0" });
ok(
  d.latest === "9.9.9" &&
    d.week === 1234 &&
    d.month === 5678 &&
    d.versions === 2 &&
    d.author === "A" &&
    d.repo === "https://github.com/o/r",
  "fetchInfo meringkas metadata"
);
ok(
  /Terbaru \(latest\)\* : 9\.9\.9/.test(t) &&
    /MIT/.test(t) &&
    /2\.00 MB/.test(t) &&
    /1\.234|1,234/.test(t) &&
    /ESM \+ TypeScript/.test(t) &&
    /✅/.test(t) &&
    /npm i zapo-js@latest/.test(t),
  "formatInfo memuat semua bagian"
);
ok(
  /tersedia 9\.9\.9/.test(t) || /terbaru|tersedia|lebih baru|belum/.test(t),
  "status versi terpasang"
);
const t2 = formatInfo({ ...d, engines: { node: ">=99" } }, { node: "22.0.0" });
ok(/❌/.test(t2), "Node tidak memenuhi engines → ❌");
const noDl = await fetchInfo("zapo-js", {
  fetcher: async u =>
    u.includes("/downloads/")
      ? { ok: false, status: 403 }
      : { ok: true, status: 200, json: async () => meta },
  noCache: true
});
ok(
  noDl.week === null && /Unduhan\* : -/.test(formatInfo(noDl)),
  "API unduhan gagal → tetap tampil (opsional)"
);
const n0 = calls.length;
await fetchInfo("zapo-js", { fetcher });
await fetchInfo("zapo-js", { fetcher });
ok(calls.length - n0 <= 3, "cache 10 menit");
const replies = [];
const ctx = q => ({
  query: q,
  prefix: ".",
  react: async () => {},
  reply: async x => replies.push(x)
});
await plug.execute({}, ctx("!!bad"), {});
ok(/tidak valid/.test(replies.at(-1)), "nama paket tidak valid ditolak");
const real = globalThis.fetch;
globalThis.fetch = async () => {
  throw new Error("offline");
};
await plug.execute({}, ctx("npm --fresh"), {});
globalThis.fetch = real;
ok(
  /Tidak bisa menghubungi npm/.test(replies.at(-1)) && /zapo-js@\d/.test(replies.at(-1)),
  "offline → fallback versi terpasang"
);
{
  // tanpa argumen: info zapo-js yang sedang dipakai, tetap tampil walau npm offline
  const L = mod.__test.localInfo("zapo-js");
  const inst = JSON.parse(fs.readFileSync("node_modules/zapo-js/package.json", "utf8")).version;
  ok(
    L &&
      L.version === inst &&
      L.files > 100 &&
      L.size > 1e6 &&
      L.peers.some(x => x.startsWith("ws@")),
    "localInfo membaca node_modules/zapo-js"
  );
  globalThis.fetch = async () => {
    throw new Error("offline");
  };
  await plug.execute({}, ctx("--fresh"), {});
  const r = replies.at(-1);
  ok(
    r.includes("Y A N G  D I P A K A I") &&
      r.includes(`*${inst}*`) &&
      /status update tidak tersedia/.test(r) &&
      /Info lengkap npm: \.versi npm/.test(r),
    "`.versi` tanpa input → info yang dipakai (npm offline)"
  );
  globalThis.fetch = async u =>
    String(u).includes("/downloads/")
      ? { ok: false, status: 403 }
      : {
          ok: true,
          status: 200,
          json: async () => ({
            ...meta,
            "dist-tags": { latest: "99.0.0" },
            time: { "99.0.0": new Date().toISOString() },
            versions: { "99.0.0": meta.versions["9.9.9"] },
            name: "zapo-js"
          })
        };
  await plug.execute({}, ctx("--fresh"), {});
  const r2 = replies.at(-1);
  ok(
    /tersedia 99\.0\.0/.test(r2) && /npm i zapo-js@latest/.test(r2),
    "status update dari npm ikut tampil"
  );
  await plug.execute({}, ctx("zapo-js"), {});
  ok(replies.at(-1).includes("Y A N G  D I P A K A I"), ".versi zapo-js = info lokal");
  await plug.execute({}, ctx("npm"), {});
  ok(/Terbaru \(latest\)/.test(replies.at(-1)), ".versi npm = info lengkap npm");
  globalThis.fetch = real;
}
console.log(`\nHASIL: ${pass} lulus, ${fail} gagal`);
process.exit(fail ? 1 : 0);
