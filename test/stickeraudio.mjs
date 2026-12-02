// Uji stickeraudio: video langsung jadi stiker bersuara; video bisu jatuh ke sesi; --mute.
import fs from "fs";
import os from "os";
import path from "path";
import { execFileSync } from "child_process";
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "sa-"));
const ff = (...a) => execFileSync("ffmpeg", ["-loglevel", "error", "-y", ...a]);
ff(
  "-f",
  "lavfi",
  "-i",
  "testsrc=d=2:s=160x120:r=10",
  "-f",
  "lavfi",
  "-i",
  "sine=f=440:d=2",
  "-shortest",
  "-c:v",
  "libx264",
  "-pix_fmt",
  "yuv420p",
  "-c:a",
  "aac",
  tmp + "/a.mp4"
);
ff(
  "-f",
  "lavfi",
  "-i",
  "testsrc=d=2:s=160x120:r=10",
  "-c:v",
  "libx264",
  "-pix_fmt",
  "yuv420p",
  tmp + "/m.mp4"
);
const mod = await import(new URL("../plugins/sticker/stickeraudio.js", import.meta.url));
const plug = mod.default;
let pass = 0,
  fail = 0;
const ok = (c, n) => {
  c ? (pass++, console.log("  ✓", n)) : (fail++, console.log("  ✗", n));
};
const withAudio = fs.readFileSync(tmp + "/a.mp4"),
  mute = fs.readFileSync(tmp + "/m.mp4");
const mk = buf => {
  const out = { sends: 0, uploads: [], replies: [] };
  const sock = {
    user: { id: "6280@s.whatsapp.net" },
    client: {
      message: {
        upload: async (b, o) => {
          out.uploads.push(o.type);
          return {
            url: "https://x/" + o.type,
            directPath: "/d",
            mediaKey: Buffer.alloc(32, 1),
            fileSha256: Buffer.alloc(32, 2),
            fileEncSha256: Buffer.alloc(32, 3),
            fileLength: b.length
          };
        },
        send: async () => {
          out.sends++;
        }
      }
    },
    sendMessage: async () => ({})
  };
  const q = {
    message: { videoMessage: { mimetype: "video/mp4", seconds: 2 } },
    key: { id: "Q" },
    download: async () => buf
  };
  const ctx = {
    chat: "1@g.us",
    sender: "2@s.whatsapp.net",
    quoted: q,
    query: "",
    prefix: ".",
    cmd: "sa",
    react: async () => {},
    reply: async t => {
      out.replies.push(t);
    }
  };
  return {
    sock,
    ctx,
    out,
    msg: {
      key: { remoteJid: "1@g.us", id: "M" },
      message: { extendedTextMessage: { text: ".sa" } }
    }
  };
};
let t = mk(withAudio);
await plug.execute(t.sock, t.ctx, t.msg);
ok(
  t.out.sends === 1 &&
    t.out.uploads.includes("sticker") &&
    t.out.uploads.includes("ptt") &&
    !t.out.replies.some(r => /gagal/i.test(r)),
  "video bersuara → langsung terkirim (tanpa reply audio)"
);
t = mk(mute);
await plug.execute(t.sock, t.ctx, t.msg);
ok(
  t.out.sends === 0 && t.out.replies.some(r => /tersimpan/.test(r)),
  "video tanpa suara → simpan sesi, minta audio"
);
t = mk(withAudio);
t.ctx.query = "--mute";
t.ctx.sender = "3@s.whatsapp.net";
await plug.execute(t.sock, t.ctx, t.msg);
ok(
  t.out.sends === 0 && t.out.replies.some(r => /tersimpan/.test(r)),
  "--mute → simpan sesi walau ada suara"
);
console.log("== video panjang/fast: ladderStartFor & probeDurationSec ==");
{
  const { ladderStartFor, probeDurationSec } = mod;
  ok(
    ladderStartFor(0) === 0 && ladderStartFor(null) === 0,
    "video sangat pendek/tak diketahui durasinya → mulai dari tangga teratas (kualitas terbaik)"
  );
  ok(ladderStartFor(5) === 0, "≤6 detik → tangga teratas");
  ok(
    ladderStartFor(20) > 0 && ladderStartFor(20) < ladderStartFor(90),
    "makin panjang video → makin tinggi titik awal tangga (makin sedikit percobaan mahal)"
  );
  ok(
    ladderStartFor(100000) === 7,
    "video ekstrem panjang tetap diproses (tak dibatasi), mulai dari tangga paling hemat"
  );

  ff(
    "-f",
    "lavfi",
    "-i",
    "testsrc=d=20:s=160x120:r=15",
    "-f",
    "lavfi",
    "-i",
    "sine=f=440:d=20",
    "-shortest",
    "-c:v",
    "libx264",
    "-pix_fmt",
    "yuv420p",
    "-c:a",
    "aac",
    tmp + "/long.mp4"
  );
  ok(
    (await probeDurationSec(tmp + "/long.mp4")) > 19,
    "probeDurationSec membaca durasi video asli dengan benar"
  );

  const t0 = Date.now();
  const long = mk(fs.readFileSync(tmp + "/long.mp4"));
  await plug.execute(long.sock, long.ctx, long.msg);
  const ms = Date.now() - t0;
  ok(
    long.out.sends === 1 && !long.out.replies.some(r => /gagal/i.test(r)),
    "video 20 detik (lebih panjang dari batas lama 15 dtk) tetap jadi stiker bersuara, durasi penuh, tanpa error"
  );
  ok(
    ms < 30000,
    `konversi video 20 detik selesai cukup cepat (${ms}ms, bukan mencoba dari kualitas tertinggi dulu)`
  );
}

console.log(`\nHASIL: ${pass} lulus, ${fail} gagal`);
process.exit(fail ? 1 : 0);
