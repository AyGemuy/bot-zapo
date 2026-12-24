// Statistik aktivitas grup: jam tersibuk, hari tersibuk, total pesan, anggota teraktif. Direkam otomatis (before).
const HARI = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
const bar = (v, max, w = 10) => "█".repeat(max ? Math.round((v / max) * w) : 0).padEnd(w, "░");
const tz = () => app.config?.timezone ?? "Asia/Makassar";
const parts = ts => {
  const f = new Intl.DateTimeFormat("en-GB", { timeZone: tz(), hour: "2-digit", weekday: "short", hourCycle: "h23" }).formatToParts(ts);
  const hour = Number(f.find(p => p.type === "hour").value);
  const wd = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(f.find(p => p.type === "weekday").value);
  return { hour, wd };
};

export default {
  name: "gstats",
  aliases: ["statgrup", "aktivitas", "heatmap", "grupstat"],
  description: "Statistik aktivitas grup: jam & hari tersibuk, total pesan, anggota teraktif",
  example: ".gstats",
  category: "Group",
  group: true,
  cooldown: 10,
  async execute({ ctx }) {
    const s = app.db.group?.[ctx.id]?.stats;
    if (!s?.total) return ctx.reply("Belum ada data. Statistik mulai dicatat sejak plugin ini aktif.");
    const maxH = Math.max(...s.hours);
    const peak = s.hours.indexOf(maxH);
    const maxD = Math.max(...s.days);
    const top = Object.entries(s.users ?? {}).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const hours = s.hours
      .map((v, h) => [h, v])
      .filter(([, v]) => v)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .sort((a, b) => a[0] - b[0])
      .map(([h, v]) => `${String(h).padStart(2, "0")}:00 ${bar(v, maxH)} ${v}`)
      .join("\n");
    const days = s.days.map((v, d) => `${HARI[d]} ${bar(v, maxD, 8)} ${v}`).join("\n");
    const since = new Date(s.since).toLocaleDateString("id-ID");
    const topText = top.map(([j, n], i) => `${i + 1}. @${j.split("@")[0]} — ${n}`).join("\n");
    return ctx.respond(
      {
        title: "📊 Aktivitas Grup",
        fields: [
          ["Total pesan", `${s.total.toLocaleString("id-ID")} (sejak ${since})`],
          ["Jam tersibuk", `${String(peak).padStart(2, "0")}:00`]
        ],
        text: `*Jam ramai*\n${hours}\n\n*Per hari*\n${days}\n\n*Teraktif*\n${topText}`,
        tip: "Statistik direkam otomatis sejak plugin aktif."
      },
      { mentions: top.map(([j]) => j) }
    );
  },
  async before({ ctx }) {
    if (!ctx.isGroup || ctx.fromMe) return false;
    const g = (app.db.group ||= {})[ctx.id];
    if (!g) return false;
    const s = (g.stats ||= { since: Date.now(), total: 0, hours: Array(24).fill(0), days: Array(7).fill(0), users: {} });
    const { hour, wd } = parts(Date.now());
    s.total++;
    s.hours[hour]++;
    s.days[wd]++;
    s.users[ctx.sender] = (s.users[ctx.sender] ?? 0) + 1;
    if (Object.keys(s.users).length > 400) {
      const keep = Object.entries(s.users).sort((a, b) => b[1] - a[1]).slice(0, 300);
      s.users = Object.fromEntries(keep);
    }
    return false;
  }
};
