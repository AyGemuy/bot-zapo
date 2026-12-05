// Sesi harus bertahan: setelah call selesai, logout internal zapo, dan restart penuh (tanpa pairing ulang).
import { FakeWaServer } from "@zapo-js/fake-server";
import { makeWASocket, createZapoStore } from "../src/client/wa/index.js";
import fs from "fs";
import os from "os";
import path from "path";

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "zapo-persist-"));
const file = path.join(dir, "session", "zapo.sqlite");
const server = await FakeWaServer.start();
globalThis.__zapoClientOverrides = {
  chatSocketUrls: [server.url],
  testHooks: { noiseRootCa: server.noiseRootCa },
  proxy: { mediaUpload: server.mediaProxyAgent, mediaDownload: server.mediaProxyAgent }
};
let pass = 0,
  fail = 0;
const ok = (c, n) => {
  c ? (pass++, console.log("  ✓", n)) : (fail++, console.log("  ✗", n));
};
const sleep = ms => new Promise(r => setTimeout(r, ms));

// --- sesi 1: pairing ---
let store = await createZapoStore({ file });
let sock = await makeWASocket({ store, sessionId: "main_session" });
let QR = null;
sock.client.on("auth_qr", e => {
  QR = e.qr;
});
await sock.connect();
const reg = await server.waitForAuthenticatedPipeline(20000);
await server.runPairing(
  reg,
  { deviceJid: "6281234567890:1@s.whatsapp.net", deviceLid: "55512345678@lid" },
  async () => {
    for (let i = 0; i < 100 && !QR; i++) await sleep(50);
    const [, , id, adv] = QR.split(",");
    return {
      advSecretKey: Buffer.from(adv, "base64"),
      identityPublicKey: Buffer.from(id, "base64")
    };
  }
);
const pipe = await server.waitForNextAuthenticatedPipeline(30000);
await sleep(1500);
const JID = "6285550001111@s.whatsapp.net";
const alice = await server.createFakePeer({ jid: JID, displayName: "Alice" }, pipe);
await alice.sendConversation("hai");
await sleep(1000);
ok(
  Boolean((await store.session("main_session").auth.load())?.meJid),
  "setelah pairing: kredensial tersimpan di SQLite"
);

// --- call lalu selesai ---
const callId = await sock.voip.startCall({ peerJid: JID });
await sleep(500);
await sock.voip.endCall(callId).catch(() => {});
await sleep(1500);
ok(
  Boolean((await store.session("main_session").auth.load())?.meJid),
  "setelah call dimulai & diakhiri: kredensial MASIH ada"
);
ok(sock.client.getState().connected, "setelah call selesai: koneksi tetap tersambung");

// --- logout internal zapo (bukan permanen): store tidak boleh terhapus ---
const closes = [];
sock.ev.on("connection.update", u => {
  if (u.connection === "close") closes.push(u);
});
sock.client.emit("connection", {
  status: "close",
  reason: "syncd_failure",
  code: null,
  isLogout: true,
  isNewLogin: false
});
ok(
  closes[0]?.lastDisconnect?.error?.output?.statusCode === 428,
  "logout internal -> 428 (bot reconnect, tidak hapus sesi)"
);
ok(
  Boolean((await store.session("main_session").auth.load())?.meJid),
  "setelah logout internal: kredensial MASIH ada"
);

// --- restart penuh ---
await sock.client.disconnect();
await store.destroy();
store = await createZapoStore({ file });
ok(fs.statSync(file).size > 0, "file zapo.sqlite berukuran > 0");
const saved = await store.session("main_session").auth.load();
ok(Boolean(saved?.meJid), "restart: kredensial dimuat dari file (tidak perlu pairing ulang)");
globalThis.__zapoOnSocket = undefined;
sock = await makeWASocket({ store, sessionId: "main_session" });
let qrAgain = false;
sock.client.on("auth_qr", () => {
  qrAgain = true;
});
await sock.connect();
await server.waitForNextAuthenticatedPipeline(20000).catch(() => null);
await sleep(1500);
ok(
  !qrAgain && sock.client.getState().connected && sock.user?.jid === "6281234567890@s.whatsapp.net",
  "restart: langsung online sebagai akun yang sama, tanpa QR"
);

console.log(`\nHASIL: ${pass} lulus, ${fail} gagal`);
await sock.client.disconnect();
await store.destroy();
await server.stop();
process.exit(fail ? 1 : 0);
