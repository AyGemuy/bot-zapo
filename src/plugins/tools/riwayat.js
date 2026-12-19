import * as vault from "@/db/vault.js";

const DAY = 864e5;
const TZ = "Asia/Jakarta";
const fmtDay = ms =>
  new Date(ms).toLocaleDateString("id-ID", {
    timeZone: TZ,
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric"
  });
const fmtTime = ms =>
  new Date(ms)
    .toLocaleTimeString("id-ID", {
      timeZone: TZ,
      hour12: false,
      hour: "2-digit",
      minute: "2-digit"
    })
    .replace(".", ":");
const clip = (s, n) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

export default {
  name: "riwayat",
  aliases: ["msglog", "pesanlog", "history", "edits"],
  description:
    "Riwayat pesan tersimpan, diurutkan menurut tanggal (cari, filter user/jenis/hari, riwayat edit)",
  category: "Tools",
  admin: true,
  example: ".riwayat --n 20 --hari 3 --user @tag --q halo",
  args: {
    usage:
      "riwayat [--n 10] [--page 1] [--hari 7] [--asc] [--edited] [--type image] [--q kata] [@user]"
  },
  async execute({ ctx }) {
    const {
      n,
      page,
      hari,
      asc,
      edited,
      type,
      q,
      _: rest
    } = ctx.flags({
      n: 10,
      page: 1,
      hari: 0,
      asc: false,
      edited: ctx.cmd === "edits",
      type: "",
      q: ""
    });
    const target = ctx.target({ self: false });
    const limit = Math.min(Math.max(1, n), 50);
    const opts = {
      chat: ctx.chat,
      sender: target ?? undefined,
      q: q || (target ? "" : rest),
      type: type || undefined,
      from: hari ? Date.now() - hari * DAY : undefined,
      order: asc ? "asc" : "desc",
      edited,
      limit,
      offset: (Math.max(1, page) - 1) * limit
    };
    const rows = vault.query(opts);
    if (!rows.length) return ctx.fail("Tidak ada pesan yang cocok di store.");

    const lines = [];
    let day = "";
    for (const r of rows) {
      const d = fmtDay(r.ts);
      if (d !== day) {
        day = d;
        lines.push(`\n*${d}*`);
      }
      const who = r.pushName || String(r.sender ?? "").split("@")[0];
      const body = r.text ? clip(r.text.replaceAll("\n", " "), 70) : `[${r.type}]`;
      lines.push(`${fmtTime(r.ts)} ${clip(who, 14)}: ${body}`);
      for (const e of r.edits)
        lines.push(`   ✎ sebelumnya (${fmtTime(e.at)}): ${clip(e.text || "-", 60)}`);
    }
    const foot = `Hal ${page} · ${rows.length} pesan · ${asc ? "terlama → terbaru" : "terbaru → terlama"}${rows.length === limit ? ` · lanjut: --page ${page + 1}` : ""}`;
    const title = edited ? "Riwayat Edit" : "Riwayat Pesan";
    try {
      return await ctx.send.card({
        title: `🕘 ${title}`,
        text: lines.join("\n").trim(),
        footer: foot
      });
    } catch (e) {
      console.error("[RIWAYAT] card gagal:", e);
      return ctx.answer(lines.join("\n").trim() + `\n_${foot}_`, { title });
    }
  }
};
