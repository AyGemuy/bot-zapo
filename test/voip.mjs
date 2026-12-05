// Uji plugin VoIP: multi panggilan, video, grup, join/leave/end all — dengan @zapo-js/voip tiruan (tanpa WhatsApp).
import { EventEmitter } from "events";
import { splitAccessUnits, buildFfmpegArgs, startVideoFeed } from "../src/client/voip-video.js";
let pass = 0,
  fail = 0;
function ok(c, n) {
  console.log(`  ${c ? "✓" : "✗"} ${n}`);
  c ? pass++ : fail++;
}
const { default: plug } = await import("../plugins/owner/voipcall.js");

console.log("== video feed ==");
ok(
  splitAccessUnits(
    Buffer.from([
      0, 0, 0, 1, 9, 0xf0, 0, 0, 0, 1, 0x67, 1, 2, 0, 0, 0, 1, 9, 0xf0, 0, 0, 1, 9, 0xf0
    ])
  ).units.length === 2,
  "pemisah access unit per AUD"
);
ok(buildFfmpegArgs({ file: "a.mp4", loop: true }).includes("-stream_loop"), "ffmpeg: loop video");
ok(buildFfmpegArgs({ file: "a.png" }).includes("-loop"), "ffmpeg: gambar diam");
ok(
  buildFfmpegArgs({}).some(a => String(a).startsWith("gradients")),
  "ffmpeg: tanpa sumber → latar"
);
{
  const got = [];
  await new Promise(res => {
    const f = startVideoFeed({ feed: (d, ts) => (got.push(ts), 1), onEnd: res });
    setTimeout(() => (f.stop(), res()), 1200);
  });
  ok(got.length >= 8 && got[1] > got[0], `unit video terkirim berurutan (${got.length})`);
}

console.log("== plugin ==");
function mock() {
  const calls = new Map();
  let n = 0;
  const log = [];
  const voip = {
    getCalls: () => [...calls.values()],
    getCall: id => calls.get(id) || null,
    async startCall(o) {
      const id = `call${String(++n).padStart(3, "0")}abcdef`;
      calls.set(id, {
        callId: id,
        direction: "outgoing",
        peerJid: o.peerJid,
        groupJid: o.groupJid,
        mediaType: o.isVideo ? "video" : "audio",
        stateData: { state: "ringing" }
      });
      log.push(["start", o]);
      return id;
    },
    async endCall(id) {
      calls.delete(id);
      log.push(["end", id]);
    },
    async leaveCall(id) {
      calls.delete(id);
      log.push(["leave", id]);
    },
    async joinCall(id) {
      log.push(["join", id]);
    },
    async acceptCall(id) {
      log.push(["accept", id]);
    },
    async rejectCall(id) {
      log.push(["reject", id]);
    },
    async acceptVideoUpgrade(id) {
      log.push(["vacc", id]);
    },
    async rejectVideoUpgrade(id) {
      log.push(["vrej", id]);
    },
    async requestVideoUpgrade(id) {
      log.push(["vreq", id]);
      return "accepted";
    },
    async setVideoEnabled(id, e) {
      log.push(["vset", id, e]);
    },
    async loadAudio() {},
    setMute(id, m) {
      log.push(["mute", id, m]);
    },
    sendReaction() {
      return true;
    },
    feedLiveVideo(id, d, ts) {
      log.push(["frame", id, ts]);
      return 1;
    }
  };
  const client = Object.assign(new EventEmitter(), { voip });
  const sent = [];
  const sock = {
    client,
    user: { id: "6280000000000@s.whatsapp.net" },
    async groupMetadata() {
      return {
        participants: [
          { id: "1@s.whatsapp.net", lid: "11@lid" },
          { id: "2@s.whatsapp.net" },
          { id: "6280000000000@s.whatsapp.net" }
        ]
      };
    },
    async sendMessage(j, c) {
      sent.push(c);
      return {};
    }
  };
  return { sock, voip, client, calls, log, sent };
}
async function run(m, cmd, args, extra = {}) {
  const replies = [];
  const ctx = {
    command: cmd,
    args,
    prefix: ".",
    from: extra.from || "u@s.whatsapp.net",
    isOwner: true,
    isGroup: !!extra.isGroup,
    senderNumber: "6281",
    mentionedJid: [],
    reply: async t => replies.push(String(t)),
    msg: async () => {},
    ...extra
  };
  await plug.execute(m.sock, ctx, { key: { remoteJid: ctx.from } });
  return replies.join("\n");
}
{
  const m = mock();
  await run(m, "call", ["628111", "628222", "628333"]);
  ok(m.log.filter(l => l[0] === "start").length === 3, "multi target → 3 panggilan sekaligus");
  ok(
    m.log.filter(l => l[0] === "start").every(l => l[1].isVideo === false),
    "default suara (isVideo=false)"
  );
  ok(
    (await run(m, "voiplist", [])).includes("Panggilan aktif (3)"),
    "voiplist menampilkan 3 panggilan"
  );
  await run(m, "voipend", ["all"]);
  ok(m.calls.size === 0, "voipend all menutup semuanya");
}
{
  const m = mock();
  await run(m, "vcall", ["me"]);
  const st = m.log.find(l => l[0] === "start");
  ok(st && st[1].isVideo === true, "vcall → isVideo=true");
  const c = m.voip.getCalls()[0];
  c.stateData.state = "active";
  m.client.emit("voip_call_state", c);
  await new Promise(r => setTimeout(r, 900));
  ok(
    m.log.some(l => l[0] === "frame"),
    "video dikirim saat tersambung"
  );
  m.client.emit("voip_call_ended", { ...c, stateData: { state: "ended", endReason: "hangup" } });
  const n0 = m.log.filter(l => l[0] === "frame").length;
  await new Promise(r => setTimeout(r, 500));
  ok(
    m.log.filter(l => l[0] === "frame").length - n0 <= 1,
    "video berhenti saat panggilan berakhir"
  );
  ok(m.client.listenerCount("voip_call_state") === 0, "listener dibersihkan");
}
{
  const m = mock();
  await run(m, "gcall", ["video"], { from: "g@g.us", isGroup: true });
  const st = m.log.find(l => l[0] === "start");
  ok(
    st && st[1].groupJid === "g@g.us" && st[1].isVideo && st[1].participants.length === 2,
    "gcall video: peserta (tanpa bot), LID dipakai"
  );
  ok(
    /hanya bisa dimulai dari dalam grup/.test(
      await run(m, "gcall", [], { from: "u@s.whatsapp.net" })
    ),
    "gcall di luar grup ditolak"
  );
}
{
  const m = mock();
  for (const id of ["gaaaaaaaaaa1", "gbbbbbbbbbb2"])
    m.calls.set(id, {
      callId: id,
      direction: "incoming",
      groupJid: "g@g.us",
      peerJid: "1@s.whatsapp.net",
      mediaType: "audio",
      stateData: { state: "incoming_ringing" }
    });
  await run(m, "voipjoin", ["all"]);
  ok(
    m.log.filter(l => l[0] === "accept").length === 2,
    "voipjoin all → bergabung ke 2 panggilan grup"
  );
  m.calls.forEach(c => (c.stateData.state = "active"));
  await run(m, "voipleave", ["all"]);
  ok(
    m.log.filter(l => l[0] === "leave").length === 2,
    "voipleave all → keluar dari 2 panggilan grup"
  );
  m.calls.set("hhhhhhhhhh", {
    callId: "hhhhhhhhhh",
    direction: "incoming",
    peerJid: "9@s.whatsapp.net",
    stateData: { state: "active" }
  });
  await run(m, "voipvideo", ["on", "hhhh"]);
  ok(
    m.log.some(l => l[0] === "vreq"),
    "voipvideo on (1:1) → requestVideoUpgrade"
  );
  await run(m, "voipvideo", ["accept", "hhhh"]);
  ok(
    m.log.some(l => l[0] === "vacc"),
    "voipvideo accept → acceptVideoUpgrade"
  );
  const nonOwner = await run(m, "voipend", ["all"], {
    isOwner: false,
    from: "other@s.whatsapp.net"
  });
  ok(/tidak ada panggilan/i.test(nonOwner), "non-owner tidak bisa mengakhiri panggilan orang lain");
}
console.log(`\nHASIL: ${pass} lulus, ${fail} gagal`);
process.exit(fail ? 1 : 0);
