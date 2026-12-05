// Uji ffmpeg modern: opsi sesuai versi, perencana sinkron A/V, stiker bersuara sinkron, video asli (remux/transcode).
import { spawnSync } from "child_process";
import fs from "fs";
import os from "os";
import path from "path";
import {
  ffmpegVersion,
  fpsModeArgs,
  parseProbe,
  planSync,
  audioSyncFilter,
  videoSyncFilter,
  probeMedia,
  runFfmpeg
} from "../src/media/ffmpeg.js";
let pass = 0,
  fail = 0;
function ok(c, n) {
  console.log(`  ${c ? "✓" : "✗"} ${n}`);
  c ? pass++ : fail++;
}
const near = (a, b, t = 0.15) => Math.abs(a - b) <= t;

console.log("== opsi & rencana ==");
const v = await ffmpegVersion();
ok(v.major > 0, `versi ffmpeg terbaca (${v.major}.${v.minor})`);
const fm = await fpsModeArgs("cfr");
ok(
  fm[0] === (v.major > 5 || (v.major === 5 && v.minor >= 1) ? "-fps_mode" : "-vsync"),
  `mode frame: ${fm.join(" ")}`
);
const pr = parseProbe({
  format: { duration: "5.0", start_time: "0" },
  streams: [
    {
      codec_type: "video",
      codec_name: "h264",
      pix_fmt: "yuv420p",
      width: 640,
      height: 360,
      avg_frame_rate: "30000/1001",
      start_time: "0.067",
      duration: "4.9"
    },
    { codec_type: "audio", codec_name: "aac", start_time: "0.0", duration: "5.0" }
  ]
});
ok(pr.video.fps > 29.9 && pr.video.fps < 30 && pr.audio.codec === "aac", "parseProbe");
const pl = planSync(pr);
ok(
  near(pl.offset, -0.067, 0.001) && near(pl.duration, 4.9, 0.001),
  "planSync: offset & durasi bersama (yang pendek)"
);
ok(audioSyncFilter({ offset: 0.2 }).includes("adelay=200"), "audio mulai belakangan → adelay");
ok(
  audioSyncFilter({ offset: -0.2 }).includes("atrim=start=0.200"),
  "audio mulai lebih awal → atrim"
);
ok(
  audioSyncFilter({ offset: 0 }).startsWith("asetpts=PTS-STARTPTS,aresample=48000:async=1"),
  "tanpa offset: nol-kan awal + resample"
);
ok(videoSyncFilter() === "setpts=PTS-STARTPTS", "filter video nol-kan awal");
ok(
  planSync({ duration: 7, video: null, audio: null }).duration === 7,
  "tanpa stream: pakai durasi format"
);

console.log("== stiker bersuara sinkron ==");
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ff-"));
const src = path.join(dir, "src.mp4");
// video 3 dtk, audio 5 dtk dan baru mulai 0.4 dtk (kasus tidak sinkron)
let r = spawnSync("ffmpeg", [
  "-y",
  "-loglevel",
  "error",
  "-f",
  "lavfi",
  "-i",
  "testsrc=s=320x240:r=24:d=3",
  "-itsoffset",
  "0.4",
  "-f",
  "lavfi",
  "-i",
  "sine=f=440:d=5",
  "-c:v",
  "libx264",
  "-pix_fmt",
  "yuv420p",
  "-c:a",
  "aac",
  src
]);
ok(r.status === 0, "bahan uji dibuat");
const { buildStickerBuffer, buildOpusAudioBuffer } =
  await import("../plugins/sticker/stickeraudio.js");
const raw = fs.readFileSync(src);
const stk = await buildStickerBuffer(raw, "video", {});
const aud = await buildOpusAudioBuffer(raw, true);
fs.writeFileSync(path.join(dir, "s.webp"), stk.stickerBuf);
fs.writeFileSync(path.join(dir, "a.ogg"), aud.audioBuf);
const sa = await probeMedia(path.join(dir, "a.ogg"));
// durasi stiker animasi: jumlahkan durasi tiap chunk ANMF (parser RIFF sederhana)
function webpAnim(buf) {
  let off = 12,
    n = 0,
    ms = 0;
  while (off + 8 <= buf.length) {
    const id = buf.toString("ascii", off, off + 4),
      size = buf.readUInt32LE(off + 4);
    if (id === "ANMF") {
      n++;
      ms += buf.readUIntLE(off + 8 + 12, 3);
    }
    off += 8 + size + (size & 1);
  }
  return { n, sec: ms / 1000 };
}
const wa = webpAnim(stk.stickerBuf);
const frames = wa.n;
ok(
  sa && near(sa.duration, 3, 0.3),
  `audio dipangkas ke durasi video ≈3 dtk (${sa?.duration?.toFixed(2)})`
);
ok(
  frames > 10 && near(wa.sec, 3, 0.3),
  `stiker animasi ≈3 dtk sama dengan audio (${frames} frame, ${wa.sec.toFixed(2)} dtk)`
);
ok(aud.seconds === 3, `metadata detik = ${aud.seconds}`);

console.log("== video asli ==");
const { normalizeVideo, canRemux } = await import("../src/media/video.js");
const out1 = await normalizeVideo(raw);
fs.writeFileSync(path.join(dir, "o1.mp4"), out1);
const i0 = await probeMedia(src),
  i1 = await probeMedia(path.join(dir, "o1.mp4"));
ok(canRemux(i0), "H.264+AAC dikenali bisa disalin");
ok(
  i1.video.codec === "h264" &&
    i1.video.width === 320 &&
    i1.video.height === 240 &&
    near(i1.video.fps, i0.video.fps, 0.01),
  "asli: codec/resolusi/fps sama"
);
// non-h264 → transcode visually-lossless, tetap resolusi
const vp9 = path.join(dir, "v.webm");
spawnSync("ffmpeg", [
  "-y",
  "-loglevel",
  "error",
  "-f",
  "lavfi",
  "-i",
  "testsrc=s=330x246:r=25:d=2",
  "-c:v",
  "libvpx-vp9",
  vp9
]);
if (fs.existsSync(vp9)) {
  const o2 = await normalizeVideo(fs.readFileSync(vp9));
  fs.writeFileSync(path.join(dir, "o2.mp4"), o2);
  const i2 = await probeMedia(path.join(dir, "o2.mp4"));
  ok(
    i2.video.codec === "h264" &&
      i2.video.width === 330 &&
      i2.video.height === 246 &&
      i2.video.pixFmt === "yuv420p",
    "VP9 → H.264 yuv420p, resolusi asli"
  );
}
try {
  await runFfmpeg(["-i", "/tidak/ada.mp4", "-f", "null", "-"]);
  ok(false, "runFfmpeg gagal harus melempar");
} catch (e) {
  ok(/ffmpeg gagal/.test(e.message), "runFfmpeg melempar error informatif");
}
fs.rmSync(dir, { recursive: true, force: true });
console.log(`\nHASIL: ${pass} lulus, ${fail} gagal`);
process.exit(fail ? 1 : 0);
