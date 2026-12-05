// Cakupan zapo-js: (1) tiap pembungkus bergaya baileys memanggil koordinator yang tepat, (2) cakupan terhadap
// d.ts zapo-js yang terpasang — fungsi/event baru dari pembaruan zapo-js akan memunculkan kegagalan di sini.
import fs from "fs";
import path from "path";
import { createRequire } from "module";
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
let pass = 0,
  fail = 0;
const ok = (c, n) => (c ? (pass++, console.log("  ✓", n)) : (fail++, console.log("  ✗", n)));
const { installExtras } = await import(`${root}/src/client/wa/extras.js`);
const { ZAPO_PASSTHROUGH, ZAPO_DEBUG_EVENTS } = await import(`${root}/src/client/wa/events.js`);

console.log("== pembungkus ==");
const calls = [];
const rec = p =>
  new Proxy(() => {}, {
    get: (_, k) => rec([...p, k]),
    apply: (_, __, args) => (calls.push([p.join("."), args]), Promise.resolve(p.join(".")))
  });
const c = rec([]);
const defs = {};
await installExtras(
  (n, f) => (defs[n] = f),
  c,
  async m => ["bytes", m]
);
const names = Object.keys(defs);
ok(names.length >= 60, `${names.length} pembungkus terpasang`);
let bad = [];
for (const n of names) {
  calls.length = 0;
  await defs[n]("a", "b", "c");
  if (
    calls.length !== 1 ||
    !/^(group|status|privacy|profile|business|email|bot|broadcastList|newsletter|lowlevel)\./.test(
      calls[0][0]
    )
  )
    bad.push(n);
}
ok(
  bad.length === 0,
  "setiap pembungkus memanggil tepat satu fungsi koordinator" +
    (bad.length ? ": " + bad.join(",") : "")
);
calls.length = 0;
await defs.groupJoinViaLink("https://chat.whatsapp.com/ABC123xyz?mode=ems_copy_t");
ok(
  calls[0][0] === "group.joinGroupViaLink" && calls[0][1][0] === "ABC123xyz",
  "groupJoinViaLink: tautan → kode undangan"
);
calls.length = 0;
await defs.fetchProfiles("628@s.whatsapp.net");
ok(JSON.stringify(calls[0][1][0]) === '["628@s.whatsapp.net"]', "argumen tunggal dibungkus array");
calls.length = 0;
await defs.statusMuteUser("628@s.whatsapp.net");
ok(
  calls[0][0] === "status.setUserMuted" && calls[0][1][1] === true,
  "statusMuteUser: bawaan muted=true"
);
calls.length = 0;
await defs.businessUpdateCover(Buffer.from("x"));
ok(
  calls[0][0] === "business.updateCoverPhoto" && calls[0][1][0][0] === "bytes",
  "businessUpdateCover: media lewat resolver"
);
calls.length = 0;
await defs.newsletterVotePoll({ a: 1 });
ok(calls[0][0] === "newsletter.votePoll", "newsletterVotePoll");

console.log("== cakupan d.ts zapo-js ==");
let zdir;
try {
  zdir = path.dirname(createRequire(`${root}/package.json`).resolve("zapo-js/package.json"));
} catch {}
if (!zdir || !fs.existsSync(`${zdir}/dist/client/WaClient.d.ts`)) {
  console.log("  - zapo-js tidak terpasang: cakupan d.ts dilewati");
} else {
  const D = `${zdir}/dist/client`;
  const read = f => fs.readFileSync(f, "utf8");
  const wa = fs
    .readdirSync(`${root}/src/client/wa`)
    .filter(f => f.endsWith(".js"))
    .map(f => read(`${root}/src/client/wa/${f}`))
    .join("\n");
  // event
  const types = read(`${D}/types.d.ts`);
  const i = types.indexOf("export interface WaClientEventMap");
  const body = types.slice(i, types.indexOf("\n}\n", i));
  const events = [...body.matchAll(/^ {4}readonly ([a-z_0-9]+)\s*:/gm)].map(m => m[1]);
  const handled = new Set([...wa.matchAll(/client\.on\("([a-z_0-9]+)"/g)].map(m => m[1]));
  const known = new Set([...handled, ...ZAPO_PASSTHROUGH, ...ZAPO_DEBUG_EVENTS]);
  const missingEv = events.filter(e => !known.has(e));
  ok(
    events.length >= 40 && missingEv.length === 0,
    `semua ${events.length} event zapo-js diteruskan` +
      (missingEv.length ? ": " + missingEv.join(",") : "")
  );
  // koordinator
  const client = read(`${D}/WaClient.d.ts`);
  const props = [...client.matchAll(/get (\w+)\(\): (Wa\w*Coordinator)/g)].map(m => [m[1], m[2]]);
  const DYN = new Set([
    "addParticipants",
    "removeParticipants",
    "promoteParticipants",
    "demoteParticipants"
  ]);
  const INTERNAL = new Set(["tryDecryptChunk"]);
  const gaps = [];
  let total = 0;
  for (const [prop, cls] of props) {
    const f = `${D}/coordinators/${cls}.d.ts`;
    if (!fs.existsSync(f)) continue;
    const s = read(f);
    const m = new RegExp(`export interface ${cls}\\s*(?:extends[^{]*)?\\{`).exec(s);
    if (!m) continue; // kelas bergantung internal (message/chat/mobile) — bukan permukaan publik berbentuk interface
    const b = s.slice(m.index + m[0].length, s.indexOf("\n}", m.index + m[0].length));
    for (const [, name] of b.matchAll(/^ {4}readonly (\w+)\s*:\s*\(/gm)) {
      total++;
      if (INTERNAL.has(name) || DYN.has(name)) continue;
      if (!new RegExp(`\\b${prop}\\.${name}\\b`).test(wa)) gaps.push(`${prop}.${name}`);
    }
  }
  // newsletter (gabungan 3 interface ops)
  const nlNames = new Set();
  const walk = d => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (p.endsWith(".d.ts")) {
        const s = read(p);
        for (const m of s.matchAll(
          /export interface WaNewsletter(?:Discovery|Admin|Messaging)Ops\s*\{/g
        )) {
          const bb = s.slice(m.index + m[0].length, s.indexOf("\n}", m.index + m[0].length));
          for (const [, n] of bb.matchAll(/^ {4}readonly (\w+)\s*:/gm)) nlNames.add(n);
        }
      }
    }
  };
  walk(D);
  for (const n of nlNames) {
    total++;
    if (!new RegExp(`\\b(?:newsletter|nl)\\.${n}\\b`).test(wa)) gaps.push(`newsletter.${n}`); // `nl` = alias lokal di socket.js
  }
  ok(
    total >= 120 && gaps.length === 0,
    `semua ${total} fungsi koordinator terjangkau facade` +
      (gaps.length ? ": " + gaps.join(", ") : "")
  );
}
console.log(`\nHASIL: ${pass} lulus, ${fail} gagal`);
process.exit(fail ? 1 : 0);
