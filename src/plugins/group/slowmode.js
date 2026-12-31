// Mode lambat: anggota hanya boleh kirim 1 pesan per N detik. Pelanggar dihapus pesannya (bot admin) / diberi tahu.
import { TtlMap } from "@/helper/ttlmap.js";
import { saveDB } from "@/helper/utils/util.js";

const last = new TtlMap({ max: 20000, ttl: 10 * 60e3 });

export default {
  name: "slowmode",
  aliases: ["modelambat", "slow"],
  description: "Batasi kecepatan chat anggota: .slowmode <detik|off>",
  example: ".slowmode 10",
  select: true,
  category: "Group",
  group: true,
  admin: true,
  async execute({ ctx }) {
    const g = (app.db.group[ctx.id] ||= {});
    const a = String(ctx.arg(0)).toLowerCase();
    if (!a) {
      const P = ctx.prefix || ".";
      return ctx.pickList("Slowmode", [], {
        body: `*Slowmode*\n\nStatus: *${g.slowmode ? `${g.slowmode} detik` : "mati"}*\nPilih jeda antar pesan anggota.`,
        button: "Pilih jeda",
        section: "Jeda",
        rows: [
          [5, "5 detik"], [10, "10 detik"], [30, "30 detik"],
          [60, "1 menit"], [300, "5 menit"]
        ].map(([v, t]) => ({ title: t, description: "Anggota hanya boleh kirim 1 pesan per " + t, id: `${P}slowmode ${v}` }))
          .concat([{ title: "Matikan", description: "Slowmode nonaktif", id: `${P}slowmode off` }])
      });
    }
    if (/^(off|mati|0)$/.test(a)) {
      g.slowmode = 0;
      saveDB();
      return ctx.ok("Slowmode dimatikan.");
    }
    const n = ctx.num(0, { min: 1, max: 3600, int: true });
    if (!n) return ctx.usage(".slowmode <detik 1-3600|off>");
    g.slowmode = n;
    saveDB();
    return ctx.ok(`Slowmode aktif: 1 pesan per *${n} detik* per anggota. Admin dikecualikan.`);
  },
  async before({ ctx, isOwner }) {
    if (!ctx.isGroup) return false;
    const n = app.db?.group?.[ctx.id]?.slowmode;
    if (!n || isOwner || ctx.isAdmin || ctx.fromMe) return false;
    const key = `${ctx.id}|${ctx.sender}`;
    const now = Date.now();
    const prev = last.get(key) ?? 0;
    if (now - prev < n * 1e3) {
      if (ctx.isBotAdmin) await ctx.delete().catch(() => {});
      return true;
    }
    last.set(key, now);
    return false;
  }
};
