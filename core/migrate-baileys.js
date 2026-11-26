// Auto-migrasi sesi Baileys (useMultiFileAuthState) -> store zapo-js, tanpa pairing ulang.
// Dipanggil otomatis saat boot bila: (a) belum ada sesi zapo, dan (b) ada creds.json milik Baileys.
import fs from "fs";
import path from "path";
import { migrate, bufferJsonReviver } from "wa-store-migrate";

const KEEP = new Set(["poll-options.json", ".migrated.json", "registry.json", "web-token.txt"]);

export const hasBaileysCreds = dir => fs.existsSync(path.join(dir, "creds.json"));

export function readBaileysMultiFile(dir) {
  const creds = JSON.parse(fs.readFileSync(path.join(dir, "creds.json"), "utf-8"), bufferJsonReviver);
  const keys = {};
  for (const f of fs.readdirSync(dir)) {
    if (f === "creds.json") continue;
    const m = /^([a-z-]+)-(.+)\.json$/i.exec(f);
    if (!m) continue;
    const id = m[2].replace(/__/g, "/").replace(/-/g, ":");
    try { (keys[m[1]] ??= {})[id] = JSON.parse(fs.readFileSync(path.join(dir, f), "utf-8"), bufferJsonReviver); } catch {}
  }
  return { creds, keys };
}

/** Menulis snapshot Baileys ke store zapo untuk satu sessionId. Mengembalikan { meJid, losses, counts }. */
export async function importBaileysSession(store, sessionId, dir) {
  const { data, losses } = migrate({ from: "baileys", to: "zapo", data: readBaileysMultiFile(dir) });
  const s = store.session(sessionId);
  await s.auth.save(data.credentials);
  for (const k of data.preKeys ?? []) await s.preKey.putPreKey(k);
  if (data.identities?.length) await s.identity.setRemoteIdentities(data.identities.map(i => ({ address: i.address, identityKey: i.identityKey })));
  if (data.sessions?.length) await s.session.setSessionsBatch(data.sessions.map(x => ({ address: x.address, session: x.record })));
  for (const sk of data.senderKeys ?? []) await s.senderKey.upsertSenderKey(sk.record);
  if (data.appState?.keys?.length) await s.appState.upsertSyncKeys(data.appState.keys);
  if (data.privacyTokens?.length) await s.privacyToken.upsertBatch(data.privacyTokens);
  const back = await s.auth.load();
  if (!back?.meJid) throw new Error("verifikasi gagal: kredensial tidak terbaca setelah ditulis ke store zapo");
  return { meJid: back.meJid, losses, counts: { preKeys: data.preKeys?.length ?? 0, sessions: data.sessions?.length ?? 0, senderKeys: data.senderKeys?.length ?? 0 } };
}

/** Memindahkan file Baileys ke folder cadangan (bukan dihapus) supaya bisa di-rollback. */
export function archiveLegacyFiles(dir, label = "legacy-baileys") {
  const dest = path.join(dir, `${label}-${Date.now()}`);
  fs.mkdirSync(dest, { recursive: true });
  let moved = 0;
  for (const f of fs.readdirSync(dir)) {
    const full = path.join(dir, f);
    if (!fs.statSync(full).isFile() || !f.endsWith(".json") || KEEP.has(f)) continue;
    fs.renameSync(full, path.join(dest, f)); moved++;
  }
  return { dest, moved };
}

/** Sesi utama. Aman dijalankan tiap boot: tidak melakukan apa pun bila sesi zapo sudah ada. */
export async function autoMigrateMain({ store, sessionDir, sessionId = "main_session", log = () => {} }) {
  try {
    const existing = await store.session(sessionId).auth.load().catch(() => null);
    if (existing?.meJid) return { status: "skipped", reason: "sesi zapo sudah ada" };
    if (!hasBaileysCreds(sessionDir)) return { status: "skipped", reason: "tidak ada sesi Baileys" };
    log(`Sesi Baileys terdeteksi di ${path.basename(sessionDir)}/ — migrasi otomatis ke zapo-js...`);
    const r = await importBaileysSession(store, sessionId, sessionDir);
    const arch = archiveLegacyFiles(sessionDir);
    const info = { status: "migrated", account: r.meJid, at: Date.now(), counts: r.counts, losses: r.losses.map(l => `${l.severity}:${l.domain}x${l.count}`), legacyBackup: path.basename(arch.dest) };
    fs.writeFileSync(path.join(sessionDir, ".migrated.json"), JSON.stringify(info, null, 2));
    return info;
  } catch (e) {
    return { status: "failed", error: e?.message || String(e) };
  }
}

/** Sub-bot: session_jadibot/<nomor>/creds.json -> store jadibot terpisah + registry. */
export async function autoMigrateJadibots({ store, jadibotDir, setRegistered, log = () => {} }) {
  const out = [];
  if (!fs.existsSync(jadibotDir)) return out;
  for (const n of fs.readdirSync(jadibotDir)) {
    const dir = path.join(jadibotDir, n);
    if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory() || !/^\d+$/.test(n) || !hasBaileysCreds(dir)) continue;
    const sessionId = `jadibot_${n}`;
    try {
      const existing = await store.session(sessionId).auth.load().catch(() => null);
      if (!existing?.meJid) {
        log(`Jadibot ${n}: migrasi sesi Baileys -> zapo-js...`);
        await importBaileysSession(store, sessionId, dir);
      }
      archiveLegacyFiles(dir);
      setRegistered?.(n, true);
      out.push({ number: n, status: "migrated" });
    } catch (e) { out.push({ number: n, status: "failed", error: e?.message || String(e) }); }
  }
  return out;
}
