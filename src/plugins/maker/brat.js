// brat / bratvid: stiker teks gaya brat (ffmpeg, tanpa API). Opsi lewat --flag.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { ANIMS, FONTS, brat, bratvid } from "@/media/brat.js";

// Opsi bawaan per pengguna: `.brat set --warna merah --font impact`, `.brat reset`.
const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), "../../storage/data/brat");
const STYLE = ["color", "bg", "font", "anim", "speed", "blur", "last", "fps", "upper", "keepCase"];
const fileOf = sender => path.join(DIR, `${String(sender).replace(/\D/g, "") || "x"}.json`);
const loadPrefs = sender => {
  try {
    return JSON.parse(fs.readFileSync(fileOf(sender), "utf8"));
  } catch {
    return {};
  }
};
const savePrefs = (sender, v) => {
  fs.mkdirSync(DIR, { recursive: true });
  fs.writeFileSync(fileOf(sender), JSON.stringify(v));
};
const LABEL = { color: "warna", bg: "latar", font: "font", anim: "animasi", speed: "kecepatan", blur: "blur", last: "akhir", fps: "fps", upper: "kapital", keepCase: "asli" };
const show = v => (Object.keys(v).length ? Object.entries(v).map(([k, x]) => `--${LABEL[k] || k} ${x === true ? "" : x}`.trim()).join("  ") : "(bawaan: hitam di putih)");

const KEYS = {
  video: ["video", "vid", "anim", "animated", "gif", "v"],
  color: ["warna", "color", "colour", "c", "teks", "text"],
  bg: ["latar", "bg", "background", "b"],
  font: ["font", "f"],
  anim: ["animasi", "animation", "efek", "effect", "a"],
  speed: ["kecepatan", "speed", "s", "delay"],
  blur: ["blur"],
  last: ["akhir", "last", "barisakhir"],
  fps: ["fps"],
  upper: ["kapital", "upper", "caps"],
  keepCase: ["asli", "case", "keepcase"],
  pack: ["pack", "packname", "p"],
  author: ["author", "wm"],
  emojis: ["emoji", "emojis", "e"],
  simpan: ["simpan", "save"],
  help: ["help", "bantuan"]
};
const BOOL = new Set(["video", "upper", "keepCase", "help", "simpan"]);
const canon = k => Object.keys(KEYS).find(n => KEYS[n].includes(k));

/** Pisahkan `--flag nilai` / `--flag=nilai` / `--flag "nilai berspasi"` dari teks. */
function parseFlags(input = "") {
  const flags = {};
  const re = /--([a-zA-Z0-9_-]+)(?:[=\s]+("[^"]*"|'[^']*'|[^\s-][^\s]*|-?\d[^\s]*))?/g;
  const text = input.replace(re, (all, key, val) => {
    const name = canon(key.toLowerCase());
    if (!name) return all; // bukan flag brat: biarkan di teks
    if (BOOL.has(name)) {
      // flag tanpa nilai: kembalikan kata yang ikut tertangkap ke teks
      flags[name] = true;
      return val ? ` ${val}` : " ";
    }
    flags[name] = val ? val.replace(/^["']|["']$/g, "") : true;
    return " ";
  });
  return { flags, text: text.replace(/\s+/g, " ").trim() };
}

export default {
  name: "brat",
  aliases: ["sbrat", "bratvideo", "bratvid", "bratanim", "bratgif"],
  description: "Stiker teks gaya Brat: latar putih, teks hitam rata kiri-kanan, animasi per kata (ffmpeg)",
  category: "Maker",
  limit: true,
  example: "brat halo dunia --warna merah --latar kuning --font impact | bratvid halo dunia --anim fade",
  async execute({ sock, ctx, msg, app }) {
    const p = ctx.prefix || ".";
    const cmd = (ctx.command || ctx.cmd || "").toLowerCase();
    const raw = (ctx.query || ctx.args?.join(" ") || ctx.quoted?.text || "").trim();
    const { flags, text: clean } = parseFlags(raw);
    const sub = clean.split(/\s+/)[0].toLowerCase();
    if (sub === "reset" && !clean.includes(" ")) {
      savePrefs(ctx.sender, {});
      return ctx.ok("Opsi brat dikembalikan ke bawaan.");
    }
    if (sub === "set" || sub === "opsi" || flags.simpan) {
      const cur = loadPrefs(ctx.sender);
      for (const k of STYLE) if (flags[k] !== undefined) cur[k] = flags[k];
      if (flags.simpan) savePrefs(ctx.sender, cur);
      if (sub === "set" || sub === "opsi") {
        savePrefs(ctx.sender, cur);
        return ctx.reply(`–  *O P S I  B R A T  K A M U*\n\n${show(cur)}\n\nUbah: ${p}brat set --warna merah --latar putih\nHapus: ${p}brat reset`);
      }
    }
    const prefs = loadPrefs(ctx.sender);
    const clean2 = sub === "set" || sub === "opsi" ? "" : clean;
    const video = flags.video || ["bratvideo", "bratvid", "bratanim", "bratgif"].includes(cmd);
    const [main, pack, author] = clean2.split("|").map(s => s.trim());
    const text = main || clean2;
    if (!text || flags.help) {
      return ctx.reply(`–  *B R A T*

┌  ◦  *Statis* : ${p}brat <teks>
│  ◦  *Animasi* : ${p}bratvid <teks>
└  ◦  *Watermark* : ${p}brat <teks> | <pack> | <author>

–  *O P S I  ( --flag )*

┌  ◦  *--warna* : warna teks (hitam, merah, #ff0000)
│  ◦  *--latar* : warna latar (putih, kuning, #000, transparan)
│  ◦  *--font* : ${Object.keys(FONTS).slice(0, 8).join(", ")}, atau nama font terpasang
│  ◦  *--animasi* : ${ANIMS.join(" | ")}  (bratvid)
│  ◦  *--kecepatan* : detik per kata/huruf (mis. 0.3)
│  ◦  *--blur* : 0-6 (efek kabur ala brat asli)
│  ◦  *--akhir* : kiri (baris terakhir rata kiri)
│  ◦  *--video* : sama dengan bratvid
│  ◦  *--simpan* : jadikan opsi gaya ini bawaanmu
│  ◦  *${p}brat set --flag…* : simpan opsi bawaan  |  *${p}brat reset*
│  ◦  *--kapital* : HURUF BESAR   *--asli* : huruf sesuai ketikan
└  ◦  *--fps* : 8-30

Contoh: ${p}bratvid halo semua --animasi huruf --warna merah --latar hitam`);
    }
    if (text.length > 300) return ctx.fail("Teks terlalu panjang (maks 300 karakter).");
    try {
      await ctx.react("⏳");
      const meta = {
        packname: flags.pack || pack || app.config?.name || "Wudysoft Bot",
        author: flags.author || author || app.config?.author?.name || "Brat Maker",
        categories: flags.emojis ? String(flags.emojis).split(",") : ["🟩"]
      };
      const merged = { ...prefs, ...Object.fromEntries(Object.entries(flags).filter(([, v]) => v !== undefined)) };
      const val = k => (merged[k] === true && !["upper", "keepCase"].includes(k) ? undefined : merged[k]);
      const opts = Object.fromEntries(STYLE.map(k => [k, val(k)]));
      opts.meta = meta;
      const sticker = video ? await bratvid(text, opts) : await brat(text, opts);
      await ctx.send.to(ctx.id, { sticker }, { quoted: msg });
      await ctx.react("✅");
    } catch (e) {
      console.error("[brat]", e?.message || e);
      await ctx.react("❌");
      ctx.fail(`Brat gagal: ${e?.message || e}`);
    }
  }
};
