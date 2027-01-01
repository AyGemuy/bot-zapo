// Kemiripan teks 0..1 untuk saran perintah (.dym) dan pencocokan jawaban game.
// Utama: paket `similarity` (Dice coefficient atas bigram) bila terpasang.
// Cadangan: Levenshtein bawaan modul ini, jadi bot tetap jalan tanpa paket tambahan.
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

let pkg;
let pkgChecked = false;
/** Paket `similarity` (opsional). Dimuat sekali; null bila tidak terpasang. */
function similarityPkg() {
  if (pkgChecked) return pkg;
  pkgChecked = true;
  try {
    const mod = require("similarity");
    const fn = typeof mod === "function" ? mod : mod?.default;
    pkg = typeof fn === "function" ? fn : null;
  } catch {
    pkg = null;
  }
  return pkg;
}

/** Modul kemiripan yang sedang dipakai: "similarity" (paket) atau "levenshtein" (bawaan). */
function similarityProvider() {
  return similarityPkg() ? "similarity" : "levenshtein";
}

function distance(a, b) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++)
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length];
}

/** Kemiripan Levenshtein 0..1 (bawaan, selalu tersedia). */
function levenshtein(a, b, { sensitive = false } = {}) {
  let l = String(a || "");
  let r = String(b || "");
  if (!sensitive) {
    l = l.toLowerCase();
    r = r.toLowerCase();
  }
  const longest = Math.max(l.length, r.length);
  return longest === 0 ? 1 : (longest - distance(l, r)) / longest;
}

/** Dice bigram 0..1 lewat paket `similarity`; cadangan: bigram lokal. */
function dice(a, b, { sensitive = false } = {}) {
  let l = String(a || "");
  let r = String(b || "");
  if (!sensitive) {
    l = l.toLowerCase();
    r = r.toLowerCase();
  }
  if (!l || !r) return l === r ? 1 : 0;
  const fn = similarityPkg();
  if (fn) {
    try {
      return Math.max(0, Math.min(1, Number(fn(l, r)) || 0));
    } catch {}
  }
  return diceLocal(l, r);
}

/** Bigram cadangan (dipakai bila paket `similarity` tidak ada). */
function diceLocal(a, b) {
  if (a === b) return 1;
  if (a.length < 2 || b.length < 2) return a === b ? 1 : 0;
  const grams = new Map();
  for (let i = 0; i < a.length - 1; i++) {
    const g = a.slice(i, i + 2);
    grams.set(g, (grams.get(g) || 0) + 1);
  }
  let hit = 0;
  for (let i = 0; i < b.length - 1; i++) {
    const g = b.slice(i, i + 2);
    const n = grams.get(g) || 0;
    if (n > 0) {
      grams.set(g, n - 1);
      hit++;
    }
  }
  return (2 * hit) / (a.length - 1 + (b.length - 1));
}

/** Damerau-Levenshtein 0..1: seperti Levenshtein tapi huruf tertukar ("pign" → "ping") dihitung satu langkah. */
function damerau(a, b, { sensitive = false } = {}) {
  let l = String(a || "");
  let r = String(b || "");
  if (!sensitive) {
    l = l.toLowerCase();
    r = r.toLowerCase();
  }
  if (l === r) return 1;
  if (!l.length || !r.length) return 0;
  const rows = l.length + 1;
  const cols = r.length + 1;
  const d = Array.from({ length: rows }, (_, i) => {
    const row = new Array(cols).fill(0);
    row[0] = i;
    return row;
  });
  for (let j = 1; j < cols; j++) d[0][j] = j;
  for (let i = 1; i < rows; i++) {
    for (let j = 1; j < cols; j++) {
      const cost = l[i - 1] === r[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      // dua huruf bersebelahan tertukar = satu kesalahan
      if (i > 1 && j > 1 && l[i - 1] === r[j - 2] && l[i - 2] === r[j - 1])
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  const longest = Math.max(l.length, r.length);
  return (longest - d[rows - 1][cols - 1]) / longest;
}

/**
 * Skor gabungan untuk salah ketik: ambil yang tertinggi antara Damerau-Levenshtein dan Dice bigram.
 * Huruf salah/tertukar/terlewat ditangkap Damerau, potongan kata yang sama ditangkap Dice.
 */
function fuzzy(a, b, { sensitive = false, diceWeight = 1 } = {}) {
  const dl = damerau(a, b, { sensitive });
  const dc = dice(a, b, { sensitive });
  return Math.max(dl, Math.min(1, dc * diceWeight));
}

/** Bersihkan nama perintah: huruf kecil, hanya a-z0-9. */
function clean(text) {
  return String(text || "")
    .replaceAll(/[^a-z0-9]/gi, "")
    .toLowerCase();
}

/**
 * Saran perintah terdekat.
 * @param {string} input teks yang diketik
 * @param {Iterable<string>} targets daftar perintah/alias
 * @returns {{target:string, score:number}[]} urut dari paling mirip
 */
function best(input, targets, { min = 0.58, limit = 5, sameFirst = false, clean: doClean = true } = {}) {
  const source = doClean ? clean(input) : String(input || "").toLowerCase();
  if (!source) return [];
  const out = [];
  const seen = new Set();
  for (const raw of targets || []) {
    const target = String(raw || "");
    if (!target) continue;
    const cmp = doClean ? clean(target) : target.toLowerCase();
    if (!cmp || cmp.length < 2 || seen.has(cmp)) continue;
    if (sameFirst && source[0] !== cmp[0]) continue;
    const score = fuzzy(source, cmp);
    if (score < min || score >= 1) continue;
    seen.add(cmp);
    out.push({ target, score });
  }
  out.sort((x, y) => y.score - x.score || x.target.length - y.target.length);
  return out.slice(0, Math.max(1, limit));
}

export default levenshtein;
export { levenshtein, damerau, dice, diceLocal, fuzzy, best, clean, similarityProvider, distance };
