// Konversi satuan: panjang, massa, suhu, data, waktu, kecepatan, luas, volume.
const T = {
  panjang: { m: 1, km: 1e3, cm: 0.01, mm: 1e-3, mi: 1609.344, yd: 0.9144, ft: 0.3048, in: 0.0254, nmi: 1852 },
  massa: { kg: 1, g: 1e-3, mg: 1e-6, ton: 1e3, lb: 0.45359237, oz: 0.028349523 },
  data: { b: 1, kb: 1024, mb: 1024 ** 2, gb: 1024 ** 3, tb: 1024 ** 4, pb: 1024 ** 5 },
  waktu: { detik: 1, s: 1, menit: 60, jam: 3600, hari: 86400, minggu: 604800, bulan: 2629800, tahun: 31557600 },
  kecepatan: { "m/s": 1, "km/j": 1 / 3.6, "km/h": 1 / 3.6, mph: 0.44704, knot: 0.514444 },
  luas: { m2: 1, km2: 1e6, ha: 1e4, acre: 4046.8564, ft2: 0.09290304 },
  volume: { l: 1, ml: 1e-3, m3: 1e3, gal: 3.785411784, cup: 0.2365882365 }
};
const TEMP = new Set(["c", "f", "k"]);
const toC = (v, u) => (u === "c" ? v : u === "f" ? (v - 32) * 5 / 9 : v - 273.15);
const fromC = (v, u) => (u === "c" ? v : u === "f" ? v * 9 / 5 + 32 : v + 273.15);
const fmt = n => (Math.abs(n) >= 1e9 || (Math.abs(n) < 1e-4 && n !== 0) ? n.toExponential(4) : String(Number(n.toPrecision(10))));

export function convert(v, from, to) {
  from = from.toLowerCase();
  to = to.toLowerCase();
  if (TEMP.has(from) && TEMP.has(to)) return fromC(toC(v, from), to);
  for (const tbl of Object.values(T)) if (from in tbl && to in tbl) return (v * tbl[from]) / tbl[to];
  return null;
}

export default {
  name: "unit",
  aliases: ["konversi", "satuan", "convertunit"],
  description: "Konversi satuan: .unit 10 km mi · .unit 100 c f · .unit 2.5 gb mb · .unit list",
  example: ".unit 5 km mi",
  category: "Tools",
  async execute({ ctx }) {
    if (String(ctx.arg(0)).toLowerCase() === "list")
      return ctx.reply("*Satuan*\n" + Object.entries(T).map(([k, v]) => `• ${k}: ${Object.keys(v).join(", ")}`).join("\n") + "\n• suhu: c, f, k");
    const v = Number(String(ctx.arg(0)).replace(",", "."));
    const [from, to] = [ctx.arg(1), ctx.arg(2)];
    if (!Number.isFinite(v) || !from || !to) return ctx.usage(".unit <angka> <dari> <ke>   (daftar: .unit list)");
    const r = convert(v, from, to);
    if (r == null) return ctx.fail(`Satuan tidak cocok: ${from} → ${to}. Lihat .unit list`);
    return ctx.reply(`*${fmt(v)} ${from}* = *${fmt(r)} ${to}*`);
  }
};
