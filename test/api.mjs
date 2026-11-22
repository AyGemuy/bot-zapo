// Uji fasad Baileys->zapo (core/wa) terhadap fake-server: semua bentuk sendMessage + event masuk.
import { FakeWaServer } from "@zapo-js/fake-server";
import { createStore } from "zapo-js";
import { makeWASocket, proto } from "../core/wa/index.js";
import fs from "fs";
import zlib from "zlib";

const server = await FakeWaServer.start();
const store = createStore({ providers: { auth: "memory", signal: "memory", senderKey: "memory", appState: "memory" } });
globalThis.__zapoClientOverrides = {
  chatSocketUrls: [server.url], testHooks: { noiseRootCa: server.noiseRootCa },
  proxy: { mediaUpload: server.mediaProxyAgent, mediaDownload: server.mediaProxyAgent }
};
let QR = null;
const sock = await makeWASocket({ store, sessionId: "api-test" });
sock.client.on("auth_qr", e => { QR = e.qr; });
const events = [];
for (const n of ["messages.upsert", "messages.update", "messages.reaction", "presence.update", "contacts.update"]) sock.ev.on(n, d => events.push([n, d]));
await sock.connect();
const reg = await server.waitForAuthenticatedPipeline(20000);
await server.runPairing(reg, { deviceJid: "6281234567890:1@s.whatsapp.net", deviceLid: "55512345678@lid" }, async () => {
  for (let i = 0; i < 100 && !QR; i++) await new Promise(r => setTimeout(r, 50));
  const [, , id, adv] = QR.split(",");
  return { advSecretKey: Buffer.from(adv, "base64"), identityPublicKey: Buffer.from(id, "base64") };
});
const pipe = await server.waitForNextAuthenticatedPipeline(30000);
for (let i = 0; i < 100 && !sock.user; i++) await new Promise(r => setTimeout(r, 100));
const JID = "6285550001111@s.whatsapp.net";
const alice = await server.createFakePeer({ jid: JID, displayName: "Alice" }, pipe);

await alice.sendConversation("sapaan awal");
await new Promise(r => setTimeout(r, 1500));
events.length = 0;
let pass = 0, fail = 0;
const kindOf = m => Object.keys(m || {}).filter(k => k !== "messageContextInfo")[0];
async function check(name, fn, expectKind, verify) {
  try {
    const waiter = alice.expectMessage({ timeoutMs: 15000 });
    waiter.catch(() => {});
    const sent = await fn();
    if (!sent?.key?.id) throw new Error("sendMessage tidak mengembalikan key.id");
    const out = await waiter;
    const kind = kindOf(out.message);
    if (kind !== expectKind) throw new Error(`jenis pesan ${kind}, diharapkan ${expectKind}`);
    if (verify) verify(out.message, sent);
    pass++; console.log("  ✓", name);
  } catch (e) { fail++; console.log("  ✗", name, "→", e.message); }
}

const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");
fs.writeFileSync("/tmp/zapo-doc.txt", "halo dokumen");
let firstSent;

console.log("== sendMessage ==");
await check("text (string)", async () => (firstSent = await sock.sendMessage(JID, "halo")), "extendedTextMessage", m => { if (m.extendedTextMessage.text !== "halo") throw new Error("teks salah"); });
await check("text + contextInfo (externalAdReply/forwarded newsletter)", () => sock.sendMessage(JID, { text: "ad", contextInfo: { isForwarded: true, forwardingScore: 9, externalAdReply: { title: "T", body: "B", mediaType: 1 } } }), "extendedTextMessage",
  m => { const c = m.extendedTextMessage.contextInfo; if (c?.externalAdReply?.title !== "T") throw new Error("externalAdReply hilang"); });
await check("quoted reply", () => sock.sendMessage(JID, { text: "balas" }, { quoted: { key: { remoteJid: JID, id: "ABC123", fromMe: false }, message: { conversation: "asal" } } }), "extendedTextMessage",
  m => { if (m.extendedTextMessage.contextInfo?.stanzaId !== "ABC123") throw new Error("kutipan hilang"); });
await check("image Buffer + caption", () => sock.sendMessage(JID, { image: png, caption: "gambar" }), "imageMessage", m => { if (m.imageMessage.caption !== "gambar") throw new Error("caption"); });
await check("document path", () => sock.sendMessage(JID, { document: { url: "/tmp/zapo-doc.txt" }, mimetype: "text/plain", fileName: "a.txt" }), "documentMessage", m => { if (m.documentMessage.fileName !== "a.txt") throw new Error("fileName"); });
await check("sticker (webp Buffer)", () => sock.sendMessage(JID, { sticker: Buffer.from("UklGRhoAAABXRUJQVlA4TA0AAAAvAAAAEAcQERGIiP4HAA==", "base64") }), "stickerMessage");
await check("audio ptt", () => sock.sendMessage(JID, { audio: Buffer.from("OggS" + "\0".repeat(60)), mimetype: "audio/ogg; codecs=opus", ptt: true }), "audioMessage", m => { if (!m.audioMessage.ptt) throw new Error("ptt false"); });
await check("react", () => sock.sendMessage(JID, { react: { text: "🔥", key: firstSent.key } }), "reactionMessage", m => { if (m.reactionMessage.text !== "🔥") throw new Error("emoji"); });
await check("poll", () => sock.sendMessage(JID, { poll: { name: "Q?", values: ["a", "b"], selectableCount: 1 } }), "pollCreationMessageV3", m => { if (m.pollCreationMessageV3.options?.length !== 2) throw new Error("opsi poll"); });
await check("contacts", () => sock.sendMessage(JID, { contacts: { displayName: "Bob", contacts: [{ displayName: "Bob", vcard: "BEGIN:VCARD\nVERSION:3.0\nFN:Bob\nTEL;waid=628111:+628111\nEND:VCARD" }] } }), "contactMessage");
await check("location", () => sock.sendMessage(JID, { location: { degreesLatitude: -5.14, degreesLongitude: 119.41, name: "Makassar" } }), "locationMessage");
await check("edit", async () => sock.sendMessage(JID, { text: "diedit", edit: firstSent.key }), "protocolMessage", m => { if (!m.protocolMessage?.editedMessage) throw new Error("editedMessage hilang"); });
await check("delete (revoke)", () => sock.sendMessage(JID, { delete: firstSent.key }), "protocolMessage", m => { if (m.protocolMessage?.type !== 0 && m.protocolMessage?.type !== "REVOKE") throw new Error("bukan revoke: " + m.protocolMessage?.type); });
await check("raw proto (viewOnce interactive via relayMessage)", async () => {
  const id = await sock.relayMessage(JID, { viewOnceMessage: { message: { interactiveMessage: { body: { text: "isi" }, nativeFlowMessage: { buttons: [{ name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "Ya", id: ".y" }) }] } } } } }, {});
  return { key: { id } };
}, "viewOnceMessage");
await check("forward", () => sock.sendMessage(JID, { forward: { key: { remoteJid: JID, id: "X1", fromMe: false }, message: { conversation: "terusan" } } }), "extendedTextMessage", m => { if (!m.extendedTextMessage.contextInfo?.isForwarded) throw new Error("isForwarded"); });
await check("viewOnce image", () => sock.sendMessage(JID, { image: png, viewOnce: true }), "imageMessage", m => { if (m.imageMessage.viewOnce !== true) throw new Error("flag viewOnce hilang"); });

console.log("== event masuk ==");
events.length = 0;
await alice.sendConversation("halo dari alice");
await new Promise(r => setTimeout(r, 1500));
const up = events.find(([n]) => n === "messages.upsert");
const m0 = up?.[1]?.messages?.[0];
const ok = (cond, name) => { cond ? (pass++, console.log("  ✓", name)) : (fail++, console.log("  ✗", name)); };
ok(m0?.key?.remoteJid === JID && m0.message?.conversation === "halo dari alice" && up[1].type === "notify", "messages.upsert berbentuk Baileys");
ok(sock.contacts[JID]?.notify === "Alice", "sock.contacts terisi dari pushName");
ok(sock.user?.jid === "6281234567890@s.whatsapp.net", "sock.user.jid");
ok(typeof sock.ws.readyState === "number" && sock.ws.readyState === 1, "sock.ws.readyState === 1");
ok(proto.Message.fromObject({ conversation: "x" }).conversation === "x", "proto.Message.fromObject");

console.log("== grup ==");
const bob = await server.createFakePeer({ jid: "6285550002222@s.whatsapp.net", displayName: "Bob" }, pipe);
await bob.sendConversation("sapa bot");
await new Promise(r => setTimeout(r, 1000));
const G = "120363000000000001@g.us";
server.createFakeGroup({ groupJid: G, subject: "Grup Uji", description: "deskripsi", participants: [alice, bob], creator: JID });
try {
  const meta = await sock.groupMetadata(G);
  ok(meta.id === G && meta.subject === "Grup Uji", "groupMetadata id/subject (bentuk Baileys)");
  ok(Array.isArray(meta.participants) && meta.participants.length >= 2 && meta.participants.every(p => typeof p.id === "string" && "admin" in p), "groupMetadata.participants {id, admin}");
} catch (e) { fail++; console.log("  ✗ groupMetadata:", e.message); }
try {
  const sent = await sock.sendMessage(G, { text: "halo @6285550001111", mentions: [JID] });
  ok(Boolean(sent?.key?.id) && sent.key.remoteJid === G, "sendMessage ke grup + mention diterima server (ack)");
} catch (e) { fail++; console.log("  ✗ sendMessage ke grup:", e.message); }
console.log("  - penerimaan di anggota grup: tidak diuji (FakePeer tidak menerima fan-out sender-key; zapo murni pun sama)");
console.log("  - groupFetchAllParticipating: tidak diuji (fake-server tidak mengimplementasikan query 'participating')");
events.length = 0;
await alice.sendGroupConversation(G, "halo grup");
await new Promise(r => setTimeout(r, 1500));
const gm = events.find(([n, d]) => n === "messages.upsert" && d.messages[0]?.key?.remoteJid === G)?.[1]?.messages?.[0];
ok(gm?.key?.participant && gm.message?.conversation === "halo grup", "pesan grup masuk: key.participant terisi");
try {
  const r = await sock.groupParticipantsUpdate(G, [JID], "promote");
  ok(Array.isArray(r) && r[0]?.jid, "groupParticipantsUpdate -> [{status,jid}]");
} catch (e) { fail++; console.log("  ✗ groupParticipantsUpdate:", e.message); }
try { await sock.groupUpdateSubject(G, "Nama Baru"); ok(true, "groupUpdateSubject"); } catch (e) { fail++; console.log("  ✗ groupUpdateSubject:", e.message); }

console.log(`\nHASIL: ${pass} lulus, ${fail} gagal`);
await sock.client.disconnect(); await server.stop();
process.exit(fail ? 1 : 0);
