// Migrasi manual sesi Baileys -> zapo-js (sama dengan auto-migrasi saat boot, tetapi bisa dijalankan sendiri).
//   node scripts/migrate-session.mjs [--src session --id main_session --out session/zapo.sqlite]
// Folder lama tidak dihapus: file Baileys dipindah ke folder cadangan legacy-baileys-<waktu>/.
import fs from "fs";
import path from "path";
import { createZapoStore } from "../core/wa/index.js";
import { autoMigrateMain, autoMigrateJadibots, hasBaileysCreds } from "../core/migrate-baileys.js";

const arg = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i > -1 ? process.argv[i + 1] : d; };
const sessionDir = path.resolve(arg("src", "session"));
const out = path.resolve(arg("out", path.join(sessionDir, "zapo.sqlite")));
if (!hasBaileysCreds(sessionDir) && !fs.existsSync("session_jadibot")) { console.error("✗ Tidak ada creds.json Baileys ditemukan."); process.exit(1); }

const store = await createZapoStore({ file: out });
if (hasBaileysCreds(sessionDir)) {
  const r = await autoMigrateMain({ store, sessionDir, sessionId: arg("id", "main_session"), log: m => console.log("→", m) });
  console.log(r.status === "migrated" ? `  ✓ ${r.account} | prekey ${r.counts.preKeys}, sesi ${r.counts.sessions}, sender-key ${r.counts.senderKeys}` : `  ${r.status}: ${r.reason || r.error}`);
  for (const l of r.losses || []) console.warn("  [loss]", l);
}
if (fs.existsSync("session_jadibot")) {
  const jstore = await createZapoStore({ file: path.resolve("session_jadibot/jadibots.sqlite") });
  const reg = path.resolve("session_jadibot/registry.json");
  const res = await autoMigrateJadibots({ store: jstore, jadibotDir: path.resolve("session_jadibot"), log: m => console.log("→", m),
    setRegistered: (n, on) => { const r = fs.existsSync(reg) ? JSON.parse(fs.readFileSync(reg, "utf-8")) : {}; if (on) r[n] = { registeredAt: r[n]?.registeredAt || Date.now() }; fs.writeFileSync(reg, JSON.stringify(r, null, 2)); } });
  for (const x of res) console.log(`  ${x.status === "migrated" ? "✓" : "✗"} jadibot ${x.number} ${x.error || ""}`);
  await jstore.destroy?.();
}
await store.destroy?.();
console.log("Selesai. Jalankan: npm start");
