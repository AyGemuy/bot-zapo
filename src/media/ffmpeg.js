// Pembantu ffmpeg/ffprobe modern, dipakai bersama (stiker bersuara, video, audio): tanpa shell (aman dari quoting),
// ada timeout, opsi sesuai versi ffmpeg terpasang (-fps_mode vs -vsync lama), serta perencana sinkronisasi A/V.
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import os from "node:os";

const execFileAsync = promisify(execFile);
const TIMEOUT_MS = Math.max(3e4, parseInt(process.env.FFMPEG_TIMEOUT_MS, 10) || 6e5);
let versionP = null;

/** Versi ffmpeg terpasang → { major, minor, raw } (0.0 bila tak terbaca). Di-cache. */
export function ffmpegVersion() {
  if (!versionP)
    versionP = execFileAsync("ffmpeg", ["-hide_banner", "-version"], { timeout: 15e3 })
      .then(r => {
        const raw = String(r.stdout).split("\n")[0] || "";
        const m = raw.match(/version\s+(?:n|N-)?(\d+)\.(\d+)/);
        return { major: m ? +m[1] : 0, minor: m ? +m[2] : 0, raw };
      })
      .catch(() => ({ major: 0, minor: 0, raw: "" }));
  return versionP;
}
/** Argumen mode frame: -fps_mode (ffmpeg ≥ 5.1) atau -vsync (lama). mode: cfr | vfr | passthrough. */
export async function fpsModeArgs(mode = "cfr") {
  const v = await ffmpegVersion();
  if (v.major > 5 || (v.major === 5 && v.minor >= 1) || (v.major === 0 && v.minor === 0 && false))
    return ["-fps_mode", mode];
  const legacy = { cfr: "1", vfr: "2", passthrough: "0" }[mode] ?? "1";
  return ["-vsync", legacy];
}
// Antrean: paling banyak N proses ffmpeg berjalan bersamaan (bot tetap responsif, tidak lag), prioritas CPU rendah.
const MAX_JOBS = Math.max(1, parseInt(process.env.FFMPEG_JOBS, 10) || Math.min(2, Math.floor(os.cpus().length / 2) || 1));
const waiters = [];
let running = 0;
let niceOk = null;
async function slot() {
  if (running >= MAX_JOBS) await new Promise(r => waiters.push(r));
  running++;
}
function release() {
  running--;
  waiters.shift()?.();
}
async function hasNice() {
  if (niceOk === null)
    niceOk = await execFileAsync("nice", ["-n", "0", "true"], { timeout: 5e3 }).then(() => true, () => false);
  return niceOk;
}
/** Jalankan ffmpeg tanpa shell lewat antrean. Melempar Error berisi ekor stderr bila gagal. */
export async function runFfmpeg(args, { timeout = TIMEOUT_MS } = {}) {
  await slot();
  try {
    const base = ["-hide_banner", "-nostdin", "-loglevel", "error", "-y", ...args];
    const nice = await hasNice();
    return await execFileAsync(nice ? "nice" : "ffmpeg", nice ? ["-n", "10", "ffmpeg", ...base] : base, {
      timeout,
      maxBuffer: 64 * 1024 * 1024
    });
  } catch (e) {
    const tail = String(e?.stderr || e?.message || "")
      .trim()
      .slice(-300);
    const err = new Error(`ffmpeg gagal: ${tail || e?.code || "tidak diketahui"}`);
    err.stderr = String(e?.stderr || "");
    throw err;
  } finally {
    release();
  }
}
/** Frame-rate asli WebP animasi dari durasi frame (ANMF): kelipatan terbesar yang pas, 8–60 fps. */
export function webpFps(buf) {
  const ds = [];
  for (let i = 12; i + 8 <= buf.length; ) {
    const id = buf.toString("latin1", i, i + 4);
    const sz = buf.readUInt32LE(i + 4);
    if (id === "ANMF" && i + 8 + 15 <= buf.length) ds.push(buf.readUIntLE(i + 8 + 12, 3));
    i += 8 + sz + (sz & 1);
  }
  const g = (a, b) => (b ? g(b, a % b) : a);
  const d = ds.filter(x => x > 0).reduce(g, 0);
  if (!d) return 25;
  return Math.min(60, Math.max(8, Math.round(1000 / d)));
}

/** Info media dari ffprobe: durasi total + start/durasi tiap stream video & audio. null bila gagal. */
export async function probeMedia(file) {
  try {
    const { stdout } = await execFileAsync(
      "ffprobe",
      [
        "-v",
        "error",
        "-show_entries",
        "format=duration,start_time:stream=index,codec_type,codec_name,pix_fmt,width,height,avg_frame_rate,start_time,duration",
        "-of",
        "json",
        file
      ],
      { timeout: 3e4, maxBuffer: 8 * 1024 * 1024 }
    );
    return parseProbe(JSON.parse(stdout));
  } catch {
    return null;
  }
}
const num = v => {
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : null;
};
/** Ubah keluaran ffprobe JSON jadi { duration, start, video, audio } (murni, bisa diuji). */
export function parseProbe(j) {
  const streams = j?.streams || [];
  const pick = type => {
    const s = streams.find(x => x.codec_type === type);
    if (!s) return null;
    const [a, b] = String(s.avg_frame_rate || "0/1")
      .split("/")
      .map(Number);
    return {
      codec: s.codec_name || "",
      pixFmt: s.pix_fmt || "",
      width: s.width || 0,
      height: s.height || 0,
      fps: b ? a / b : 0,
      start: num(s.start_time) ?? 0,
      duration: num(s.duration)
    };
  };
  return {
    duration: num(j?.format?.duration),
    start: num(j?.format?.start_time) ?? 0,
    video: pick("video"),
    audio: pick("audio")
  };
}

/**
 * Rencana sinkron A/V untuk media yang visual & suaranya berasal dari SATU sumber:
 * - offset: selisih awal audio terhadap video (detik). >0 → audio mulai belakangan (diberi jeda), <0 → dipotong.
 * - duration: durasi bersama (yang lebih pendek) supaya stiker yang berulang (loop) tak bergeser dari suara.
 */
export function planSync(info, { maxDuration = 0 } = {}) {
  const v = info?.video,
    a = info?.audio;
  const vDur = v?.duration ?? info?.duration ?? null;
  const aDur = a?.duration ?? info?.duration ?? null;
  const offset = v && a ? +(a.start - v.start).toFixed(3) : 0;
  const ends = [];
  if (vDur) ends.push(vDur);
  if (aDur) ends.push(aDur + Math.max(0, offset)); // audio yang digeser maju berakhir lebih lambat
  let duration = ends.length ? Math.min(...ends) : null;
  if (duration && maxDuration > 0) duration = Math.min(duration, maxDuration);
  return { offset, duration: duration ? +duration.toFixed(3) : null };
}
/** Filter video: awal timeline = 0 (menghapus start_time bawaan kontainer). */
export function videoSyncFilter() {
  return "setpts=PTS-STARTPTS";
}
/** Filter audio selaras dengan video: nol-kan awal, sesuaikan offset, resample tanpa drift. */
export function audioSyncFilter(plan, rate = 48000) {
  const parts = ["asetpts=PTS-STARTPTS"];
  const off = plan?.offset || 0;
  if (off > 0.02) {
    const ms = Math.round(off * 1000);
    parts.push(`adelay=${ms}:all=1`);
  } else if (off < -0.02) parts.push(`atrim=start=${(-off).toFixed(3)}`, "asetpts=PTS-STARTPTS");
  parts.push(`aresample=${rate}:async=1:first_pts=0`);
  return parts.join(",");
}
