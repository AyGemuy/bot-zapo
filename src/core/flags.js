// Pengurai flag perintah bersama: "teks --kunci nilai --bool --k=v --j \"dua kata\"" → { flags, rest }.
// Pakai di plugin: import { parseFlags } from "@/core/flags.js";
//   const { flags, rest } = parseFlags(ctx.query, { alias: { url: ["link", "u"] } });
// Opsi: alias { kanonik: [nama...] } · raw true = nilai tetap string (tanpa konversi true/false/angka).
const RE = /(?<![\w-])--([a-zA-Z0-9_-]+)(?:[=\s]+("(?:\\"|[^"])*"|'(?:\\'|[^'])*'|(?!--)[^\s]+))?/g;

function unquote(v) {
  const q = v[0];
  return (q === '"' || q === "'") && v.at(-1) === q && v.length > 1 ? v.slice(1, -1) : v;
}

function coerce(v, raw) {
  if (raw) return v;
  if (v === "true") return true;
  if (v === "false") return false;
  if (v.trim() !== "" && !Number.isNaN(Number(v))) return Number(v);
  return v;
}

function parseFlags(input = "", { alias = {}, raw = false } = {}) {
  const names = {};
  for (const [canon, list] of Object.entries(alias))
    for (const n of [].concat(list)) names[String(n).toLowerCase()] = canon;
  const flags = {};
  const rest = String(input ?? "")
    .replace(RE, (_, key, val) => {
      const k = key.toLowerCase();
      flags[names[k] || k] = val === undefined ? true : coerce(unquote(val.trim()), raw);
      return "";
    })
    .trim();
  // rest = teks tanpa flag; text/cleanText/cleanPrompt = nama lain yang dipakai plugin lama
  return { flags, rest, text: rest, cleanText: rest, cleanPrompt: rest };
}

export { parseFlags };
