// Kemiripan teks 0..1 berbasis jarak Levenshtein (tanpa paket tambahan). Tidak peka huruf besar/kecil secara bawaan.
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

export default function similarity(a, b, { sensitive = false } = {}) {
  let l = String(a || "");
  let r = String(b || "");
  if (!sensitive) {
    l = l.toLowerCase();
    r = r.toLowerCase();
  }
  const longest = Math.max(l.length, r.length);
  return longest === 0 ? 1 : (longest - distance(l, r)) / longest;
}
