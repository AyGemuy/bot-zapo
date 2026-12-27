// Kartu PNG lokal tanpa API: ffmpeg lewat spawn, cadangan fluent-ffmpeg. Dipakai bila API kartu bot-zapo gagal.
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { existsSync, readdirSync } from "node:fs";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import axios from "axios";
import { getBinaries } from "@/media/ffmpeg.js";

const require = createRequire(import.meta.url);
const W = 1000,
  H = 400,
  AV = 240;
const TIMEOUT = 2e4;

let fontPath; // undefined = belum dicari, null = tidak ada
function findFont() {
  if (fontPath !== undefined) return fontPath;
  const known = [
    "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
    "/usr/share/fonts/dejavu/DejaVuSans.ttf",
    "/usr/share/fonts/TTF/DejaVuSans.ttf",
    "/system/fonts/Roboto-Regular.ttf",
    "/data/data/com.termux/files/usr/share/fonts/TTF/DejaVuSans.ttf",
    "/System/Library/Fonts/Supplemental/Arial.ttf",
    "C:\\Windows\\Fonts\\arial.ttf"
  ];
  fontPath = known.find(p => existsSync(p)) ?? null;
  if (!fontPath) {
    try {
      const all = readdirSync("/usr/share/fonts", { recursive: true }).map(String).filter(p => /\.(ttf|otf)$/i.test(p));
      const pick = all.find(p => /(regular|sans)[^/]*$/i.test(p)) ?? all[0];
      if (pick) fontPath = path.join("/usr/share/fonts", pick);
    } catch {}
  }
  return fontPath;
}

/** drawtext tidak bisa menggambar emoji → dibuang; baris tunggal, dipotong */
function clean(v, n) {
  const s = String(v ?? "")
    .replace(/(?![©®™])[\p{Extended_Pictographic}\u200d\ufe0f]/gu, "")
    .replace(/[*_~`]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  const a = [...s];
  return a.length > n ? a.slice(0, n - 1).join("") + "…" : s;
}

async function loadImage(src) {
  if (Buffer.isBuffer(src)) return src;
  if (!/^https?:\/\//i.test(String(src ?? ""))) return null;
  try {
    const r = await axios.get(src, { responseType: "arraybuffer", timeout: 4e3, maxContentLength: 8 * 1048576, __cardFallback: true });
    return Buffer.from(r.data);
  } catch {
    return null;
  }
}

function graph({ bg, av, texts }) {
  const chain = [];
  chain.push(
    bg
      ? `[0:v]scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},boxblur=6:2,drawbox=c=black@0.6:t=fill[b0]`
      : `[0:v]drawbox=c=0x7c5cff@0.18:x=0:y=0:w=360:h=${H}:t=fill[b0]`
  );
  const circle = `format=rgba,geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='if(lte(hypot(X-${AV / 2},Y-${AV / 2}),${AV / 2 - 1}),255,0)'`;
  chain.push(
    av
      ? `[1:v]scale=${AV}:${AV}:force_original_aspect_ratio=increase,crop=${AV}:${AV},${circle}[a0]`
      : `[1:v]${circle}[a0]`
  );
  const draws = [
    "drawbox=c=0x00d4ff:x=0:y=0:w=12:h=ih:t=fill",
    ...texts.map(
      t =>
        `drawtext=fontfile=font.ttf:textfile=${t.file}:expansion=none:fontsize=${t.size}:fontcolor=${t.color}:x=330:y=${t.y}`
    )
  ];
  chain.push(`[b0][a0]overlay=55:${(H - AV) / 2},${draws.join(",")}[out]`);
  return chain.join(";");
}

function viaSpawn(bin, inputs, filter, cwd) {
  const args = ["-hide_banner", "-nostdin", "-loglevel", "error", "-y"];
  for (const i of inputs) args.push(...i.options, "-i", i.source);
  args.push("-filter_complex", filter, "-map", "[out]", "-frames:v", "1", "out.png");
  return new Promise((resolve, reject) => {
    const ff = spawn(bin, args, { cwd, stdio: ["ignore", "ignore", "pipe"] });
    let err = "";
    const t = setTimeout(() => ff.kill("SIGKILL"), TIMEOUT);
    ff.stderr.on("data", d => (err = (err + d).slice(-600)));
    ff.on("error", e => (clearTimeout(t), reject(e)));
    ff.on("close", code => {
      clearTimeout(t);
      code === 0 ? resolve() : reject(new Error(`ffmpeg spawn gagal: ${err.trim() || code}`));
    });
  });
}

function viaFluent(bin, inputs, filter, cwd) {
  const fluent = require("fluent-ffmpeg");
  return new Promise((resolve, reject) => {
    const cmd = fluent({ cwd });
    if (bin && bin !== "ffmpeg") cmd.setFfmpegPath(bin);
    for (const i of inputs) {
      cmd.input(i.source);
      if (i.options.length) cmd.inputOptions(i.options);
    }
    const t = setTimeout(() => cmd.kill("SIGKILL"), TIMEOUT);
    cmd
      .complexFilter(filter)
      .outputOptions(["-map", "[out]", "-frames:v", "1"])
      .on("end", () => (clearTimeout(t), resolve()))
      .on("error", e => (clearTimeout(t), reject(e)))
      .save("out.png");
  });
}

/** { title, username, message, group, footer, avatar, background } → Buffer PNG 1000x400 */
async function renderCard(data = {}) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "card-"));
  try {
    const [bg, av] = await Promise.all([loadImage(data.background), loadImage(data.avatar)]);
    const font = findFont();
    if (font) await fs.copyFile(font, path.join(dir, "font.ttf"));
    const spec = [
      [data.title, 24, 34, "0x00d4ff", 70],
      [data.username, 26, 58, "white", 125],
      [data.message, 46, 26, "0xd7ddf5", 210],
      [data.group, 40, 24, "white", 275],
      [data.footer, 56, 18, "0x9aa4c7", 340]
    ];
    const texts = [];
    if (font)
      for (const [i, [value, max, size, color, y]] of spec.entries()) {
        const text = clean(value, max);
        if (!text) continue;
        await fs.writeFile(path.join(dir, `t${i}.txt`), text);
        texts.push({ file: `t${i}.txt`, size, color, y });
      }
    const bin = (await getBinaries()).ffmpeg;
    const attempt = async (useImages, useText) => {
      const inputs = [];
      for (const [buf, name, color, size] of [
        [useImages && bg, "bg.img", "0x0a0e1c", `${W}x${H}`],
        [useImages && av, "av.img", "0x3a3f66", `${AV}x${AV}`]
      ]) {
        if (buf) {
          await fs.writeFile(path.join(dir, name), buf);
          inputs.push({ source: name, options: [] });
        } else inputs.push({ source: `color=c=${color}:s=${size}`, options: ["-f", "lavfi"] });
      }
      const filter = graph({ bg: useImages && bg, av: useImages && av, texts: useText ? texts : [] });
      try {
        await viaSpawn(bin, inputs, filter, dir);
      } catch (e) {
        try {
          await viaFluent(bin, inputs, filter, dir);
        } catch {
          throw e;
        }
      }
      return fs.readFile(path.join(dir, "out.png"));
    };
    // gambar rusak / ffmpeg tanpa drawtext → tetap hasilkan kartu yang lebih sederhana
    let lastErr;
    for (const [img, txt] of [[true, true], [false, true], [true, false], [false, false]]) {
      try {
        return await attempt(img, txt);
      } catch (e) {
        lastErr = e;
      }
    }
    throw lastErr;
  } finally {
    await fs.rm(dir, { recursive: true, force: true }).catch(() => {});
  }
}

export { renderCard, findFont };
