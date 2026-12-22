// Jelaskan & hitung jadwal berikutnya dari ekspresi cron 5 kolom (menit jam tanggal bulan hari).
const RANGE = [[0, 59], [0, 23], [1, 31], [1, 12], [0, 6]];
const NAMES = ["menit", "jam", "tanggal", "bulan", "hari"];

function field(src, [lo, hi], idx) {
  const set = new Set();
  for (const part of src.split(",")) {
    const [rng, stepS] = part.split("/");
    const step = stepS ? Number(stepS) : 1;
    if (!Number.isInteger(step) || step < 1) throw new Error(`langkah salah di kolom ${NAMES[idx]}`);
    let a = lo, b = hi;
    if (rng !== "*") {
      const [x, y] = rng.split("-");
      a = Number(x);
      b = y === undefined ? (stepS ? hi : a) : Number(y);
    }
    if (idx === 4 && b === 7) b = 6;
    if (idx === 4 && a === 7) a = 0;
    if (!Number.isInteger(a) || !Number.isInteger(b) || a < lo || b > hi || a > b) throw new Error(`nilai salah di kolom ${NAMES[idx]}`);
    for (let v = a; v <= b; v += step) set.add(v);
  }
  return set;
}
export function parseCron(expr) {
  const p = expr.trim().split(/\s+/);
  if (p.length !== 5) throw new Error("harus 5 kolom: menit jam tanggal bulan hari");
  const f = p.map((s, i) => field(s, RANGE[i], i));
  return { f, domStar: p[2] === "*", dowStar: p[4] === "*" };
}
export function nextRuns(expr, n = 5, from = new Date()) {
  const { f, domStar, dowStar } = parseCron(expr);
  const out = [];
  const d = new Date(from);
  d.setSeconds(0, 0);
  for (let i = 0; i < 366 * 24 * 60 && out.length < n; i++) {
    d.setMinutes(d.getMinutes() + 1);
    const dom = f[2].has(d.getDate()), dow = f[4].has(d.getDay());
    const dayOk = domStar && dowStar ? true : domStar ? dow : dowStar ? dom : dom || dow;
    if (f[0].has(d.getMinutes()) && f[1].has(d.getHours()) && f[3].has(d.getMonth() + 1) && dayOk) out.push(new Date(d));
  }
  return out;
}

export default {
  name: "cron",
  aliases: ["cronjob", "jadwalcron"],
  description: "Hitung 5 jadwal berikutnya dari ekspresi cron: .cron */15 9-17 * * 1-5",
  example: ".cron 0 8 * * 1-5",
  category: "Tools",
  async execute({ ctx, query }) {
    if (!query.trim()) return ctx.usage(".cron <menit jam tanggal bulan hari>\nContoh: .cron */15 9-17 * * 1-5");
    try {
      const runs = nextRuns(query);
      if (!runs.length) return ctx.reply("Tidak ada jadwal dalam 1 tahun ke depan.");
      const fmt = new Intl.DateTimeFormat("id-ID", { dateStyle: "full", timeStyle: "short", timeZone: app.config?.timezone ?? "Asia/Makassar" });
      return ctx.reply(`*Cron* \`${query.trim()}\`\n\n` + runs.map((d, i) => `${i + 1}. ${fmt.format(d)}`).join("\n"));
    } catch (e) {
      return ctx.fail(`Ekspresi cron salah: ${e.message}`);
    }
  }
};
