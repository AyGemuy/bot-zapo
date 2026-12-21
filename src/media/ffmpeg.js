// Pembantu ffmpeg/ffprobe modern, dipakai bersama (stiker bersuara, video, audio): tanpa shell (aman dari quoting),
// ada timeout, opsi sesuai versi ffmpeg terpasang (-fps_mode vs -vsync lama), serta perencana sinkronisasi A/V.
import { execFile, spawn } from "node:child_process";
import { createRequire } from "node:module";
import os from "node:os";
import { promisify } from "node:util";

import { autobind } from "@/helper/autobind.js";
import { RT } from "@/core/runtime.js";
const execFileAsync = promisify(execFile);
const TIMEOUT_MS = Math.max(3e4, RT.ffmpeg.timeoutMs || 6e5);
const require = createRequire(import.meta.url);
let versionP = null;

// ───────────── Biner: RT.ffmpeg.path / PATH sistem → paket ffmpeg-static / @ffprobe-installer (cadangan otomatis) ─────────────
const bins = {};
/** ffmpeg: kumpulan fungsi modul ini dibungkus kelas (instance tunggal; fungsi bernama diekspor sebagai alias). */
class FfmpegService {
  constructor() {
    autobind(this, ["works", "packaged", "viaFluent", "spawnBuffer", "getBinaries", "ffmpegPathSync", "ffmpegVersion", "fpsModeArgs", "slot", "release", "hasNice", "runFfmpeg", "webpFps", "probeMedia", "parseProbe", "planSync", "vSync", "aSync", "ffmpegBuffer", "probeDuration", "probeSize", "pickEncoder", "h264Args", "runEncode", "evenScale"]);
  }

  async works(cmd) {
    try {
      await execFileAsync(cmd, ["-hide_banner", "-version"], { timeout: 15e3 });
      return true;
    } catch {
      return false;
    }
  }

  packaged(name) {
    try {
      const m = require(name);
      return typeof m === "string" ? m : (m?.path ?? null);
    } catch {
      return null; // paket opsional belum terpasang
    }
  }

  /** Lokasi biner { ffmpeg, ffprobe }: env → sistem → paket npm. Di-cache. */
  async getBinaries() {
    if (bins.ready) return bins;
    const pick = async (cfgPath, sys, pkg) => {
      for (const c of [cfgPath, sys, this.packaged(pkg)]) if (c && (await this.works(c))) return c;
      return sys; // biar gagal dengan pesan yang jelas saat dipakai
    };
    bins.ffmpeg = await pick(RT.ffmpeg.path, "ffmpeg", "ffmpeg-static");
    bins.ffprobe = await pick(RT.ffmpeg.probePath, "ffprobe", "@ffprobe-installer/ffprobe");
    bins.ready = true;
    if (!(await this.works(bins.ffmpeg)))
      console.warn("[ FFMPEG ] ffmpeg tidak ditemukan. Pasang: apt install ffmpeg (disarankan), atau isi RT.ffmpeg.path di src/core/runtime.js, atau jalankan: npm run ffmpeg:static");
    return bins;
  }

  /** Lokasi ffmpeg tanpa menunggu (setelah this.getBinaries() pernah selesai; awalnya "ffmpeg"). */
  ffmpegPathSync() {
    return bins.ffmpeg || "ffmpeg";
  }

  /** Versi ffmpeg terpasang → { major, minor, raw } (0.0 bila tak terbaca). Di-cache. */
  ffmpegVersion() {
    versionP ||= this.getBinaries()
      .then(b => execFileAsync(b.ffmpeg, ["-hide_banner", "-version"], { timeout: 15e3 }))
      .then(r => {
        const raw = String(r.stdout).split("\n")[0] ?? "";
        const m = raw.match(/version\s+(?:n|N-)?(\d+)\.(\d+)/);
        return { major: m ? +m[1] : 0, minor: m ? +m[2] : 0, raw };
      })
      .catch(() => ({ major: 0, minor: 0, raw: "" }));
    return versionP;
  }

  /** Argumen mode frame: -fps_mode (ffmpeg ≥ 5.1) atau -vsync (lama). mode: cfr | vfr | passthrough. */
  async fpsModeArgs(mode = "cfr") {
    const v = await this.ffmpegVersion();
    if (v.major > 5 || (v.major === 5 && v.minor >= 1) || (v.major === 0 && v.minor === 0 && false))
      return ["-fps_mode", mode];
    const legacy = { cfr: "1", vfr: "2", passthrough: "0" }[mode] ?? "1";
    return ["-vsync", legacy];
  }

  async slot() {
    if (running >= MAX_JOBS) await new Promise(r => waiters.push(r));
    running++;
  }

  release() {
    running--;
    waiters.shift()?.();
  }

  async hasNice() {
    niceOk ??= await execFileAsync("nice", ["-n", "0", "true"], { timeout: 5e3 }).then(
      () => true,
      () => false
    );
    return niceOk;
  }

  /** Jalankan ffmpeg tanpa shell lewat antrean. Melempar Error berisi ekor stderr bila gagal. */
  async runFfmpeg(args, { timeout = TIMEOUT_MS } = {}) {
    await this.slot();
    try {
      const bin = (await this.getBinaries()).ffmpeg;
      const base = [
        "-hide_banner",
        "-nostdin",
        "-loglevel",
        "error",
        "-y",
        "-filter_threads",
        String(THREADS),
        ...args
      ];
      const nice = await this.hasNice();
      return await execFileAsync(nice ? "nice" : bin, nice ? ["-n", "10", bin, ...base] : base, {
        timeout,
        maxBuffer: 64 * 1024 * 1024
      });
    } catch (e) {
      const tail = String(e?.stderr || e?.message || "")
        .trim()
        .slice(-300);
      const err = new Error(`ffmpeg gagal: ${tail || e?.code || "tidak diketahui"}`);
      err.stderr = String(e?.stderr ?? "");
      throw err;
    } finally {
      this.release();
    }
  }

  /** Frame-rate asli WebP animasi dari durasi frame (ANMF): kelipatan terbesar yang pas, 8–60 fps. */
  webpFps(buf) {
    const ds = [];
    for (let i = 12; i + 8 <= buf.length;) {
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
  async probeMedia(file) {
    try {
      const { stdout } = await execFileAsync(
        (await this.getBinaries()).ffprobe,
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
      return this.parseProbe(JSON.parse(stdout));
    } catch {
      return null;
    }
  }

  /** Ubah keluaran ffprobe JSON jadi { duration, start, video, audio } (murni, bisa diuji). */
  parseProbe(j) {
    const streams = j?.streams ?? [];
    const pick = type => {
      const s = streams.find(x => x.codec_type === type);
      if (!s) return null;
      const [a, b] = String(s.avg_frame_rate || "0/1")
        .split("/")
        .map(Number);
      return {
        codec: s.codec_name ?? "",
        pixFmt: s.pix_fmt ?? "",
        width: s.width ?? 0,
        height: s.height ?? 0,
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
  planSync(info, { maxDuration = 0 } = {}) {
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
  vSync() {
    return "setpts=PTS-STARTPTS";
  }

  /** Filter audio selaras dengan video: nol-kan awal, sesuaikan offset, resample tanpa drift. */
  aSync(plan, rate = 48000) {
    const parts = ["asetpts=PTS-STARTPTS"];
    const off = plan?.offset ?? 0;
    if (off > 0.02) {
      const ms = Math.round(off * 1000);
      parts.push(`adelay=${ms}:all=1`);
    } else if (off < -0.02) parts.push(`atrim=start=${(-off).toFixed(3)}`, "asetpts=PTS-STARTPTS");
    parts.push(`aresample=${rate}:async=1:first_pts=0`);
    return parts.join(",");
  }

  /**
   * ffmpeg dengan masukan Buffer lewat stdin dan keluaran Buffer lewat stdout (tanpa berkas sementara).
   * args = opsi keluaran (setelah `-i pipe:0`), mis. ["-vf","scale=...","-f","webp"]. Lewat antrean + timeout.
   */
  async ffmpegBuffer(buffer, args = [], opts = {}) {
    if (!Buffer.isBuffer(buffer)) throw new Error("Masukan ffmpegBuffer harus berupa Buffer");
    try {
      return await this.spawnBuffer(buffer, args, opts);
    } catch (e) {
      // Cadangan: fluent-ffmpeg (opsional) hanya bila proses tak bisa dijalankan; galat ffmpeg/timeout tidak diulang.
      if (/^ffmpeg (gagal|timeout)/.test(String(e?.message))) throw e;
      const out = await this.viaFluent(buffer, args, opts).catch(() => null);
      if (out) return out;
      throw e;
    }
  }

  /** Cadangan lewat paket fluent-ffmpeg (optionalDependencies); null bila tak terpasang. */
  async viaFluent(buffer, args = [], { inputArgs = [], timeout = TIMEOUT_MS } = {}) {
    let fluent;
    try {
      fluent = require("fluent-ffmpeg");
    } catch {
      return null;
    }
    const bin = (await this.getBinaries()).ffmpeg;
    if (bin && bin !== "ffmpeg") fluent.setFfmpegPath(bin);
    const { Readable, PassThrough } = await import("node:stream");
    return new Promise((resolve, reject) => {
      const out = [];
      const sink = new PassThrough();
      sink.on("data", c => out.push(c));
      const cmd = fluent(Readable.from([buffer]))
        .inputOptions(inputArgs)
        .outputOptions(args)
        .on("error", reject)
        .on("end", () => resolve(Buffer.concat(out)));
      const t = setTimeout(() => cmd.kill("SIGKILL"), timeout);
      t.unref?.();
      cmd.pipe(sink, { end: true });
    });
  }

  async spawnBuffer(buffer, args = [], { timeout = TIMEOUT_MS, inputArgs = [] } = {}) {
    await this.slot();
    try {
      const bin = (await this.getBinaries()).ffmpeg;
      return await new Promise((resolve, reject) => {
        const ff = spawn(bin, [
          "-hide_banner",
          "-nostdin",
          "-loglevel",
          "error",
          "-y",
          ...inputArgs,
          "-i",
          "pipe:0",
          ...args,
          "pipe:1"
        ]);
        const out = [];
        let err = "";
        let done = false;
        const finish = (fn, v) => {
          if (done) return;
          done = true;
          clearTimeout(timer);
          fn(v);
        };
        const timer = setTimeout(() => {
          ff.kill("SIGKILL");
          finish(
            reject,
            new Error(`ffmpeg timeout: proses macet lebih dari ${Math.round(timeout / 1000)} detik`)
          );
        }, timeout);
        ff.stdout.on("data", c => out.push(c));
        ff.stderr.on("data", c => (err = (err + c).slice(-4000)));
        ff.stdin.on("error", () => {}); // EPIPE saat ffmpeg selesai lebih awal
        ff.on("error", e => finish(reject, e));
        ff.on("close", code =>
          code === 0
            ? finish(resolve, Buffer.concat(out))
            : finish(reject, new Error(`ffmpeg gagal (kode ${code}): ${err.trim().slice(-300)}`))
        );
        ff.stdin.end(buffer);
      });
    } finally {
      this.release();
    }
  }

  /** Durasi (detik) berkas lewat ffprobe; null bila tak diketahui. */
  async probeDuration(file) {
    const info = await this.probeMedia(file);
    const d = info?.duration ?? info?.video?.duration ?? null;
    return d && d > 0 ? d : null;
  }

  /** Lebar/tinggi video/gambar pertama lewat ffprobe → { width, height } (0 bila gagal). */
  async probeSize(file) {
    const v = (await this.probeMedia(file))?.video;
    return { width: v?.width ?? 0, height: v?.height ?? 0 };
  }

  async pickEncoder() {
    encoderP ||= (async () => {
      if (!RT.ffmpeg.hw) return "libx264";
      const bin = (await this.getBinaries()).ffmpeg;
      const list = await execFileAsync(bin, ["-hide_banner", "-encoders"], { timeout: 15e3 }).then(
        r => String(r.stdout),
        () => ""
      );
      for (const name of HW_CANDIDATES) {
        if (!list.includes(name)) continue;
        const ok = await execFileAsync(
          bin,
          [
            "-hide_banner",
            "-loglevel",
            "error",
            "-f",
            "lavfi",
            "-i",
            "color=c=black:s=256x256:d=0.1",
            "-frames:v",
            "1",
            "-c:v",
            name,
            "-f",
            "null",
            "-"
          ],
          { timeout: 2e4 }
        ).then(
          () => true,
          () => false
        );
        if (ok) return name;
      }
      return "libx264";
    })();
    return encoderP;
  }

  /**
   * Argumen encoder video H.264 { args, hw, encoder }. crf ≈ kualitas (kecil = bagus). soft:true → paksa libx264.
   * Selalu yuv420p + profil high + antrean mux besar (mencegah "Too many packets buffered") + tanpa B-frame berlebih untuk kecepatan.
   */
  async h264Args({ crf = 20, quality = "balanced", soft = false } = {}) {
    const encoder = soft ? "libx264" : await this.pickEncoder();
    const common = ["-pix_fmt", "yuv420p", "-max_muxing_queue_size", "1024"];
    const threads = ["-threads", String(THREADS)];
    if (encoder === "h264_nvenc")
      return {
        hw: true,
        encoder,
        args: [
          "-c:v",
          encoder,
          "-preset",
          quality === "best" ? "p6" : "p4",
          "-rc",
          "vbr",
          "-cq",
          String(crf),
          "-b:v",
          "0",
          "-profile:v",
          "high",
          ...common
        ]
      };
    if (encoder === "h264_qsv")
      return {
        hw: true,
        encoder,
        args: [
          "-c:v",
          encoder,
          "-preset",
          quality === "best" ? "slow" : "veryfast",
          "-global_quality",
          String(crf),
          "-profile:v",
          "high",
          ...common
        ]
      };
    if (encoder === "h264_videotoolbox")
      return {
        hw: true,
        encoder,
        args: [
          "-c:v",
          encoder,
          "-q:v",
          String(Math.max(1, Math.min(100, 100 - crf * 2))),
          "-profile:v",
          "high",
          ...common
        ]
      };
    return {
      hw: false,
      encoder,
      args: [
        "-c:v",
        "libx264",
        "-preset",
        X264_PRESET[quality] || "fast",
        "-crf",
        String(crf),
        "-profile:v",
        "high",
        ...common
      ]
    };
  }

  /**
   * Jalankan ffmpeg dengan encoder otomatis. makeArgs(encArgs) → argumen lengkap. Bila encoder GPU gagal saat jalan,
   * otomatis diulang dengan libx264 (CPU) sehingga hasil tetap keluar.
   */
  async runEncode(makeArgs, opts = {}, runOpts) {
    const enc = await this.h264Args(opts);
    try {
      return await this.runFfmpeg(await makeArgs(enc.args), runOpts);
    } catch (e) {
      if (!enc.hw) throw e;
      const soft = await this.h264Args({ ...opts, soft: true });
      return this.runFfmpeg(await makeArgs(soft.args), runOpts);
    }
  }

  /** Filter skala genap (wajib H.264) dengan resampling terbaik; maxWidth > 0 membatasi lebar tanpa memperbesar. */
  evenScale({ maxWidth = 0, flags = "lanczos" } = {}) {
    return maxWidth > 0
      ? `scale='min(${maxWidth},trunc(iw/2)*2)':-2:flags=${flags}`
      : `scale=trunc(iw/2)*2:trunc(ih/2)*2:flags=${flags}`;
  }
}
const ffmpegService = new FfmpegService();
const works = ffmpegService.works;
const packaged = ffmpegService.packaged;
const getBinaries = ffmpegService.getBinaries;
const ffmpegPathSync = ffmpegService.ffmpegPathSync;
const ffmpegVersion = ffmpegService.ffmpegVersion;
const fpsModeArgs = ffmpegService.fpsModeArgs;
const slot = ffmpegService.slot;
const release = ffmpegService.release;
const hasNice = ffmpegService.hasNice;
const runFfmpeg = ffmpegService.runFfmpeg;
const webpFps = ffmpegService.webpFps;
const probeMedia = ffmpegService.probeMedia;
const parseProbe = ffmpegService.parseProbe;
const planSync = ffmpegService.planSync;
const vSync = ffmpegService.vSync;
const aSync = ffmpegService.aSync;
const ffmpegBuffer = ffmpegService.ffmpegBuffer;
const probeDuration = ffmpegService.probeDuration;
const probeSize = ffmpegService.probeSize;
const pickEncoder = ffmpegService.pickEncoder;
const h264Args = ffmpegService.h264Args;
const runEncode = ffmpegService.runEncode;
const evenScale = ffmpegService.evenScale;

getBinaries().catch(() => {}); // pemanasan: resolusi biner berjalan sejak modul dimuat

// Antrean: paling banyak N proses ffmpeg berjalan bersamaan (bot tetap responsif, tidak lag), prioritas CPU rendah.
const MAX_JOBS = Math.max(
  1,
  RT.ffmpeg.jobs || Math.min(2, Math.floor(os.cpus().length / 2) || 1)
);
const CORES = Math.max(1, os.cpus().length);
const THREADS = Math.max(
  1,
  RT.ffmpeg.threads || Math.floor(CORES / MAX_JOBS)
);
const waiters = [];
let running = 0;
let niceOk = null;

const num = v => {
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : null;
};




// ───────────── Encoder H.264 otomatis: GPU (NVENC / QSV / VideoToolbox) bila benar-benar jalan, kalau tidak libx264 ─────────────
// Setiap encoder GPU diuji dengan encode 1 frame; yang gagal dilewati. FFMPEG_HW=off mematikan GPU.
const HW_CANDIDATES = ["h264_nvenc", "h264_qsv", "h264_videotoolbox"];
let encoderP = null;
// quality: fast (cepat, untuk stiker/GIF/konversi) · balanced (bawaan) · best (kualitas tertinggi)
const X264_PRESET = { fast: "veryfast", balanced: "fast", best: "medium" };
/** Opsi INPUT untuk timeline mulus & asli: PTS dibangkitkan ulang, paket rusak dibuang, analisis cukup cepat. */
const SMOOTH_INPUT = [
  "-fflags",
  "+genpts+discardcorrupt",
  "-analyzeduration",
  "10M",
  "-probesize",
  "20M"
];

export {
  getBinaries,
  ffmpegPathSync,
  ffmpegBuffer,
  probeDuration,
  probeSize,
  pickEncoder,
  h264Args,
  runEncode,
  SMOOTH_INPUT,
  evenScale,
  ffmpegVersion,
  fpsModeArgs,
  runFfmpeg,
  webpFps,
  probeMedia,
  parseProbe,
  planSync,
  vSync,
  aSync
};

export { ffmpegService };
