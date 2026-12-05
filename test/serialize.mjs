// Uji SerializeMessage: quoted (satu builder), quoted bersarang, dan helper ctx modern.
import fs from "fs";
import os from "os";
import path from "path";
process.chdir(fs.mkdtempSync(path.join(os.tmpdir(), "zapo-ser-")));
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const { app } = await import(`${root}/src/core/state.js`);
app.config = { name: "t", owner: ["6281"], prefix: ["."] };
const { SerializeMessage } = await import(`${root}/src/client/serialize.js`);
let pass = 0,
  fail = 0;
const ok = (c, n) => {
  c ? (pass++, console.log("  ✓", n)) : (fail++, console.log("  ✗", n));
};
const sent = [];
const sock = {
  user: { id: "6280000000000:1@s.whatsapp.net", lid: "123@lid" },
  store: {},
  chats: {},
  sendMessage: async (...a) => {
    sent.push(a);
    return {};
  },
  sendPresenceUpdate: async (t, j) => sent.push(["presence", t, j]),
  readMessages: async k => sent.push(["read", k]),
  ev: { on() {} }
};
const G = "1203@g.us";
const msg = {
  key: { remoteJid: G, id: "MSG1", participant: "6285550001111@s.whatsapp.net", fromMe: false },
  message: {
    extendedTextMessage: {
      text: ".cmd a b",
      contextInfo: {
        stanzaId: "Q1",
        participant: "6285550002222@s.whatsapp.net",
        quotedMessage: {
          extendedTextMessage: {
            text: ".halo dunia",
            contextInfo: {
              stanzaId: "Q0",
              participant: "6285550003333@s.whatsapp.net",
              quotedMessage: {
                imageMessage: { mimetype: "image/jpeg", caption: "gambar", viewOnce: true }
              }
            }
          }
        }
      }
    }
  },
  messageTimestamp: 1,
  pushName: "X"
};
const ctx = await SerializeMessage(sock, msg);
const q = ctx.quoted,
  n = q?.quoted;
console.log("== quoted ==");
ok(
  q &&
    q.text === ".halo dunia" &&
    q.command === "halo" &&
    q.args[0] === "dunia" &&
    q.prefix === ".",
  "quoted: teks, prefix, command, args"
);
ok(
  q.sender === "6285550002222@s.whatsapp.net" &&
    q.id === "Q1" &&
    q.key.participant === q.sender &&
    q.fromMe === false,
  "quoted: pengirim, id, key"
);
ok(
  q.mentions === q.mentionedJid && q.fakeObj === q.vM && q.msgType === q.mtype && q.msg === q.media,
  "quoted: alias konsisten"
);
ok(
  n && n.mediaType === "image" && n.isMedia && n.isViewOnce && n.text === "gambar" && n.id === "Q0",
  "quoted.quoted: media, viewOnce, teks"
);
ok(
  ["download", "copyNForward", "delete", "getQuotedObj"].every(
    k => typeof q[k] === "function" && typeof n[k] === "function"
  ),
  "kedua level punya download/copyNForward/delete/getQuotedObj"
);
ok(
  (await q.getQuotedObj()) === n && n.getQuotedObj() === n.fakeObj,
  "getQuotedObj: nested bila ada, kalau tidak fakeObj"
);
ok(ctx.q === q && ctx.isPrivate === false, "ctx.q = quoted; ctx.isPrivate");
console.log("== helper ctx ==");
await ctx.replyImage("https://x/y.jpg", "cap");
const a = sent.at(-1);
ok(a[0] === G && a[1].image?.url === "https://x/y.jpg" && a[1].caption === "cap", "replyImage");
await ctx.replyAudio(Buffer.from("a"));
ok(
  Buffer.isBuffer(sent.at(-1)[1].audio) && sent.at(-1)[1].mimetype === "audio/mpeg",
  "replyAudio (buffer)"
);
await ctx.sendFile(Buffer.from("z"), "a.pdf", "dok");
ok(sent.at(-1)[1].document && sent.at(-1)[1].fileName === "a.pdf", "sendFile → document");
await ctx.sendFile("https://x/v.mp4", "v.mp4");
ok(sent.at(-1)[1].video?.url === "https://x/v.mp4", "sendFile → video");
await ctx.typing("composing");
ok(sent.at(-1)[0] === "presence" && sent.at(-1)[1] === "composing", "typing");
await ctx.markRead();
ok(sent.at(-1)[0] === "read", "markRead");
console.log("== media caption / poll ==");
{
  const K = { remoteJid: G, id: "MC1", participant: "6285550001111@s.whatsapp.net", fromMe: false };
  const img = await SerializeMessage(sock, {
    key: K,
    message: { imageMessage: { caption: ".s", mimetype: "image/jpeg" } }
  });
  ok(
    img.command === "s" && img.hasOwnMedia === true && img.isMedia,
    "gambar + caption .s → perintah s, media sendiri"
  );
  const vid = await SerializeMessage(sock, {
    key: K,
    message: { videoMessage: { caption: ".saudio", mimetype: "video/mp4" } }
  });
  ok(vid.command === "saudio" && vid.mediaType === "video", "video + caption .saudio");
  const ed = await SerializeMessage(sock, {
    key: K,
    message: {
      protocolMessage: {
        type: 14,
        key: K,
        editedMessage: { imageMessage: { caption: ".s", mimetype: "image/jpeg" } }
      }
    }
  });
  ok(ed.isEdited && ed.command === "s" && ed.hasOwnMedia, "edit caption media → perintah");
  const txt = await SerializeMessage(sock, { key: K, message: { conversation: ".menu" } });
  ok(txt.hasOwnMedia === false, "teks biasa tanpa media sendiri");
  const sentIds = [];
  const ps = {
    ...sock,
    sendMessage: async (j, c) => {
      sentIds.push(c);
      return { key: { id: "POLL1" } };
    }
  };
  const cp = await SerializeMessage(ps, { key: K, message: { conversation: ".x" } });
  cp.sendPoll = async () => ({ key: { id: "POLL1" } });
  await cp.pollMenu("Menu", ["Info|.info", "ping", { label: "Owner", cmd: ".owner" }]);
  ok(
    app.caches.pollCmds.get("POLL1")?.Info === ".info" &&
      app.caches.pollCmds.get("POLL1")?.Owner === ".owner" &&
      app.caches.pollCmds.get("POLL1")?.ping === "ping",
    "pollMenu: peta label → perintah tersimpan"
  );
}
console.log("== admin ==");
{
  const { mapGroupMetadata } = await import(`${root}/src/client/wa/socket.js`);
  const { __test } = await import(`${root}/src/core/handler.js`);
  const mkSock = admin => ({
    ...sock,
    user: { id: "628111:7@s.whatsapp.net", lid: "999:7@lid" },
    groupMetadata: async () =>
      mapGroupMetadata({
        jid: "ga@g.us",
        subject: "G",
        participants: [
          { jid: "999@lid", lid: "999@lid", phoneNumber: "628111@s.whatsapp.net", isAdmin: admin },
          { jid: "555@lid", isAdmin: false }
        ]
      })
  });
  const m = {
    key: { remoteJid: "ga@g.us", id: "A1", participant: "555@lid", fromMe: false },
    message: { conversation: ".x" },
    messageTimestamp: 1
  };
  const s1 = mkSock(false);
  const c1 = await SerializeMessage(s1, m);
  await c1.getAdminStatus();
  ok(c1.isBotAdmin === false, "bot belum admin → false (cache disimpan)");
  const s2 = mkSock(true);
  await __test.refreshAdminData(s2, c1, "ga@g.us");
  ok(
    c1.isBotAdmin === true,
    "bot dijadikan admin → refreshAdminData menghitung ulang (cache basi tidak menghalangi)"
  );
  ok(c1.isAdmin === false, "pengirim non-admin tetap false");
}
console.log("== tombol kontekstual ==");
{
  const { __test } = await import(`${root}/src/core/handler.js`);
  const calls = [];
  const c = {
    prefix: ".",
    reply: (t, o) => {
      calls.push([t, o]);
      return Promise.resolve();
    }
  };
  __test.withUsageButtons(c, { example: "npmjs zapo-js\nnpmjs --download axios" });
  await c.reply("– *N P M J S*\n\n┌ ◦ *Usage* : .npmjs <package>");
  const b = calls[0][1]?.interactiveButtons || [];
  ok(
    b[0] === "▶️ Coba Contoh|.npmjs zapo-js" && b[1] === "📋 Menu|.menu",
    "balasan usage → tombol 'Coba Contoh' (+prefix) & Menu"
  );
  await c.reply("Hasil pencarian: 3 item");
  ok(!calls[1][1]?.interactiveButtons, "balasan biasa tidak diubah");
  await c.reply("Contoh lain", { interactiveButtons: ["X|.x"] });
  ok(calls[2][1].interactiveButtons.length === 1, "tombol milik plugin tidak ditimpa");
  const c2 = {
    prefix: ".",
    reply: (t, o) => {
      calls.push([t, o]);
    }
  };
  __test.withUsageButtons(c2, {});
  await c2.reply("Usage: x");
  ok(!calls.at(-1)[1]?.interactiveButtons, "tanpa example → tidak ada tombol");
}
console.log("== quoted bertingkat (3 level) ==");
{
  const P = "6285550001111@s.whatsapp.net";
  const L3 = { conversation: "paling dalam" };
  const L2 = {
    extendedTextMessage: {
      text: "tengah",
      contextInfo: { stanzaId: "N3", participant: P, quotedMessage: L3 }
    }
  };
  const L1 = {
    extendedTextMessage: {
      text: "atas",
      contextInfo: { stanzaId: "N2", participant: P, quotedMessage: L2 }
    }
  };
  const c = await SerializeMessage(sock, {
    key: { remoteJid: G, id: "DEEP", participant: P, fromMe: false },
    message: {
      extendedTextMessage: {
        text: ".q all",
        contextInfo: { stanzaId: "N1", participant: P, quotedMessage: L1 }
      }
    }
  });
  const chain = [];
  for (let n = c.quoted?.quoted; n; n = n.quoted) chain.push(n);
  ok(
    c.quoted?.text === "atas" && chain.length === 2,
    "rantai: quoted → quoted.quoted → quoted.quoted.quoted"
  );
  ok(
    chain[0]?.text === "tengah" && chain[1]?.text === "paling dalam" && chain[1].quoted === null,
    "isi tiap level benar, ujung rantai = null"
  );
  const { quoteChain } = await import(`${root}/plugins/owner/q-reply.js`);
  ok(
    quoteChain(c.quoted).length === 2 && typeof quoteChain(c.quoted)[1].copyNForward === "function",
    "quoteChain(): 2 level, bisa di-forward"
  );
}

console.log("== ctx.react: mode react / edit / off ==");
{
  const { getReactions } = await import(`${root}/src/ui/reactions.js`);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const reacts = () => sent.filter(a => a[1]?.react);
  sock.sendMessage = async (...a) => {
    sent.push(a);
    return { key: { id: "LOAD1", remoteJid: a[0], fromMe: true } };
  };
  app.db = app.db || {};
  app.db.custom = {};
  app.config.react = { mode: "react" };
  sent.length = 0;
  await ctx.react("⏳");
  ok(
    reacts().length === 1 && reacts()[0][1].react.text === "⏳",
    "mode react: reaksi emoji dikirim"
  );
  app.config.react = { mode: "off" };
  sent.length = 0;
  await ctx.react("✅");
  ok(reacts().length === 0, "mode off: tidak ada reaksi");
  app.config.react = { mode: "edit", loading: { interval: 800, finish: "delete" } };
  const c2 = await SerializeMessage(sock, msg);
  sent.length = 0;
  await c2.react("⏳");
  await sleep(60);
  ok(
    reacts().length === 0 && sent.some(a => a[1]?.text && /Sedang memproses/.test(a[1].text)),
    "mode edit: ⏳ → pesan loading (bukan reaksi)"
  );
  await sleep(1000);
  ok(
    sent.some(a => a[1]?.edit?.id === "LOAD1"),
    "pesan loading di-edit (editKey)"
  );
  await c2.react("✅");
  ok(
    sent.some(a => a[1]?.delete?.id === "LOAD1") && reacts().length === 0,
    "✅ → loading ditutup (dihapus), tanpa reaksi"
  );
  const c3 = await SerializeMessage(sock, msg);
  sent.length = 0;
  await c3.react("❌");
  ok(reacts().length === 1, "mode edit tanpa loading aktif: status tetap jadi reaksi");
  app.config.react = {};
  ok(getReactions().mode === "react", "kembali ke bawaan");
}

console.log(`\nHASIL: ${pass} lulus, ${fail} gagal`);
process.exit(fail ? 1 : 0);
