import * as vault from "@/db/vault.js";

const DAY = 864e5;
const num = j =>
  String(j ?? "")
    .split("@")[0]
    .split(":")[0];
const ago = ms => {
  const d = Math.floor(ms / DAY);
  if (d >= 1) return `${d} hari lalu`;
  const h = Math.floor(ms / 36e5);
  return h >= 1 ? `${h} jam lalu` : "baru saja";
};

export default {
  name: "sider",
  aliases: ["lurker", "inaktif", "silentreader", "diam"],
  description: "Daftar member grup yang diam (sider): belum pernah chat atau lama tidak chat",
  category: "Group",
  group: true,
  admin: true,
  example: ".sider --hari 14 --tag",
  args: { usage: "sider [--hari 7] [--top 40] [--never] [--tag]" },
  async execute({ ctx, app }) {
    const { hari, top, never, tag } = ctx.flags({ hari: 7, top: 40, never: false, tag: false });
    const days = Math.max(1, hari);
    const now = Date.now();
    const bot = num(ctx.botId);
    const users = app.db?.user ?? {};
    // waktu chat terakhir: db (lastChat, dicatat tiap pesan grup) digabung store pesan agar riwayat lama ikut terhitung
    const stored = new Map(vault.activity(ctx.chat).map(a => [a.sender, a]));

    const rows = [];
    let active = 0;
    for (const p of ctx.participants ?? []) {
      const jid = p.phoneNumber || p.jid || p.id;
      const n = num(jid);
      if (!n || n === bot) continue;
      const u = users[`${n}@s.whatsapp.net`];
      const st = stored.get(n);
      const last = Math.max(u?.lastChat?.[ctx.chat] ?? 0, st?.last ?? 0);
      const count = Math.max(u?.chatCount?.[ctx.chat] ?? 0, st?.count ?? 0);
      if (last && now - last <= days * DAY) {
        active++;
        continue;
      }
      if (never && (last || count)) continue;
      rows.push({ jid: `${n}@s.whatsapp.net`, n, last, count, admin: Boolean(p.isAdmin) });
    }
    // urut: yang belum pernah chat dulu, lalu yang paling lama diam
    rows.sort((a, b) => (a.last || -1) - (b.last || -1) || a.n.localeCompare(b.n));
    const shown = rows.slice(0, Math.max(1, top));
    if (!rows.length)
      return ctx.ok(`Tidak ada sider: semua member chat dalam ${days} hari terakhir.`);

    const lines = shown.map(
      (r, i) =>
        `${String(i + 1).padStart(2)}. @${r.n}${r.admin ? " 👑" : ""} — ${
          r.last ? `${ago(now - r.last)} · ${r.count} pesan` : "belum pernah terlihat chat"
        }`
    );
    const head = [
      `Sider (> ${days} hari): *${rows.length}* · Aktif: *${active}* · Total: *${rows.length + active}*`,
      ...(rows.length > shown.length ? [`Menampilkan ${shown.length} teratas.`] : []),
      "_Data dihitung sejak bot memantau grup ini._"
    ];
    return ctx.reply([...head, "", ...lines].join("\n"), {
      mentions: tag ? shown.map(r => r.jid) : []
    });
  }
};
