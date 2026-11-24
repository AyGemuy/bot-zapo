// Memindahkan sesi Baileys (useMultiFileAuthState) ke store zapo-js TANPA pairing ulang.
//   node scripts/migrate-session.mjs                # session/ -> main_session, session_jadibot/<nomor>/ -> jadibot_<nomor>
//   node scripts/migrate-session.mjs --src session --id main_session --out session/zapo.sqlite
// Jalankan SAAT BOT BERHENTI. Folder lama tidak dihapus (simpan sebagai cadangan).
import fs from "fs";
import path from "path";
import { migrate, bufferJsonReviver } from "wa-store-migrate";
import { createStore } from "zapo-js";
import { createSqliteStore } from "@zapo-js/store-sqlite";

const arg = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i > -1 ? process.argv[i + 1] : d; };
const OUT = path.resolve(arg("out", "session/zapo.sqlite"));

function readBaileysMultiFile(dir) {
  const creds = JSON.parse(fs.readFileSync(path.join(dir, "creds.json"), "utf-8"), bufferJsonReviver);
  const keys = {};
  for (const f of fs.readdirSync(dir)) {
    if (f === "creds.json") continue;
    const m = /^([a-z-]+)-(.+)\.json$/i.exec(f);
    if (!m) continue;
    const id = m[2].replace(/__/g, "/").replace(/-/g, ":");
    (keys[m[1]] ??= {})[id] = JSON.parse(fs.readFileSync(path.join(dir, f), "utf-8"), bufferJsonReviver);
  }
  return { creds, keys };
}

async function importOne(store, dir, sessionId) {
  const { data, losses } = migrate({ from: "baileys", to: "zapo", data: readBaileysMultiFile(dir) });
  for (const l of losses) console.warn(`  [${l.severity}] ${l.domain} x${l.count}: ${l.reason}`);
  const s = store.session(sessionId);
  await s.auth.save(data.credentials);
  for (const k of data.preKeys ?? []) await s.preKey.putPreKey(k);
  if (data.identities?.length) await s.identity.setRemoteIdentities(data.identities.map(i => ({ address: i.address, identityKey: i.identityKey })));
  if (data.sessions?.length) await s.session.setSessionsBatch(data.sessions.map(x => ({ address: x.address, session: x.record })));
  for (const sk of data.senderKeys ?? []) await s.senderKey.upsertSenderKey(sk.record);
  if (data.appState?.keys?.length) await s.appState.upsertSyncKeys(data.appState.keys);
  if (data.privacyTokens?.length) await s.privacyToken.upsertBatch(data.privacyTokens);
  const back = await s.auth.load();
  console.log(`  ✓ ${sessionId}: akun ${back?.meJid ?? "?"} | prekey ${data.preKeys?.length ?? 0}, sesi ${data.sessions?.length ?? 0}, sender-key ${data.senderKeys?.length ?? 0}`);
  return back?.meJid;
}

const mkStore = file => createStore({
  backends: { sqlite: createSqliteStore({ path: file, driver: "auto" }) },
  providers: { ...Object.fromEntries(DOMAINS.map(d => [d, "sqlite"])), messages: "none", threads: "none", contacts: "none" }
});
const DOMAINS = ["auth", "signal", "preKey", "session", "identity", "senderKey", "appState", "privacyToken"];
fs.mkdirSync(path.dirname(OUT), { recursive: true });
if (fs.existsSync(OUT)) { console.error(`✗ ${OUT} sudah ada. Hapus/pindahkan dulu agar tidak menimpa sesi zapo yang aktif.`); process.exit(1); }
const JADI_OUT = path.resolve("session_jadibot/jadibots.sqlite");
let store = null, jadiStore = null;

const jobs = [];
const src = arg("src");
if (src) jobs.push({ dir: path.resolve(src), id: arg("id", "main_session") });
else {
  if (fs.existsSync("session/creds.json")) jobs.push({ dir: path.resolve("session"), id: "main_session" });
  if (fs.existsSync("session_jadibot")) {
    for (const n of fs.readdirSync("session_jadibot")) {
      const d = path.join("session_jadibot", n);
      if (fs.existsSync(path.join(d, "creds.json"))) jobs.push({ dir: path.resolve(d), id: `jadibot_${n}`, jadibot: n });
    }
  }
}
if (!jobs.length) { console.error("✗ Tidak ada creds.json Baileys ditemukan."); process.exit(1); }

const registry = {};
for (const j of jobs) {
  console.log(`→ ${j.dir}`);
  try {
    if (j.jadibot) {
      fs.mkdirSync(path.dirname(JADI_OUT), { recursive: true });
      jadiStore ??= mkStore(JADI_OUT); // jadibot: file SQLite terpisah dari sesi utama
      if (await importOne(jadiStore, j.dir, j.id)) registry[j.jadibot] = { registeredAt: Date.now() };
    } else { store ??= mkStore(OUT); await importOne(store, j.dir, j.id); }
  }
  catch (e) { console.error(`  ✗ gagal: ${e.message}`); }
}
if (Object.keys(registry).length) {
  fs.mkdirSync("session_jadibot", { recursive: true });
  fs.writeFileSync("session_jadibot/registry.json", JSON.stringify(registry, null, 2));
  console.log(`✓ registry jadibot: ${Object.keys(registry).join(", ")}`);
}
await store?.destroy?.(); await jadiStore?.destroy?.();
console.log(`\nSelesai → ${OUT}\nSimpan folder lama (session/, session_jadibot/) sebagai cadangan, lalu jalankan: npm start`);
