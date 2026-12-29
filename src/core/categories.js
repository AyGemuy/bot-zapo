// Kategori perintah diambil APA ADANYA dari plugin (`category` atau `tags[0]`), tanpa daftar tetap.
// Kategori baru otomatis muncul di menu; yang dikosongkan masuk "Tidak Diketahui".
const UNKNOWN = "Tidak Diketahui";

function detectCategory(declared) {
  const raw = String(Array.isArray(declared) ? (declared[0] ?? "") : (declared ?? ""))
    .replace(/\s+/g, " ")
    .trim();
  return raw ? raw[0].toUpperCase() + raw.slice(1) : UNKNOWN;
}

/**
 * Kelompokkan & urutkan otomatis: "tools"/"Tools" jadi satu (penulisan dengan huruf besar terbanyak dipakai),
 * kategori dan perintah diurutkan A-Z, "Tidak Diketahui" paling bawah.
 */
function groupByCategory(commands) {
  const groups = new Map(); // huruf kecil -> { label, list }
  const caps = s => s.replace(/[^\p{Lu}]/gu, "").length;
  for (const cmd of commands) {
    const label = cmd.category || UNKNOWN;
    const key = label.toLowerCase();
    const g = groups.get(key) ?? groups.set(key, { label, list: [] }).get(key);
    if (caps(label) > caps(g.label)) g.label = label;
    g.list.push(cmd);
  }
  const rank = g => (g.label === UNKNOWN ? 1 : 0);
  return Object.fromEntries(
    [...groups.values()]
      .sort((a, b) => rank(a) - rank(b) || a.label.localeCompare(b.label))
      .map(g => [g.label, g.list.sort((a, b) => String(a.name).localeCompare(String(b.name)))])
  );
}

export { UNKNOWN, detectCategory, groupByCategory };
