// Sumber video untuk panggilan video (@zapo-js/voip): ffmpeg → H.264 Annex-B → access unit → voip.feedLiveVideo().
// Terpisah dari plugin agar bisa diuji tanpa WhatsApp. Sumber: file video, gambar diam, atau latar polos bila kosong.
import { spawn } from "node:child_process";
import chalk from "chalk";
import * as ffmpegMod from "@/media/ffmpeg.js";

const IMG_RE = /\.(jpe?g|png|webp|gif|bmp)$/i;

/** Pemisah access unit Annex-B: tiap AUD (NAL tipe 9) memulai unit baru. Mengembalikan { units, rest }. */
function splitAccessUnits(buf) {
  const starts = [];
  for (let i = 0; i + 4 < buf.length; i++) {
    if (buf[i] !== 0 || buf[i + 1] !== 0) continue;
    const three = buf[i + 2] === 1;
    const four = buf[i + 2] === 0 && buf[i + 3] === 1;
    if (!three && !four) continue;
    const nalAt = i + (three ? 3 : 4);
    if (nalAt >= buf.length) break;
    if ((buf[nalAt] & 0x1f) === 9) starts.push(i);
    i = nalAt;
  }
  const units = [];
  for (let k = 0; k + 1 < starts.length; k++) units.push(buf.subarray(starts[k], starts[k + 1]));
  const rest = starts.length ? buf.subarray(starts[starts.length - 1]) : buf;
  return { units, rest };
}

/** Argumen ffmpeg: keluaran H.264 baseline, AUD + SPS/PPS di tiap keyframe, tanpa B-frame (latensi rendah). */
function buildFfmpegArgs({ file, fps = 15, width = 480, loop = false, realtime = true } = {}) {
  const w = Math.max(160, Math.min(1280, Math.round(width / 2) * 2));
  const vf = `scale=${w}:-2:force_original_aspect_ratio=decrease,fps=${fps},format=yuv420p`;
  const src = !file
    ? [
        "-f",
        "lavfi",
        "-i",
        `gradients=s=${w}x${Math.round((w * 9) / 16 / 2) * 2}:r=${fps}:speed=0.02`
      ]
    : IMG_RE.test(file)
      ? ["-loop", "1", "-framerate", String(fps), "-i", file]
      : [...(loop ? ["-stream_loop", "-1"] : []), "-i", file];
  return [
    "-hide_banner",
    "-loglevel",
    "error",
    ...(realtime ? ["-re"] : []),
    ...src,
    "-an",
    "-vf",
    vf,
    "-c:v",
    "libx264",
    "-preset",
    "ultrafast",
    "-tune",
    "zerolatency",
    "-profile:v",
    "baseline",
    "-bf",
    "0",
    "-g",
    String(fps * 2),
    "-x264-params",
    "aud=1:repeat-headers=1",
    "-f",
    "h264",
    "pipe:1"
  ];
}

/**
 * Mulai mengirim video ke panggilan. Mengembalikan { stop(), stats() }.
 * feed(data, timestampUs) → jumlah paket terkirim; dipakai apa adanya dari voip.feedLiveVideo.
 */
function startVideoFeed({
  feed,
  file,
  fps = 15,
  width = 480,
  loop = false,
  onEnd,
  ffmpeg = ffmpegMod.ffmpegPathSync()
} = {}) {
  let proc = null,
    rest = Buffer.alloc(0),
    frames = 0,
    sent = 0,
    stopped = false;
  try {
    proc = spawn(ffmpeg, buildFfmpegArgs({ file, fps, width, loop }), {
      stdio: ["ignore", "pipe", "pipe"]
    });
  } catch (e) {
    console.log(chalk.yellow("[ VOIP ] ffmpeg video gagal dijalankan:"), e?.message || e);
    onEnd?.(e);
    return { stop() {}, stats: () => ({ frames: 0, sent: 0 }) };
  }
  proc.stdout.on("data", chunk => {
    if (stopped) return;
    try {
      rest = Buffer.concat([rest, chunk]);
      const r = splitAccessUnits(rest);
      rest = Buffer.from(r.rest);
      for (const u of r.units) {
        const ts = Math.round((frames++ * 1e6) / fps);
        try {
          if (feed(new Uint8Array(u), ts) > 0) sent++;
        } catch {}
      }
    } catch (e) {
      console.log(chalk.yellow("[ VOIP ] video feed:"), e?.message || e);
    }
  });
  proc.stderr.on("data", d => {
    const t = String(d).trim();
    if (t) console.log(chalk.yellow("[ VOIP ] ffmpeg:"), t.split("\n")[0]);
  });
  proc.on("error", e => {
    stopped = true;
    onEnd?.(e);
  });
  proc.on("close", () => {
    try {
      if (!stopped && rest.length > 5)
        feed(new Uint8Array(rest), Math.round((frames++ * 1e6) / fps)); // unit terakhir
    } catch {}
    const was = stopped;
    stopped = true;
    if (!was) onEnd?.(null);
  });
  return {
    stop() {
      stopped = true;
      try {
        proc.kill("SIGKILL");
      } catch {}
    },
    stats: () => ({ frames, sent })
  };
}

export { splitAccessUnits, buildFfmpegArgs, startVideoFeed };
