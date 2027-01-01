import { createRequire } from "node:module";
import { delay as zDelay } from "zapo-js";

const req = createRequire(import.meta.url);
// Muat modul berat hanya saat pertama dipakai (RSS lebih kecil saat boot): proxy ke require() yang ditunda.

// Label tipe pesan otomatis dari nama proto (tanpa daftar manual):
//   conversation / extendedTextMessage → "Text Message", imageMessage → "Image Message",
//   videoMessage → "Video Message", pollCreationMessageV3 → "Poll Creation Message", ptvMessage → "PTV Message"
const DROP = /^(extended|v\d+|extension|with|caption)$/i;

const ALIAS = { conversation: "text" };

// Pengurai flag perintah bersama: "teks --kunci nilai --bool --k=v --j \"dua kata\"" → { flags, rest }.
// Pakai di plugin: import { parseFlags } from "@/helper/utils/util.js";
//   const { flags, rest } = parseFlags(ctx.query, { alias: { url: ["link", "u"] } });
// Opsi: alias { kanonik: [nama...] } · raw true = nilai tetap string (tanpa konversi true/false/angka).
const RE = /(?<![\w-])--([a-zA-Z0-9_-]+)(?:[=\s]+("(?:\\"|[^"])*"|'(?:\\'|[^'])*'|(?!--)[^\s]+))?/g;

const RE_SINGLE =
  /(?<![\w-])--?([a-zA-Z][a-zA-Z0-9_-]*)(?:[=\s]+("(?:\\"|[^"])*"|'(?:\\'|[^'])*'|(?!-)[^\s]+))?/g;

// Penata teks keluar (tema + font + rapikan sintaks) yang dipakai bersama oleh jalur teks/caption (core/wa/send.js)
// dan pesan tombol (core/msg-builder.js). Modul terpisah agar tidak ada impor melingkar.
let styler = null;

function lazyRequire(name, pick) {
  let mod;
  function load() {
    return (mod ??= pick ? req(name)[pick] : req(name));
  }
  return new Proxy(function () {}, {
    get(_, k) {
      return k === "__esModule" ? false : Reflect.get(Object(load()), k);
    },
    apply(_, t, a) {
      return Reflect.apply(load(), t, a);
    },
    construct(_, a) {
      return Reflect.construct(load(), a);
    },
    has(_, k) {
      return k in Object(load());
    }
  });
}

function registerStyler(fn) {
  styler = typeof fn === "function" ? fn : null;
}

/** Rapikan spasi: buang spasi di ujung baris & baris kosong berlebih. Isi blok ``` tidak disentuh. */
function tidyText(text) {
  if (typeof text !== "string" || !text) return text;
  const out = text
    .split("```")
    .map((part, i) =>
      i % 2
        ? part
        : part
            .replace(/[ \t]+$/gm, "")
            .replace(/^(?: {4,}|\t+[ \t]*)/gm, "  ")
            .replace(/\t+/g, " ")
            .replace(/\n{3,}/g, "\n\n")
    )
    .join("```")
    .replace(/^(?:[ \t]*\r?\n)+/, "")
    .trimEnd();
  return out || text;
}

/** Tata teks dengan tema aktif. Aman: gagal / bukan string → teks asli. */
function styleOutgoing(text, opts) {
  text = tidyText(text);
  if (!styler || typeof text !== "string" || !text) return text;
  try {
    const out = styler(text, opts);
    return typeof out === "string" ? out : text;
  } catch {
    return text;
  }
}

function words(type) {
  const t = ALIAS[type] || type;
  return String(t)
    .replaceAll(/([a-z0-9])([A-Z])/g, "$1 $2")
    .split(/[\s_-]+/)
    .filter(w => w && !DROP.test(w));
}

function msgTypeLabel(type, { upper = false } = {}) {
  const raw = String(type || "").trim();
  if (!raw || raw === "unknown") return upper ? "MESSAGE" : "Message";
  const ws = words(raw).map(w =>
    w.length <= 3 && !/[aeiou]/i.test(w)
      ? w.toUpperCase()
      : w[0].toUpperCase() + w.slice(1).toLowerCase()
  );
  if (!/^message$/i.test(ws.at(-1) || "")) ws.push("Message");
  const out = ws.join(" ");
  return upper ? out.toUpperCase() : out;
}

function unquote(v) {
  const q = v[0];
  return (q === '"' || q === "'") && v.at(-1) === q && v.length > 1 ? v.slice(1, -1) : v;
}

function coerceBool(v) {
  return v === "true" ? true : v === "false" ? false : v;
}

function coerce(v, raw) {
  if (raw) return v;
  if (v === "true") return true;
  if (v === "false") return false;
  if (v.trim() !== "" && !Number.isNaN(Number(v))) return Number(v);
  return v;
}

/**
 * Urai flag `--nama nilai` / `--nama=nilai` dari teks perintah.
 * Opsi: alias { kanonik: ["a","b"] } · raw (nilai apa adanya) · numbers:false (angka tetap string) · keepCase (pertahankan huruf besar-kecil kunci)
 *       single (juga terima `-p nilai`) · values:false (flag tak mengambil nilai, selalu true).
 * Mengembalikan { flags, rest, text, cleanText, cleanPrompt, prompt } (rest = teks tanpa flag).
 */
function parseFlags(
  input = "",
  { alias = {}, raw = false, numbers = true, keepCase = false, single = false, values = true } = {}
) {
  const names = {};
  for (const [canon, list] of Object.entries(alias))
    for (const n of [list].flat()) names[String(n).toLowerCase()] = canon;
  const flags = {};
  const re = single ? RE_SINGLE : RE;
  const rest = String(input ?? "")
    .replaceAll(re, (_, key, val) => {
      const lower = key.toLowerCase();
      const name = names[lower] || (keepCase ? key : lower);
      if (val === undefined || !values) flags[name] = true;
      else {
        const v = unquote(val.trim());
        flags[name] = numbers ? coerce(v, raw) : raw ? v : coerceBool(v);
      }
      return "";
    })
    .trim();
  return { flags, rest, text: rest, cleanText: rest, cleanPrompt: rest, prompt: rest };
}

function saveDB() {
  if (app.db) db.write();
}

// bawaan zapo-js
const sleep = zDelay;

function formatNumber(num) {
  return typeof num === "number" ? num.toLocaleString("id-ID") : num || "0";
}

function escapeHtml(text) {
  return String(text ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function normalizeText(str) {
  return (str || "")
    .toLowerCase()
    .replaceAll(/[^\w\s]/gi, "")
    .replaceAll(/\s+/g, " ")
    .trim();
}

function formatTime(ms) {
  const seconds = Math.floor((ms / 1e3) % 60);
  const minutes = Math.floor((ms / (1e3 * 60)) % 60);
  const hours = Math.floor((ms / (1e3 * 60 * 60)) % 24);
  const days = Math.floor(ms / (1e3 * 60 * 60 * 24));
  const parts = [];
  if (days > 0) parts.push(`${days} Hari`);
  if (hours > 0) parts.push(`${hours} Jam`);
  if (minutes > 0) parts.push(`${minutes} Menit`);
  if (seconds > 0 || parts.length === 0) parts.push(`${seconds} Detik`);
  return parts.join(" ");
}

function parseDuration(str) {
  if (!str) return 0;
  const match = String(str)
    .trim()
    .match(/^(\d+(?:\.\d+)?)\s*(s|m|h|d|detik|menit|jam|hari)?$/i);
  if (!match) return 0;
  const val = parseFloat(match[1]);
  const unit = (match[2] || "m").toLowerCase();
  switch (unit) {
    case "s":
    case "detik":
      return Math.round(val * 1e3);
    case "m":
    case "menit":
      return Math.round(val * 60 * 1e3);
    case "h":
    case "jam":
      return Math.round(val * 60 * 60 * 1e3);
    case "d":
    case "hari":
      return Math.round(val * 24 * 60 * 60 * 1e3);
    default:
      return Math.round(val * 60 * 1e3);
  }
}

function getRankTitle(level) {
  if (level >= 100) return "🌟 Mythic Overlord";
  if (level >= 75) return "👑 Grandmaster";
  if (level >= 50) return "⚔️ Master";
  if (level >= 35) return "💎 Diamond Hero";
  if (level >= 20) return "🛡️ Platinum Knight";
  if (level >= 10) return "🥉 Gold Warrior";
  if (level >= 5) return "🥈 Silver Adventurer";
  return "🌱 Novice Traveler";
}

function formatSize(bytes) {
  if (!bytes || bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${(bytes / k ** i).toFixed(2)} ${sizes[i]}`;
}

export {
  lazyRequire,
  registerStyler,
  styleOutgoing,
  tidyText,
  msgTypeLabel,
  parseFlags,
  saveDB,
  sleep,
  formatNumber,
  escapeHtml,
  normalizeText,
  formatTime,
  parseDuration,
  getRankTitle,
  formatSize
};
