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
for (const d of ["core", "plugins", "lib", "data", "assets", "server", "web", "package.json", "index.js"]) {
  if (fs.existsSync(path.join(root, d))) fs.cpSync(path.join(root, d), path.join(work, d), { recursive: true });
}
fs.symlinkSync(path.join(root, "node_modules"), path.join(work, "node_modules"));
// plugin fixture khusus test (tidak disimpan di repo)
fs.writeFileSync(path.join(work, "plugins/general/_qtest.js"), 'export default {\n  name: "qtest", category: "General", description: "uji",\n  execute: async (sock, ctx) => { await ctx.reply("jawaban quote asli"); }\n};\n');
fs.writeFileSync(path.join(work, "plugins/general/_ptest.js"), 'export default {\n  name: "ptest", category: "General", description: "uji poll",\n  execute: async (sock, ctx) => {\n    const sent = await sock.sendMessage(ctx.id, { poll: { name: "Pilih?", values: ["Jalankan", "Batal"], selectableCount: 1 } });\n    global.pollMappings = global.pollMappings || {};\n    global.pollMappings[sent.key.id] = { chatId: ctx.id, options: [{ name: "Jalankan", cmd: ".qtest" }, { name: "Batal", cmd: ".ping" }] };\n  }\n};\n');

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
  if (process.env.E2E_TRACE_IN) { sock.client.on("message", e => console.log("[e2e] bot menerima:", e.key.id, JSON.stringify(e.message).slice(0, 80))); sock.ev.on("messages.upsert", d => { const m = d.messages[0]; if (m.pollUpdates) console.log("[e2e] UPSERT pollUpdates:", JSON.stringify(m.pollUpdates, (k, v) => (v instanceof Uint8Array ? "<bin>" : v)).slice(0, 250), "type=", d.type); }); sock.client.on("message_addon", e => console.log("[e2e] ADDON:", JSON.stringify(e.decrypted, (k, v) => (v instanceof Uint8Array ? "<bin>" : v)).slice(0, 300))); }
  if (process.env.E2E_TRACE) { const orig = sock.sendMessage; sock.sendMessage = async (j, c, o) => { console.log("[trace] sendMessage content=", Object.keys(c || {}).join(","), "| quoted=", o?.quoted ? JSON.stringify({ id: o.quoted.key?.id, msg: Object.keys(o.quoted.message || {}) }) : "none"); return orig(j, c, o); }; }
  sock.client.on("auth_qr", e => { QR = e.qr; console.log("[e2e] auth_qr"); });
  sock.client.on("connection", e => console.log("[e2e] connection", e.status, e.reason || ""));
};

// stdin palsu: jawab "no" (pakai QR, bukan pairing code)
const fakeStdin = new PassThrough();
Object.defineProperty(process, "stdin", { value: fakeStdin, configurable: true });
const answer = setInterval(() => { if (!mainSock?.client?.getState?.().connected) { fakeStdin.write("no\n"); console.log("[e2e] stdin <- no"); } }, 4000);

process.env.PORT = process.env.PORT || String(31000 + Math.floor(Math.random() * 20000));
process.env.WEB_TOKEN = "e2e-token-1234567890";
const web = async (p, o = {}) => { const r = await fetch(`http://127.0.0.1:${process.env.PORT}${p}`, { method: o.method || "GET", headers: { Authorization: `Bearer ${process.env.WEB_TOKEN}`, "X-Requested-With": "webui", "Content-Type": "application/json" }, body: o.body ? JSON.stringify(o.body) : undefined }); return { status: r.status, json: await r.json().catch(() => null) }; };
if (process.env.E2E_LEGACY) {
  // sesi Baileys lama (kasus screenshot): hanya creds.json
  fs.mkdirSync(path.join(work, "session"), { recursive: true });
  fs.copyFileSync(process.env.E2E_LEGACY, path.join(work, "session/creds.json"));
}
await import(path.join(work, "index.js"));
// ID peer palsu berformat "3EB0…" dianggap bot Baileys oleh heuristik bot lama; matikan penambahan ke pool hanya di test
if (global.botJidPool) global.botJidPool.add = () => global.botJidPool;

const wait = async (fn, ms, what) => { const t = Date.now(); while (Date.now() - t < ms) { const v = await fn(); if (v) return v; await new Promise(r => setTimeout(r, 100)); } throw new Error("timeout: " + what); };
if (process.env.E2E_LEGACY) {
  console.log("[e2e] mode LEGACY: menunggu migrasi otomatis & hasil login...");
  const t0 = Date.now();
  while (Date.now() - t0 < 150000 && !mainSock?.user?.jid && !QR) await new Promise(r => setTimeout(r, 500));
  const ss = (await web("/api/session")).json;
  console.log("[e2e] LEGACY hasil:", mainSock?.user?.jid ? "ONLINE tanpa QR (migrasi sukses)" : QR ? "QR muncul (sesi lama ditolak → re-pair otomatis)" : "TIMEOUT");
  console.log("[e2e] LEGACY migration:", JSON.stringify(ss?.migration && { status: ss.migration.status, backup: ss.migration.legacyBackup }), "| backups:", (ss?.backups || []).map(b => b.name).join(", "));
  const dirs = fs.readdirSync(work).filter(f => f.startsWith("session")); console.log("[e2e] LEGACY dirs:", dirs.join(", "));
  await server.stop().catch(() => {}); process.exit(0);
}
const regPipe = await server.waitForAuthenticatedPipeline(240000);
console.log("[e2e] bot tersambung ke fake server, memulai pairing...");
await server.runPairing(regPipe, { deviceJid: "6281234567890:1@s.whatsapp.net", deviceLid: "55512345678@lid" }, async () => {
  await wait(() => QR, 30000, "QR");
  const wq = await web("/api/session/qr"); console.log("[e2e] WEB /api/session/qr ->", wq.status, /^data:image\/png/.test(wq.json?.dataUrl || "") ? "PNG data URL" : JSON.stringify(wq.json));
  const [, , identB64, advB64] = QR.split(",");
  return { advSecretKey: Buffer.from(advB64, "base64"), identityPublicKey: Buffer.from(identB64, "base64") };
});
const pipe = await server.waitForNextAuthenticatedPipeline(30000);
await wait(() => mainSock.user?.jid, 15000, "sock.user");
console.log("[e2e] bot online sebagai", mainSock.user.jid);
{
  const st = (await web("/api/status")).json, cm = (await web("/api/commands")).json, lg = (await web("/api/logs?limit=2000")).json;
  console.log(`[e2e] WEB status: koneksi=${st.connection.status} akun=${st.user?.id} perintah=${st.counts.commands} (commands API=${cm.total}) voip=${st.zapo.voip} port=${st.web.port}`);
  console.log("[e2e] WEB log memuat 'CONNECTED':", lg.logs.some(l => /CONNECTED/.test(l.text)), "| memuat baris plugin LOADED:", lg.logs.some(l => /LOADED/.test(l.text)));
  console.log("[e2e] WEB /health:", (await fetch(`http://127.0.0.1:${process.env.PORT}/health`).then(r => r.json())).connected);
}

const alice = await server.createFakePeer({ jid: (process.env.E2E_PEER || "6285550001111") + "@s.whatsapp.net", displayName: "Alice" }, pipe);
const cmds = process.argv.slice(2).length ? process.argv.slice(2) : [".ping"];
const describe = m => {
  m = m || {};
  const kind = Object.keys(m).filter(k => k !== "messageContextInfo")[0];
  const inner = m[kind] || {};
  const nested = inner.message ? Object.values(inner.message)[0] : null;
  const text = typeof inner === "string" ? inner : inner.text || inner.caption || inner.body?.text || nested?.body?.text || nested?.caption || nested?.text || inner.name || "";
  const findCtx = o => { if (!o || typeof o !== "object") return null; if (o.contextInfo?.stanzaId || o.contextInfo?.quotedMessage) return o.contextInfo; for (const v of Object.values(o)) { const r = findCtx(v); if (r) return r; } return null; };
  const qc = findCtx(m);
  const qtxt = qc?.quotedMessage ? (qc.quotedMessage.conversation || qc.quotedMessage.extendedTextMessage?.text || Object.keys(qc.quotedMessage)[0]) : null;
  return { kind, text: String(text).replace(/\n/g, " ⏎ ").slice(0, 110), quote: qc ? `QUOTE→"${String(qtxt).slice(0, 30)}"` : "TANPA-QUOTE" };
};
let failed = 0;
for (const c of cmds) {
  if (process.env.E2E_GAP) await new Promise(r => setTimeout(r, Number(process.env.E2E_GAP)));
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
  else console.log(`[e2e] "${c}" -> [${real[0].kind}] ${real[0].quote} | ${real[0].text}`);
}

if (process.env.E2E_LISTEN) {
  const end = Date.now() + Number(process.env.E2E_LISTEN) * 1000;
  while (Date.now() < end) {
    const o = await alice.expectMessage({ timeoutMs: Math.max(1000, end - Date.now()) }).catch(() => null);
    if (!o) break;
    const m = o.message, ed = m.protocolMessage?.editedMessage;
    console.log("[e2e] (listen)", Object.keys(m).filter(k => k !== "messageContextInfo")[0], ed ? "EDIT→ " + (ed.conversation || ed.extendedTextMessage?.text) : describe(m).text);
  }
}
if (process.env.E2E_RELOGIN) {
  console.log("[e2e] RELOGIN: memanggil POST /api/session/logout (confirm)...");
  const r = await web("/api/session/logout", { method: "POST", body: { confirm: true } });
  console.log("[e2e] RELOGIN api ->", r.status, r.json?.message);
  const { app: appState } = await import(path.join(work, "core/state.js"));
  const rp = await server.waitForAuthenticatedPipeline(150000);
  await server.runPairing(rp, { deviceJid: "6281234567890:1@s.whatsapp.net", deviceLid: "55512345678@lid" }, async () => {
    await wait(() => appState.runtime.pairing.qr, 40000, "QR baru");
    const [, , identB64, advB64] = appState.runtime.pairing.qr.split(",");
    return { advSecretKey: Buffer.from(advB64, "base64"), identityPublicKey: Buffer.from(identB64, "base64") };
  });
  const qrWeb = await web("/api/session/qr").catch(() => null);
  console.log("[e2e] RELOGIN QR baru via web:", qrWeb?.status);
  await server.waitForNextAuthenticatedPipeline(40000);
  let st2 = null;
  for (let i = 0; i < 30; i++) { await new Promise(x => setTimeout(x, 1000)); st2 = (await web("/api/status")).json; if (st2?.connection?.status === "open" && st2?.user) break; }
  const ss = (await web("/api/session")).json;
  console.log("[e2e] RELOGIN hasil: koneksi=" + st2?.connection?.status, "akun=" + (st2?.user?.id ? "ada" : "-"), "| cadangan:", (ss?.backups || []).map(b => b.name).join(",") || "-");
}
if (process.env.E2E_JADI) {
  const num = "6285550007777";
  const st = await web("/api/jadibot/start", { method: "POST", body: { number: num, mode: "qr" } });
  console.log("[e2e] JADIBOT start ->", st.status, JSON.stringify({ number: st.json?.number, status: st.json?.status, mode: st.json?.pending?.mode }));
  await new Promise(r => setTimeout(r, 3000));
  const list = (await web("/api/jadibot")).json;
  console.log("[e2e] JADIBOT list:", JSON.stringify((list?.bots || []).map(b => ({ n: b.number, s: b.status, pend: Boolean(b.pending) }))));
  const stop = await web(`/api/jadibot/${num}/stop`, { method: "POST", body: {} }); console.log("[e2e] JADIBOT stop ->", stop.status, JSON.stringify(stop.json));
  const del = await web(`/api/jadibot/${num}`, { method: "DELETE" }); console.log("[e2e] JADIBOT delete ->", del.status, JSON.stringify(del.json));
  const list2 = (await web("/api/jadibot")).json; console.log("[e2e] JADIBOT list setelah hapus:", (list2?.bots || []).length);
}
// ---- skenario edit & poll (hanya jika diminta) ----
if (process.env.E2E_EXTRA) {
  const crypto = await import("crypto");
  const { proto } = await import(path.join(work, "core/wa/index.js"));
  const botPn = mainSock.user.jid;
  const nextReply = async (ms = 20000) => { const t = Date.now(); while (Date.now() - t < ms) { try { const o = await alice.expectMessage({ timeoutMs: ms }); const d = describe(o.message); if (d.kind !== "reactionMessage" && d.kind !== "protocolMessage") return { d, o }; } catch { break; } } return null; };
  // 1) edit: kirim teks biasa lalu edit menjadi perintah
  const inbound = new Promise(r => mainSock.ev.once("messages.upsert", d => r(d.messages[0])));
  await alice.sendConversation("halo biasa");
  const orig = await inbound;
  await new Promise(r => setTimeout(r, 1500));
  const w1 = nextReply(25000);
  await alice.sendMessage({ protocolMessage: { type: proto.Message.ProtocolMessage.Type.MESSAGE_EDIT, key: { remoteJid: botPn, fromMe: true, id: orig.key.id }, editedMessage: { conversation: ".qtest" }, timestampMs: Date.now() } });
  const r1 = await w1;
  if (r1) console.log(`[e2e] EDIT ".qtest" -> [${r1.d.kind}] ${r1.d.quote} | ${r1.d.text}`); else { failed++; console.log("[e2e] EDIT -> TIDAK ADA BALASAN"); }
  // 2) poll (peer berbeda agar tidak kena cooldown anti-spam)
  const carol = await server.createFakePeer({ jid: "6285550003333@s.whatsapp.net", displayName: "Carol" }, pipe);
  await carol.sendConversation(".ptest");
  let poll = null;
  for (let i = 0; i < 6 && !poll; i++) { const o = await carol.expectMessage({ timeoutMs: 20000 }).catch(() => null); if (!o) break; console.log("[e2e] (ptest) diterima:", Object.keys(o.message).join(",")); if (Object.keys(o.message).some(k => k.startsWith("pollCreation"))) poll = o; }
  if (!poll) { failed++; console.log("[e2e] POLL -> poll tidak diterima"); }
  else {
    const secret = Buffer.from(poll.message.messageContextInfo.messageSecret);
    const pollId = poll.stanza.attrs.id;
    console.log("[e2e] poll diterima, id =", pollId);
    const hmac = (k, d) => crypto.createHmac("sha256", k).update(d).digest();
    const voter = "6285550003333@s.whatsapp.net";
    const sign = Buffer.concat([Buffer.from(pollId), Buffer.from(botPn), Buffer.from(voter), Buffer.from("Poll Vote"), Buffer.from([1])]);
    const key = hmac(hmac(Buffer.alloc(32), secret), sign);
    const iv = crypto.randomBytes(12);
    const c = crypto.createCipheriv("aes-256-gcm", key, iv); c.setAAD(Buffer.from(`${pollId}\u0000${voter}`));
    const payload = Buffer.from(proto.Message.PollVoteMessage.encode({ selectedOptions: [crypto.createHash("sha256").update("Jalankan").digest()] }).finish());
    const enc = Buffer.concat([c.update(payload), c.final(), c.getAuthTag()]);
    const w2 = (async () => { const t = Date.now(); while (Date.now() - t < 25000) { const o = await carol.expectMessage({ timeoutMs: 25000 }).catch(() => null); if (!o) break; const d = describe(o.message); if (d.kind !== "reactionMessage" && d.kind !== "protocolMessage") return { d, o }; } return null; })();
    await carol.sendMessage({ pollUpdateMessage: { pollCreationMessageKey: { remoteJid: botPn, fromMe: false, id: pollId }, vote: { encPayload: enc, encIv: iv }, senderTimestampMs: Date.now() } });
    const r2 = await w2;
    if (r2) console.log(`[e2e] POLL vote "Jalankan" -> [${r2.d.kind}] ${r2.d.quote} | ${r2.d.text}`); else { failed++; console.log("[e2e] POLL vote -> TIDAK ADA RESPON"); }
  }
}
console.log(failed ? `[e2e] GAGAL: ${failed}` : "[e2e] SEMUA OK");
await server.stop().catch(() => {});
process.exit(failed ? 1 : 0);
