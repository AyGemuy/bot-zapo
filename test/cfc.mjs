// Uji CFC: builder menyusun entri bundel, send() memanggil client.message.shareGroupHistory resmi zapo-js.
let pass = 0,
  fail = 0;
const ok = (c, n) => {
  c ? (pass++, console.log("  ✓", n)) : (fail++, console.log("  ✗", n));
};

const root = new URL("../", import.meta.url);
const { CFC, CFCBuilder } = await import(new URL("src/core/cfc.js", root));

const calls = { uploads: [], shares: [] };
const sock = {
  client: {
    message: {
      upload: async (buf, opts) => {
        calls.uploads.push({ len: buf.length, ...opts });
        return {
          url: "https://cdn/x",
          directPath: "/d",
          mediaKey: Buffer.alloc(32, 1),
          fileSha256: Buffer.alloc(32, 2),
          fileEncSha256: Buffer.alloc(32, 3),
          fileLength: buf.length,
          mediaKeyTimestamp: 1,
          mimetype: opts.mimetype
        };
      },
      shareGroupHistory: async (groupJid, input) => {
        calls.shares.push({ groupJid, input });
        return {
          bundleMessageId: "BUN1",
          messagesCount: input.messages.length,
          historyReceivers: input.toJids,
          nonHistoryReceivers: []
        };
      }
    }
  }
};

console.log("== CFCBuilder ==");
const G = "1203@g.us";
const cfc = new CFC(sock);
const b = cfc.builder(G);
ok(b instanceof CFCBuilder && b.groupJid === G, "builder(groupJid) menyetel groupJid");

let threw = false;
try {
  b.addText("tanpa participant");
} catch {
  threw = true;
}
ok(threw, "addText tanpa opts.participant ditolak (wajib ada pengirim buatan)");

const m1 = b.addText("selamat datang", { participant: "0@s.whatsapp.net", timestamp: 1000 });
ok(
  m1.key.remoteJid === G &&
    m1.key.participant === "0@s.whatsapp.net" &&
    m1.messageTimestamp === 1000,
  "addText: key & timestamp benar"
);

const m2 = b.addText("omaga sepuh", {
  participant: "11111111@s.whatsapp.net",
  timestamp: 1001,
  quoted: m1
});
ok(
  m2.message.extendedTextMessage?.contextInfo?.quotedMessage === m1.message,
  "addText dengan quoted → contextInfo.quotedMessage tersambung ke m1"
);

b.addReaction(m2, "🔥", { participant: "22222222@s.whatsapp.net", timestamp: 1002 });
ok(
  b.messages.at(-1).message.reactionMessage?.key?.id === m2.key.id,
  "addReaction: menunjuk key pesan target"
);

await b.addImage(Buffer.from("fake-jpeg"), {
  participant: "0@s.whatsapp.net",
  timestamp: 1003,
  caption: "cap"
});
ok(
  calls.uploads.length === 1 && calls.uploads[0].type === "image",
  "addImage: mengunggah lewat client.message.upload"
);
ok(
  b.messages.at(-1).message.imageMessage?.url === "https://cdn/x" &&
    b.messages.at(-1).message.imageMessage?.caption === "cap",
  "addImage: imageMessage terisi dari hasil upload"
);

ok(b.messages.length === 4, "builder menampung 4 entri (text, text+quoted, reaction, image)");

console.log("== CFC.send ==");
const res = await b.send(G, ["6285550001111@s.whatsapp.net", "6285550002222@s.whatsapp.net"]);
ok(
  calls.shares.length === 1 && calls.shares[0].groupJid === G,
  "send(): memanggil shareGroupHistory dengan groupJid yang benar"
);
ok(
  calls.shares[0].input.messages.length === 4 && calls.shares[0].input.toJids.length === 2,
  "send(): mengirim seluruh messages & toJids"
);
ok(
  res.bundleMessageId === "BUN1" && res.messagesCount === 4,
  "send(): meneruskan hasil shareGroupHistory apa adanya"
);

let threw2 = false;
try {
  await new CFCBuilder(sock, G).send(G, []);
} catch {
  threw2 = true;
}
ok(threw2, "send() builder kosong atau toJids kosong → error jelas");

let threw3 = false;
try {
  cfc.builder("bukan-grup");
  const bb = cfc.builder("bukan-grup");
  await bb.send("bukan-grup@s.whatsapp.net", "x");
} catch {
  threw3 = true;
}
ok(threw3, "send() ke JID non-grup ditolak");

console.log(`\nHASIL: ${pass} lulus, ${fail} gagal`);
process.exit(fail ? 1 : 0);
