// Uji end-to-end: menjalankan index.js ASLI terhadap @zapo-js/fake-server (tanpa WhatsApp sungguhan).
// Pakai:  node test/e2e.mjs [".ping" ".menu" ...]
import { FakeWaServer } from "@zapo-js/fake-server";
import { PassThrough } from "stream";
import path from "path";
import fs from "fs";
import os from "os";
import { fileURLToPath } from "url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const work = fs.mkdtempSync(path.join(os.tmpdir(), "zapo-e2e-"));
for (const d of ["core", "plugins", "lib", "data", "assets", "package.json", "index.js"]) {
  if (fs.existsSync(path.join(root, d))) fs.cpSync(path.join(root, d), path.join(work, d), { recursive: true });
}
fs.symlinkSync(path.join(root, "node_modules"), path.join(work, "node_modules"));
process.chdir(work);
console.log("[e2e] workdir:", work);

const server = await FakeWaServer.start();
let QR = null, mainSock = null;
globalThis.__zapoClientOverrides = {
  chatSocketUrls: [server.url],
  testHooks: { noiseRootCa: server.noiseRootCa },
  proxy: { mediaUpload: server.mediaProxyAgent, mediaDownload: server.mediaProxyAgent }
};
globalThis.__zapoOnSocket = sock => {
  if (mainSock) return;
  mainSock = sock;
  console.log("[e2e] socket dibuat");
  sock.client.on("auth_qr", e => { QR = e.qr; console.log("[e2e] auth_qr"); });
  sock.client.on("connection", e => console.log("[e2e] connection", e.status, e.reason || ""));
};

// stdin palsu: jawab "no" (pakai QR, bukan pairing code)
const fakeStdin = new PassThrough();
Object.defineProperty(process, "stdin", { value: fakeStdin, configurable: true });
const answer = setInterval(() => { if (!mainSock?.client?.getState?.().connected) { fakeStdin.write("no\n"); console.log("[e2e] stdin <- no"); } }, 4000);

await import(path.join(work, "index.js"));

const wait = async (fn, ms, what) => { const t = Date.now(); while (Date.now() - t < ms) { const v = await fn(); if (v) return v; await new Promise(r => setTimeout(r, 100)); } throw new Error("timeout: " + what); };
const regPipe = await server.waitForAuthenticatedPipeline(240000);
console.log("[e2e] bot tersambung ke fake server, memulai pairing...");
await server.runPairing(regPipe, { deviceJid: "6281234567890:1@s.whatsapp.net", deviceLid: "55512345678@lid" }, async () => {
  await wait(() => QR, 30000, "QR");
  const [, , identB64, advB64] = QR.split(",");
  return { advSecretKey: Buffer.from(advB64, "base64"), identityPublicKey: Buffer.from(identB64, "base64") };
});
const pipe = await server.waitForNextAuthenticatedPipeline(30000);
await wait(() => mainSock.user?.jid, 15000, "sock.user");
console.log("[e2e] bot online sebagai", mainSock.user.jid);

const alice = await server.createFakePeer({ jid: "6285550001111@s.whatsapp.net", displayName: "Alice" }, pipe);
const cmds = process.argv.slice(2).length ? process.argv.slice(2) : [".ping"];
const describe = m => {
  m = m || {};
  const kind = Object.keys(m).filter(k => k !== "messageContextInfo")[0];
  const inner = m[kind] || {};
  const nested = inner.message ? Object.values(inner.message)[0] : null;
  const text = typeof inner === "string" ? inner : inner.text || inner.caption || inner.body?.text || nested?.body?.text || nested?.caption || nested?.text || inner.name || "";
  return { kind, text: String(text).replace(/\n/g, " ⏎ ").slice(0, 150) };
};
let failed = 0;
for (const c of cmds) {
  await alice.sendConversation(c);
  const got = [];
  const t0 = Date.now();
  while (Date.now() - t0 < 30000) {
    try {
      const out = await alice.expectMessage({ timeoutMs: got.length ? 6000 : 30000 });
      const d = describe(out.message);
      if (process.env.E2E_DUMP) console.log("[e2e:dump]", JSON.stringify(out.message, (k, v) => (v instanceof Uint8Array ? `<${v.length}B>` : v)).slice(0, 1400));
      got.push(d);
      if (d.kind !== "reactionMessage" && d.kind !== "protocolMessage") break;
    } catch { break; }
  }
  const real = got.filter(g => g.kind !== "reactionMessage");
  if (!real.length) { failed++; console.log(`[e2e] "${c}" -> TIDAK ADA BALASAN (diterima: ${got.map(g => g.kind).join(",") || "-"})`); }
  else console.log(`[e2e] "${c}" -> [${real[0].kind}] ${real[0].text}`);
}
console.log(failed ? `[e2e] GAGAL: ${failed}` : "[e2e] SEMUA OK");
await server.stop().catch(() => {});
process.exit(failed ? 1 : 0);
