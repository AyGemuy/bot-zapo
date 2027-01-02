// Satu daftar gaya untuk seluruh bot (.tema / .gaya) dan untuk builder (.gaya("nexray")).
// Berkas ini sengaja tanpa import supaya bisa dipakai core/custom.js tanpa siklus.
// id: [label, garis, bentuk pesan, menu, huruf, airich]
export const PACKS = {
  unicode: ["Unicode", "classic", "unicode", "unicode", "normal"],
  bingkai: ["Bingkai Video", "classic", "kotak", "bingkai", "normal"],
  shizuku: ["Shizuku", "classic", "unicode", "shizuku", "normal"],
  legacyhd: ["Legacy HD", "classic", "unicode", "legacyhd", "normal"],
  polos: ["Tanpa gaya", "classic", "polos", "rapi", "normal"],
  pong: ["Pong (bawaan)", "classic", "pong", "kotak", "normal"],
  minimal: ["Minimal", "minimal", "plain", "minimal", "normal"],
  neon: ["Neon", "neon", "modern", "neon", "normal"],
  pro: ["Pro Modern", "classic", "pro", "pro", "normal"],
  neoxr: ["Neoxr", "neoxr", "card", "neoxr", "normal"],
  modern: ["Modern", "modern", "modern", "elegan", "normal"],
  arrow: ["Arrow", "arrow", "card", "pohon", "normal"],
  royal: ["Royal", "royal", "pong", "elegan", "smallcaps"],
  tech: ["Tech", "tech", "card", "terminal", "normal"],
  sakura: ["Sakura", "sakura", "sakura", "sakura", "normal"],
  welcome: ["Welcome", "modern", "welcome", "welcome", "normal"],
  sirkuit: ["Sirkuit (乂)", "sirkuit", "yz", "sirkuit", "normal"],
  daftar: ["Daftar ━━", "tech", "daftar", "daftar", "normal"],
  cabang: ["Cabang ࿎", "modern", "tree", "cabang", "normal"],
  nexray: ["Nexray", "classic", "nexray", "nexray", "normal"],
  kotak: ["Kotak ۞", "classic", "kotak", "kotak", "normal"],
  elegan: ["Elegan", "royal", "elegan", "elegan", "normal"],
  neonblok: ["Neon Blok", "neon", "neon", "neon", "normal"],
  bulat: ["Bulat", "modern", "bulat", "bulat", "normal"],
  bintang: ["Bintang", "stellar", "bintang", "bintang", "normal"],
  kutip: ["Kutip", "minimal", "kutip", "kutip", "normal"],
  terminal: ["Terminal", "terminal", "terminal", "terminal", "normal"],
  airich: ["AIRich penuh", "classic", "pong", "welcome", "normal", true]
};

/** pilihan teratas di .gaya */
export const QUICK = ["pro", "unicode", "shizuku", "legacyhd", "neoxr", "nexray", "bingkai", "polos"];

/** id paket atau id bentuk pesan → { frame, theme?, font? }; null bila tidak dikenal. */
export function resolveGaya(id, frames) {
  const pack = PACKS[id];
  if (pack) return { frame: pack[2], theme: pack[1], font: pack[4] };
  return Object.hasOwn(frames, id) ? { frame: id } : null;
}

// ── format WhatsApp: diterapkan per baris, spasi tepi di luar penanda ──
const wrap = mark => text =>
  String(text ?? "")
    .split("\n")
    .map(line => line.replace(/^(\s*)(.*?)(\s*)$/, (_, a, body, b) => (body ? `${a}${mark}${body}${mark}${b}` : line)))
    .join("\n");
const prefix = fn => text => String(text ?? "").split("\n").map(fn).join("\n");

export const fmt = {
  bold: wrap("*"),
  italic: wrap("_"),
  strike: wrap("~"),
  code: wrap("`"),
  mono: text => "```" + String(text ?? "") + "```",
  quote: prefix(l => `> ${l}`),
  list: items => [items].flat().map(x => `- ${x}`).join("\n"),
  numbered: items => [items].flat().map((x, i) => `${i + 1}. ${x}`).join("\n")
};
