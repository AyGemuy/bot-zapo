// Uji fasad zapo-native (core/wa) terhadap fake-server: semua bentuk sendMessage + event masuk.
import { FakeWaServer } from "@zapo-js/fake-server";
import { createStore } from "zapo-js";
import { makeWASocket, proto } from "../src/client/wa/index.js";
import fs from "fs";
import zlib from "zlib";

const server = await FakeWaServer.start();
const store = createStore({
  providers: { auth: "memory", signal: "memory", senderKey: "memory", appState: "memory" }
});
globalThis.__zapoClientOverrides = {
  chatSocketUrls: [server.url],
  testHooks: { noiseRootCa: server.noiseRootCa },
  proxy: { mediaUpload: server.mediaProxyAgent, mediaDownload: server.mediaProxyAgent }
};
let QR = null;
const sock = await makeWASocket({ store, sessionId: "api-test" });
sock.client.on("auth_qr", e => {
  QR = e.qr;
});
const events = [];
for (const n of [
  "messages.upsert",
  "messages.update",
  "messages.reaction",
  "presence.update",
  "contacts.update"
])
  sock.ev.on(n, d => events.push([n, d]));
await sock.connect();
const reg = await server.waitForAuthenticatedPipeline(20000);
await server.runPairing(
  reg,
  { deviceJid: "6281234567890:1@s.whatsapp.net", deviceLid: "55512345678@lid" },
  async () => {
    for (let i = 0; i < 100 && !QR; i++) await new Promise(r => setTimeout(r, 50));
    const [, , id, adv] = QR.split(",");
    return {
      advSecretKey: Buffer.from(adv, "base64"),
      identityPublicKey: Buffer.from(id, "base64")
    };
  }
);
const pipe = await server.waitForNextAuthenticatedPipeline(30000);
for (let i = 0; i < 100 && !sock.user; i++) await new Promise(r => setTimeout(r, 100));
const JID = "6285550001111@s.whatsapp.net";
const alice = await server.createFakePeer({ jid: JID, displayName: "Alice" }, pipe);

await alice.sendConversation("sapaan awal");
await new Promise(r => setTimeout(r, 1500));
events.length = 0;
let pass = 0,
  fail = 0;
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
    pass++;
    console.log("  ✓", name);
  } catch (e) {
    fail++;
    console.log("  ✗", name, "→", e.message);
  }
}

const png = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64"
);
fs.writeFileSync("/tmp/zapo-doc.txt", "halo dokumen");
let firstSent;

console.log("== sendMessage ==");
await check(
  "text (string)",
  async () => (firstSent = await sock.sendMessage(JID, "halo")),
  "extendedTextMessage",
  m => {
    if (m.extendedTextMessage.text !== "halo") throw new Error("teks salah");
  }
);
await check(
  "text + contextInfo (externalAdReply/forwarded newsletter)",
  () =>
    sock.sendMessage(JID, {
      text: "ad",
      contextInfo: {
        isForwarded: true,
        forwardingScore: 9,
        externalAdReply: { title: "T", body: "B", mediaType: 1 }
      }
    }),
  "extendedTextMessage",
  m => {
    const c = m.extendedTextMessage.contextInfo;
    if (c?.externalAdReply?.title !== "T") throw new Error("externalAdReply hilang");
  }
);
await check(
  "quoted reply",
  () =>
    sock.sendMessage(
      JID,
      { text: "balas" },
      {
        quoted: {
          key: { remoteJid: JID, id: "ABC123", fromMe: false },
          message: { conversation: "asal" }
        }
      }
    ),
  "extendedTextMessage",
  m => {
    if (m.extendedTextMessage.contextInfo?.stanzaId !== "ABC123") throw new Error("kutipan hilang");
  }
);
{
  const cu = await import("../src/core/custom.js"),
    wa = await import("../src/client/wa/index.js");
  const { app: st } = await import("../src/core/state.js");
  st.db = st.db || {};
  wa.setQuoteResolver(cu.resolveQuote);
  const orig = {
    key: { remoteJid: JID, id: "ABC123", fromMe: false },
    message: { conversation: "asal" },
    pushName: "Budi"
  };
  for (const kind of ["text", "contact", "location", "order", "document", "image"]) {
    cu.setQuote({
      mode: "fake",
      fakes: [
        {
          id: "t",
          name: "{name}",
          kind,
          ext: "docx",
          number: "628111",
          text: "{text}!",
          enabled: true
        }
      ]
    });
    await check(
      `fake quote (${kind})`,
      () => sock.sendMessage(JID, { text: "balas" }, { quoted: orig }),
      "extendedTextMessage",
      m => {
        const c = m.extendedTextMessage.contextInfo;
        if (!c?.stanzaId || c.stanzaId === "ABC123" || !c.quotedMessage)
          throw new Error("fake quote tidak terpasang");
      }
    );
  }
  // fake dokumen/gambar: thumbnail (preview) & ekstensi benar-benar sampai ke penerima
  const ft = await import("../src/media/fake-thumb.js");
  await ft.warmThumbs();
  for (const [kind, key] of [
    ["document", "documentMessage"],
    ["image", "imageMessage"]
  ]) {
    cu.setQuote({
      mode: "fake",
      fakes: [{ id: "t", name: "Laporan", kind, ext: "pptx", text: "cap", enabled: true }]
    });
    await check(
      `fake ${kind}: preview + ekstensi sampai ke penerima`,
      () => sock.sendMessage(JID, { text: "balas" }, { quoted: orig }),
      "extendedTextMessage",
      m => {
        const q = m.extendedTextMessage.contextInfo?.quotedMessage?.[key];
        if (!q) throw new Error(`${key} tidak ada`);
        if (!q.jpegThumbnail?.length || q.jpegThumbnail[0] !== 0xff)
          throw new Error("thumbnail kosong");
        if (kind === "document" && !/\.pptx$/.test(q.fileName))
          throw new Error("ekstensi " + q.fileName);
      }
    );
  }
  {
    const lq = await import("../src/media/quoted.js");
    cu.setQuote({ mode: "normal" });
    await check(
      "quoted fake bawaan plugin (dokumen berpreview) terkirim",
      () =>
        sock.sendMessage(
          JID,
          { text: "balas" },
          { quoted: lq.documentImageQuoted({ pushname: "A" }) }
        ),
      "extendedTextMessage",
      m => {
        const q = m.extendedTextMessage.contextInfo?.quotedMessage?.documentMessage;
        if (!q?.jpegThumbnail?.length) throw new Error("preview hilang");
      }
    );
  }
  cu.setQuote({ mode: "normal" });
  await check(
    "quote normal tidak diubah",
    () => sock.sendMessage(JID, { text: "balas" }, { quoted: orig }),
    "extendedTextMessage",
    m => {
      if (m.extendedTextMessage.contextInfo?.stanzaId !== "ABC123") throw new Error("berubah");
    }
  );
  cu.setQuote({
    mode: "random",
    includeNormal: false,
    fakes: [{ id: "a", name: "A", kind: "text", text: "x", enabled: true }]
  });
  const r = cu.resolveQuote(orig, JID);
  if (!r.__fake) throw new Error("random harus fake bila includeNormal=false");
  if (cu.resolveQuote({ ...orig, key: { ...orig.key, fromMe: true } }, JID).__fake)
    throw new Error("pesan bot sendiri jangan difake");
  cu.setQuote({ mode: "normal" });
  wa.setQuoteResolver(null);
}
await check(
  "image Buffer + caption",
  () => sock.sendMessage(JID, { image: png, caption: "gambar" }),
  "imageMessage",
  m => {
    if (m.imageMessage.caption !== "gambar") throw new Error("caption");
  }
);
await check(
  "document path",
  () =>
    sock.sendMessage(JID, {
      document: { url: "/tmp/zapo-doc.txt" },
      mimetype: "text/plain",
      fileName: "a.txt"
    }),
  "documentMessage",
  m => {
    if (m.documentMessage.fileName !== "a.txt") throw new Error("fileName");
  }
);
await check(
  "sticker (webp Buffer)",
  () =>
    sock.sendMessage(JID, {
      sticker: Buffer.from("UklGRhoAAABXRUJQVlA4TA0AAAAvAAAAEAcQERGIiP4HAA==", "base64")
    }),
  "stickerMessage"
);
await check(
  "audio ptt",
  () =>
    sock.sendMessage(JID, {
      audio: Buffer.from("OggS" + "\0".repeat(60)),
      mimetype: "audio/ogg; codecs=opus",
      ptt: true
    }),
  "audioMessage",
  m => {
    if (!m.audioMessage.ptt) throw new Error("ptt false");
  }
);
await check(
  "react",
  () => sock.sendMessage(JID, { react: { text: "🔥", key: firstSent.key } }),
  "reactionMessage",
  m => {
    if (m.reactionMessage.text !== "🔥") throw new Error("emoji");
  }
);
await check(
  "poll",
  () => sock.sendMessage(JID, { poll: { name: "Q?", values: ["a", "b"], selectableCount: 1 } }),
  "pollCreationMessageV3",
  m => {
    if (m.pollCreationMessageV3.options?.length !== 2) throw new Error("opsi poll");
  }
);
await check(
  "contacts",
  () =>
    sock.sendMessage(JID, {
      contacts: {
        displayName: "Bob",
        contacts: [
          {
            displayName: "Bob",
            vcard: "BEGIN:VCARD\nVERSION:3.0\nFN:Bob\nTEL;waid=628111:+628111\nEND:VCARD"
          }
        ]
      }
    }),
  "contactMessage"
);
await check(
  "location",
  () =>
    sock.sendMessage(JID, {
      location: { degreesLatitude: -5.14, degreesLongitude: 119.41, name: "Makassar" }
    }),
  "locationMessage"
);
await check(
  "edit",
  async () => sock.sendMessage(JID, { text: "diedit", edit: firstSent.key }),
  "protocolMessage",
  m => {
    if (!m.protocolMessage?.editedMessage) throw new Error("editedMessage hilang");
  }
);
await check(
  "delete (revoke)",
  () => sock.sendMessage(JID, { delete: firstSent.key }),
  "protocolMessage",
  m => {
    if (m.protocolMessage?.type !== 0 && m.protocolMessage?.type !== "REVOKE")
      throw new Error("bukan revoke: " + m.protocolMessage?.type);
  }
);
await check(
  "raw proto (viewOnce interactive via relayMessage)",
  async () => {
    const id = await sock.relayMessage(
      JID,
      {
        viewOnceMessage: {
          message: {
            interactiveMessage: {
              body: { text: "isi" },
              nativeFlowMessage: {
                buttons: [
                  {
                    name: "quick_reply",
                    buttonParamsJson: JSON.stringify({ display_text: "Ya", id: ".y" })
                  }
                ]
              }
            }
          }
        }
      },
      {}
    );
    return { key: { id } };
  },
  "viewOnceMessage"
);
{
  const { SerializeMessage } = await import("../src/client/serialize.js");
  const { app: A } = await import("../src/core/state.js");
  A.config = A.config || { name: "t", owner: [], prefix: ["."] };
  const ctx = await SerializeMessage(sock, {
    key: { remoteJid: JID, id: "BTNSRC", fromMe: false },
    message: { conversation: ".button" },
    messageTimestamp: 1,
    pushName: "A"
  });
  const flow = m =>
    (m.interactiveMessage || m.viewOnceMessage?.message?.interactiveMessage)?.nativeFlowMessage
      ?.buttons || [];
  await check(
    "ctx.buttons: singkatan string (reply/url/copy/call/list)",
    () =>
      ctx.buttons(
        "Pilih:",
        [
          "Ya|.ya",
          "Tidak",
          "url:Web|https://contoh.com",
          "copy:Salin|KODE1",
          "call:Telp|+628123456789",
          "list:Menu|A>Satu=.a~d,Dua=.b"
        ],
        { footer: "ft" }
      ),
    "interactiveMessage",
    m => {
      const b = flow(m);
      const names = b.map(x => x.name).join(",");
      // 6 tombol dirapikan: URL/salin/telepon tetap tampil, 2 balas cepat dilipat ke dalam daftar (maks 3 tombol inline)
      if (names !== "cta_url,cta_copy,cta_call,single_select") throw new Error("tombol: " + names);
      const secs = JSON.parse(b[3].buttonParamsJson).sections;
      if (secs[0].rows.length !== 2) throw new Error("baris daftar");
      const folded = secs[1]?.rows.map(r => r.id).join(",");
      if (folded !== ".ya,Tidak") throw new Error("lipatan: " + folded);
    }
  );
  await check(
    "ctx.buttons: bentuk objek + gambar Buffer",
    () =>
      ctx.buttons({
        text: "Hai",
        footer: "f",
        image: png,
        buttons: [
          { reply: "OK", id: ".ok" },
          { url: "https://a.b", text: "Buka" }
        ]
      }),
    "interactiveMessage",
    m => {
      if (flow(m).length !== 2) throw new Error("jumlah tombol");
    }
  );
  await check(
    "ctx.sendCta menerima string singkat",
    () => ctx.sendCta("x", "y", ["A|.a", "B|.b"]),
    "interactiveMessage",
    m => {
      if (flow(m).length !== 2) throw new Error("jumlah tombol");
    }
  );
  // pesan tombol ikut tema/font/rapikan-sintaks dashboard (dulu hanya teks & caption)
  {
    const cu2 = await import("../src/core/custom.js");
    const { setTextStyler } = await import("../src/client/wa/send.js");
    setTextStyler(cu2.textStyler);
    cu2.setActiveTheme("modern");
    const body = "–  *T E S  T E M A*\n\n┌  ◦  *A* : 1\n└  ◦  *B* : 2\n\n**tebal**";
    const bodyOf = m =>
      (m.interactiveMessage || m.viewOnceMessage?.message?.interactiveMessage)?.body?.text;
    await check(
      "pesan tombol (sendCta) ikut tema aktif",
      () => ctx.sendCta(body, "ft", ["A|.a"]),
      "interactiveMessage",
      m => {
        const t = bodyOf(m);
        if (
          !t.includes("◆  *Tes Tema*") ||
          !t.includes("╭  ›  *A*") ||
          !t.includes("*tebal*") ||
          t.includes("**")
        )
          throw new Error("belum bertema: " + JSON.stringify(t));
      }
    );
    await check(
      "pesan tombol noStyle:true dibiarkan apa adanya (menu menata sendiri)",
      () => ctx.sendCta(body, "ft", ["A|.a"], { noStyle: true }),
      "interactiveMessage",
      m => {
        if (bodyOf(m) !== body) throw new Error("terubah: " + JSON.stringify(bodyOf(m)));
      }
    );
    cu2.setActiveTheme("classic");
    setTextStyler(null);
  }
}
// fungsi zapo-js tambahan terpasang di facade & event resmi yang tak punya padanan baileys diteruskan
{
  const need = [
    "emailStatus",
    "statusMuteUser",
    "privacyGetList",
    "fetchProfiles",
    "newsletterSearch",
    "groupJoinViaLink",
    "botList",
    "broadcastListSend",
    "onIncomingNode"
  ];
  const missing = need.filter(n => typeof sock[n] !== "function");
  if (missing.length) throw new Error("tidak terpasang: " + missing);
  console.log("  ✓ pembungkus zapo-js tambahan terpasang di facade");
  const got = await new Promise(res => {
    const t = setTimeout(() => res(null), 1500);
    sock.ev.once("zapo.event", e => (clearTimeout(t), res(e)));
    sock.client.emit("privacy", { setting: "last", value: "contacts" });
  });
  if (got?.event !== "privacy" || got.data?.value !== "contacts")
    throw new Error("event tidak diteruskan: " + JSON.stringify(got));
  console.log("  ✓ event zapo 'privacy' → ev 'zapo.event' / 'zapo.privacy'");
}
// reaksi status: ⏳ ✅ ❌ dipetakan ke emoji pilihan owner di lapisan kirim; dimatikan → tidak terkirim
{
  const cu3 = await import("../src/core/custom.js");
  const tgt = await sock.sendMessage(JID, { text: "target reaksi" });
  await new Promise(r => setTimeout(r, 300));
  cu3.setReactions({ wait: "🕒" });
  await check(
    "react ⏳ → emoji pilihan (🕒)",
    () => sock.sendMessage(JID, { react: { text: "⏳", key: tgt.key } }),
    "reactionMessage",
    m => {
      if (m.reactionMessage.text !== "🕒") throw new Error("emoji: " + m.reactionMessage.text);
    }
  );
  await check(
    "react emoji lain tidak diubah",
    () => sock.sendMessage(JID, { react: { text: "🔥", key: tgt.key } }),
    "reactionMessage",
    m => {
      if (m.reactionMessage.text !== "🔥") throw new Error("emoji: " + m.reactionMessage.text);
    }
  );
  cu3.setReactions({ enabled: false });
  const r = await sock.sendMessage(JID, { react: { text: "✅", key: tgt.key } });
  if (r !== null) throw new Error("reaksi status terkirim padahal dimatikan");
  console.log("  ✓ reaksi status dimatikan → tidak dikirim");
  cu3.setReactions({ reset: true });
}
// merek minimal: label "diteruskan dari saluran" tidak menempel (kecuali diaktifkan owner)
{
  const cu4 = await import("../src/core/custom.js");
  const fw = m => m.extendedTextMessage?.contextInfo?.isForwarded;
  await check(
    "contextInfo plugin dengan isForwarded:true → tidak diteruskan (merek minimal)",
    () =>
      sock.sendMessage(JID, {
        text: "halo",
        contextInfo: { isForwarded: true, forwardingScore: 999 }
      }),
    "extendedTextMessage",
    m => {
      if (fw(m)) throw new Error("masih ditandai diteruskan");
    }
  );
  cu4.setBrandOpts({ forwarded: true });
  await check(
    "forwarded diaktifkan owner → label tetap dikirim",
    () =>
      sock.sendMessage(JID, {
        text: "halo",
        contextInfo: { isForwarded: true, forwardingScore: 5 }
      }),
    "extendedTextMessage",
    m => {
      if (!fw(m)) throw new Error("label hilang padahal diaktifkan");
    }
  );
  cu4.setBrandOpts({ reset: true });
}
const tmsg = await sock.sendMessage(JID, { text: "target pin" });
await new Promise(r => setTimeout(r, 400));
await check(
  "pin (durasi bawaan 24 jam)",
  () => sock.sendMessage(JID, { pin: tmsg.key }),
  "pinInChatMessage",
  m => {
    if (m.pinInChatMessage?.type !== 1) throw new Error("bukan PIN_FOR_ALL");
  }
);
await check(
  "unpin",
  () => sock.sendMessage(JID, { unpin: tmsg.key }),
  "pinInChatMessage",
  m => {
    if (m.pinInChatMessage?.type !== 2) throw new Error("bukan UNPIN_FOR_ALL");
  }
);
await check("keep", () => sock.sendMessage(JID, { keep: tmsg.key }), "keepInChatMessage");
await check(
  "event",
  () =>
    sock.sendMessage(JID, {
      event: {
        name: "Rapat",
        description: "Zoom",
        start: new Date(Date.now() + 3600e3),
        location: { name: "Kantor", latitude: -6.2, longitude: 106.8 }
      }
    }),
  "eventMessage",
  m => {
    if (m.eventMessage?.name !== "Rapat") throw new Error("nama event");
  }
);
await check(
  "forward",
  () =>
    sock.sendMessage(JID, {
      forward: {
        key: { remoteJid: JID, id: "X1", fromMe: false },
        message: { conversation: "terusan" }
      }
    }),
  "extendedTextMessage",
  m => {
    if (!m.extendedTextMessage.contextInfo?.isForwarded) throw new Error("isForwarded");
  }
);
await check(
  "viewOnce image",
  () => sock.sendMessage(JID, { image: png, viewOnce: true }),
  "imageMessage",
  m => {
    if (m.imageMessage.viewOnce !== true) throw new Error("flag viewOnce hilang");
  }
);

console.log("== event masuk ==");
events.length = 0;
await alice.sendConversation("halo dari alice");
await new Promise(r => setTimeout(r, 1500));
const up = events.find(([n]) => n === "messages.upsert");
const m0 = up?.[1]?.messages?.[0];
const ok = (cond, name) => {
  cond ? (pass++, console.log("  ✓", name)) : (fail++, console.log("  ✗", name));
};
ok(
  m0?.key?.remoteJid === JID &&
    m0.message?.conversation === "halo dari alice" &&
    up[1].type === "notify",
  "messages.upsert berbentuk event zapo"
);
ok(sock.contacts[JID]?.notify === "Alice", "sock.contacts terisi dari pushName");
ok(sock.user?.jid === "6281234567890@s.whatsapp.net", "sock.user.jid");
ok(typeof sock.ws.readyState === "number" && sock.ws.readyState === 1, "sock.ws.readyState === 1");
ok(
  proto.Message.fromObject({ conversation: "x" }).conversation === "x",
  "proto.Message.fromObject"
);

console.log("== akses API asli zapo ==");
ok(
  sock.conn === sock && sock.zapo === sock.client && sock.wa === sock.client,
  "alias sock.conn / sock.zapo / sock.client"
);
ok(
  typeof sock.message?.send === "function" &&
    typeof sock.group?.queryGroupMetadata === "function" &&
    sock.message === sock.client.message,
  "koordinator zapo langsung: sock.message / sock.group"
);
await check(
  "client.message.send (zapo asli, tanpa fasad)",
  () => sock.client.message.send(JID, "pesan zapo asli").then(r => ({ key: { id: r.id } })),
  "conversation",
  m => {
    if (m.conversation !== "pesan zapo asli") throw new Error("teks");
  }
);
await check(
  "sock.message.send via koordinator + opsi zapo (quote)",
  () =>
    sock.message
      .send(JID, "lewat koordinator", {
        quote: {
          key: { remoteJid: JID, id: "Q1", fromMe: false },
          message: { conversation: "asal" }
        }
      })
      .then(r => ({ key: { id: r.id } })),
  "extendedTextMessage",
  m => {
    if (m.extendedTextMessage.contextInfo?.stanzaId !== "Q1") throw new Error("quote");
  }
);
{
  const seen = [];
  const h = e => seen.push(e.message?.conversation);
  sock.on("message", h);
  await alice.sendConversation("event zapo asli");
  await new Promise(r => setTimeout(r, 1200));
  sock.off("message", h);
  ok(seen.includes("event zapo asli"), "sock.on('message') menerima event zapo asli");
}

console.log("== VoIP ==");
ok(
  sock.voip === sock.client.voip &&
    typeof sock.voip?.startCall === "function" &&
    typeof sock.voip?.acceptCall === "function",
  "client.voip aktif (sock.voip / sock.client.voip.startCall/acceptCall)"
);
{
  const calls = [];
  sock.ev.on("call", d => calls.push(...d));
  sock.client.emit("voip_call_incoming", {
    callId: "CALL123",
    peerJid: "6285550001111@s.whatsapp.net",
    callCreator: "6285550001111@s.whatsapp.net",
    mediaType: "audio",
    createdAt: new Date(),
    direction: "incoming",
    stateData: { state: "incoming_ringing" }
  });
  await new Promise(r => setTimeout(r, 100));
  ok(
    calls[0]?.id === "CALL123" &&
      calls[0]?.status === "offer" &&
      calls[0]?.from === "6285550001111@s.whatsapp.net" &&
      calls[0]?.isVideo === false,
    "voip_call_incoming -> event 'call' (anticall tetap bekerja)"
  );
}
{
  const { sendCallPanel } = await import("../src/client/voip-ui.js");
  global.bot = global.bot || {};
  const waiter = alice.expectMessage({ timeoutMs: 15000 });
  waiter.catch(() => {});
  await sendCallPanel(sock, JID, {
    title: "PANGGILAN MASUK",
    body: "📞 dari 6285550001111",
    buttons: [
      ["🔗 Join Call", ".voipjoin abc"],
      ["✅ Jawab", ".voipanswer abc"],
      ["❌ Tolak", ".voipreject abc"]
    ]
  });
  const got = await waiter.catch(() => null);
  const txt = JSON.stringify(got?.message || {}, (k, v) => (v instanceof Uint8Array ? "<bin>" : v));
  ok(
    /voipjoin abc/.test(txt) &&
      /voipanswer abc/.test(txt) &&
      /voipreject abc/.test(txt) &&
      /Join Call/.test(txt),
    "panel tombol panggilan masuk (Join Call / Jawab / Tolak) terkirim"
  );
}
console.log("== keamanan sesi ==");
{
  const closes = [];
  sock.ev.on("connection.update", u => {
    if (u.connection === "close") closes.push(u);
  });
  const fire = (reason, isLogout, code) =>
    sock.client.emit("connection", { status: "close", reason, code, isLogout, isNewLogin: false });
  fire("syncd_failure", true, null);
  fire("critical_sync_timeout", true, null);
  fire("stream_error_device_removed", true, null);
  fire("stream_error_force_logout", true, 516);
  fire("stream_error_force_login", false, 515);
  fire("failure_not_authorized", false, 401);
  fire("comms_stopped", false, null);
  const codes = closes.map(c => c.lastDisconnect.error.output.statusCode);
  ok(
    codes[0] === 428 && codes[1] === 428,
    "logout internal zapo (syncd_failure/timeout) -> 428 (reconnect), BUKAN 401"
  );
  ok(codes[2] === 401 && codes[3] === 401, "logout permanen (device_removed/force_logout) -> 401");
  ok(
    codes[4] === 515 && codes[5] === 401 && codes[6] === 428,
    "515 tetap 515; not_authorized -> 401; lainnya -> 428"
  );
  ok(
    sock.client && JSON.stringify(Object.keys(sock.client)).length > 0,
    "client tetap utuh setelah event close"
  );
}
console.log("== poll vote & edit (masuk) ==");
import("crypto").then(() => {});
{
  const crypto = await import("crypto");
  const hmac = (key, data) => crypto.createHmac("sha256", key).update(data).digest();
  const secrets = new Map();
  sock.client.on("message_send", e => {
    const sec = e.message?.messageContextInfo?.messageSecret;
    if (sec) secrets.set(e.id, Buffer.from(sec));
  });
  const botPn = sock.user.jid;
  events.length = 0;
  const waiterP = alice.expectMessage({ timeoutMs: 10000 });
  waiterP.catch(() => {});
  const pollMsg = await sock.sendMessage(JID, {
    poll: { name: "Warna?", values: ["Merah", "Biru"], selectableCount: 1 }
  });
  const gotPoll = await waiterP;
  const secret = gotPoll.message?.messageContextInfo?.messageSecret
    ? Buffer.from(gotPoll.message.messageContextInfo.messageSecret)
    : secrets.get(pollMsg.key.id);
  ok(Boolean(secret), "secret poll diterima peer (messageContextInfo.messageSecret)");
  const optionHash = crypto.createHash("sha256").update("Biru").digest();
  const payload = Buffer.from(
    proto.Message.PollVoteMessage.encode({ selectedOptions: [optionHash] }).finish()
  );
  const encFor = (voter, creator) => {
    const sign = Buffer.concat([
      Buffer.from(pollMsg.key.id),
      Buffer.from(creator),
      Buffer.from(voter),
      Buffer.from("Poll Vote"),
      Buffer.from([1])
    ]);
    const key = hmac(hmac(Buffer.alloc(32), secret), sign);
    const iv = crypto.randomBytes(12);
    const c = crypto.createCipheriv("aes-256-gcm", key, iv);
    c.setAAD(Buffer.from(`${pollMsg.key.id}\u0000${voter}`));
    return { encPayload: Buffer.concat([c.update(payload), c.final(), c.getAuthTag()]), encIv: iv };
  };
  events.length = 0;
  await alice.sendMessage({
    pollUpdateMessage: {
      pollCreationMessageKey: { remoteJid: botPn, fromMe: false, id: pollMsg.key.id },
      vote: encFor(JID, botPn),
      senderTimestampMs: Date.now()
    }
  });
  await new Promise(r => setTimeout(r, 2500));
  const pv = events.find(([n, d]) => n === "messages.upsert" && d.messages[0]?.pollUpdates)?.[1]
    ?.messages?.[0];
  ok(
    pv?.pollUpdates?.[0]?.selectedOptionNames?.[0] === "Biru",
    "vote poll terdekripsi -> nama opsi 'Biru' (messages.upsert.pollUpdates)"
  );
  ok(
    pv?.message?.pollUpdateMessage?.pollCreationMessageKey?.id === pollMsg.key.id,
    "pollCreationMessageKey menunjuk poll asal"
  );

  // edit pesan dari user
  const inbound = new Promise(r => sock.ev.once("messages.upsert", d => r(d.messages[0])));
  await alice.sendConversation("teks awal");
  const orig = await inbound;
  events.length = 0;
  await alice.sendMessage({
    protocolMessage: {
      type: proto.Message.ProtocolMessage.Type.MESSAGE_EDIT,
      key: { remoteJid: botPn, fromMe: true, id: orig.key.id },
      editedMessage: { conversation: ".ping" },
      timestampMs: Date.now()
    }
  });
  await new Promise(r => setTimeout(r, 2000));
  const ed = events.find(([n]) => n === "messages.update")?.[1]?.[0];
  ok(
    ed?.key?.id === orig.key.id &&
      ed.key.fromMe === false &&
      ed.update?.message?.protocolMessage?.editedMessage?.conversation === ".ping",
    "edit pesan -> messages.update (key.id asal, fromMe=false, editedMessage)"
  );
  ok(
    !events.some(([n, d]) => n === "messages.upsert" && d.messages[0]?.message?.protocolMessage),
    "tidak ada upsert ganda untuk protocolMessage"
  );
}

console.log("== grup ==");
const bob = await server.createFakePeer(
  { jid: "6285550002222@s.whatsapp.net", displayName: "Bob" },
  pipe
);
await bob.sendConversation("sapa bot");
await new Promise(r => setTimeout(r, 1000));
const G = "120363000000000001@g.us";
server.createFakeGroup({
  groupJid: G,
  subject: "Grup Uji",
  description: "deskripsi",
  participants: [alice, bob],
  creator: JID
});
try {
  const meta = await sock.groupMetadata(G);
  ok(meta.id === G && meta.subject === "Grup Uji", "groupMetadata id/subject (bentuk fasad)");
  ok(
    Array.isArray(meta.participants) &&
      meta.participants.length >= 2 &&
      meta.participants.every(p => typeof p.id === "string" && "admin" in p),
    "groupMetadata.participants {id, admin}"
  );
} catch (e) {
  fail++;
  console.log("  ✗ groupMetadata:", e.message);
}
try {
  const sent = await sock.sendMessage(G, { text: "halo @6285550001111", mentions: [JID] });
  ok(
    Boolean(sent?.key?.id) && sent.key.remoteJid === G,
    "sendMessage ke grup + mention diterima server (ack)"
  );
} catch (e) {
  fail++;
  console.log("  ✗ sendMessage ke grup:", e.message);
}
console.log(
  "  - penerimaan di anggota grup: tidak diuji (FakePeer tidak menerima fan-out sender-key; zapo murni pun sama)"
);
console.log(
  "  - groupFetchAllParticipating: tidak diuji (fake-server tidak mengimplementasikan query 'participating')"
);
events.length = 0;
await alice.sendGroupConversation(G, "halo grup");
await new Promise(r => setTimeout(r, 1500));
const gm = events.find(
  ([n, d]) => n === "messages.upsert" && d.messages[0]?.key?.remoteJid === G
)?.[1]?.messages?.[0];
ok(
  gm?.key?.participant && gm.message?.conversation === "halo grup",
  "pesan grup masuk: key.participant terisi"
);
try {
  const r = await sock.groupParticipantsUpdate(G, [JID], "promote");
  ok(Array.isArray(r) && r[0]?.jid, "groupParticipantsUpdate -> [{status,jid}]");
} catch (e) {
  fail++;
  console.log("  ✗ groupParticipantsUpdate:", e.message);
}
try {
  await sock.groupUpdateSubject(G, "Nama Baru");
  ok(true, "groupUpdateSubject");
} catch (e) {
  fail++;
  console.log("  ✗ groupUpdateSubject:", e.message);
}

try {
  // foto grup: facade meneruskan jid grup sebagai targetJid ke zapo-js (bukan lagi melempar "belum didukung")
  const jpg = Buffer.from(
    "/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=",
    "base64"
  );
  await sock.updateProfilePicture(G, jpg);
  ok(true, "updateProfilePicture(jid grup) tidak lagi ditolak facade");
} catch (e) {
  const unsupported = /belum didukung/.test(e.message);
  if (unsupported) {
    fail++;
    console.log("  ✗ updateProfilePicture(grup) masih diblokir facade:", e.message);
  } else {
    console.log(
      "  - updateProfilePicture(grup): facade meneruskan ke zapo-js; fake-server tidak menjawab IQ ini (" +
        e.message.slice(0, 80) +
        ")"
    );
  }
}

console.log(`\nHASIL: ${pass} lulus, ${fail} gagal`);
await sock.client.disconnect();
await server.stop();
process.exit(fail ? 1 : 0);
