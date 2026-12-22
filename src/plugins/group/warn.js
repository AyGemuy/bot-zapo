// Sistem peringatan (warn) per grup: batas, alasan, kick otomatis saat mencapai batas.
import { saveDB } from "@/helper/utils/util.js";

const row = chat => {
  app.db.group ||= {};
  const g = (app.db.group[chat] ||= {});
  g.warns ||= {};
  g.warnLimit ||= 3;
  return g;
};
const num = j => String(j).split("@")[0];

export default {
  name: "warn",
  aliases: ["peringatan", "unwarn", "delwarn", "warnlist", "daftarwarn", "resetwarn", "warnlimit"],
  description: "Peringatan anggota: .warn @user [alasan] · .unwarn @user · .warnlist · .resetwarn @user · .warnlimit <n>",
  example: ".warn @user spam link",
  category: "Group",
  group: true,
  admin: true,
  cooldown: 2,
  async execute({ ctx, command, query, sock }) {
    const g = row(ctx.id);
    const cmd = String(ctx.cmd ?? command?.name ?? "warn").toLowerCase();
    if (/^(warnlist|daftarwarn)$/.test(cmd)) {
      const list = Object.entries(g.warns).filter(([, w]) => w.n > 0);
      if (!list.length) return ctx.reply("✅ Tidak ada anggota yang sedang diperingatkan.");
      const text = list
        .sort((a, b) => b[1].n - a[1].n)
        .map(([j, w], i) => `${i + 1}. @${num(j)} — *${w.n}/${g.warnLimit}*${w.reasons?.at(-1) ? `\n   ↳ ${w.reasons.at(-1)}` : ""}`)
        .join("\n");
      return ctx.reply(`*Daftar Peringatan*\n\n${text}`, { mentions: list.map(([j]) => j) });
    }
    if (cmd === "warnlimit") {
      const n = ctx.num(0, { min: 1, max: 20, int: true });
      if (n == null) return ctx.reply(`Batas saat ini: *${g.warnLimit}*. Ubah: .warnlimit <1-20>`);
      g.warnLimit = n;
      saveDB();
      return ctx.ok(`Batas peringatan diatur ke *${n}*.`);
    }
    const who = ctx.target();
    if (!who) return ctx.usage("Tandai/balas anggota.\nContoh: .warn @user alasan");
    if (/^(resetwarn)$/.test(cmd)) {
      delete g.warns[who];
      saveDB();
      return ctx.ok(`Peringatan @${num(who)} direset.`, { mentions: [who] });
    }
    const w = (g.warns[who] ||= { n: 0, reasons: [], at: 0 });
    if (/^(unwarn|delwarn)$/.test(cmd)) {
      w.n = Math.max(0, w.n - 1);
      w.reasons.pop();
      saveDB();
      return ctx.ok(`Peringatan @${num(who)} dikurangi → *${w.n}/${g.warnLimit}*`, { mentions: [who] });
    }
    const reason = query.replace(/@\d+|\d{8,}/g, "").trim() || "Tanpa alasan";
    w.n += 1;
    w.at = Date.now();
    w.reasons.push(reason.slice(0, 120));
    w.reasons = w.reasons.slice(-5);
    if (w.n >= g.warnLimit) {
      delete g.warns[who];
      saveDB();
      if (ctx.isBotAdmin) {
        await sock.groupParticipantsUpdate(ctx.id, [who], "remove").catch(() => {});
        return ctx.reply(`🚫 @${num(who)} mencapai batas peringatan (*${g.warnLimit}*) dan dikeluarkan.\nAlasan terakhir: ${reason}`, { mentions: [who] });
      }
      return ctx.reply(`🚫 @${num(who)} mencapai batas peringatan (*${g.warnLimit}*). Jadikan bot admin agar bisa otomatis dikeluarkan.`, { mentions: [who] });
    }
    saveDB();
    return ctx.reply(`⚠️ @${num(who)} diperingatkan *${w.n}/${g.warnLimit}*\nAlasan: ${reason}`, { mentions: [who] });
  }
};
