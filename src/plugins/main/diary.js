// Presence diary (whitelist): catat jam online kontak yang kamu daftarkan, lalu prediksi jam aktifnya. Khusus owner.
import * as pd from "@/services/presence.js";
import { richReport } from "@/ui/rich-info.js";

const bar = (v, max) => "▁▂▃▄▅▆▇█"[Math.min(7, Math.floor((v / (max || 1)) * 7.99))];
const hh = h => String(h).padStart(2, "0");

export default {
  name: "diary",
  aliases: ["presencediary", "jamaktif"],
  description: "Diary jam aktif kontak (owner): .diary add @user | del @user | list | <@user/nomor>",
  example: ".diary add @user",
  category: "Owner",
  owner: true,
  async execute({ ctx, sock }) {
    const sub = String(ctx.arg(0, "list")).toLowerCase();
    const who = () => ctx.target() || (/^\d{6,}$/.test(ctx.arg(1, "")) ? `${ctx.arg(1)}@s.whatsapp.net` : null);
    if (sub === "add") {
      const j = who();
      if (!j) return ctx.usage(".diary add @user");
      pd.add(j, sock);
      return ctx.ok(`@${j.split("@")[0]} ditambahkan. Data terkumpul seiring waktu (WIB).`);
    }
    if (sub === "del" || sub === "hapus") {
      const j = who();
      if (!j) return ctx.usage(".diary del @user");
      return pd.remove(j) ? ctx.ok("Dihapus.") : ctx.fail("Tidak ada di whitelist.");
    }
    if (sub === "list") {
      const l = pd.list();
      if (!l.length) return ctx.reply("Whitelist kosong. .diary add @user");
      const rows = [["Nomor", "Sampel"], ...l.map(([j, e]) => [j.split("@")[0], `${e.n} sampel`])];
      const sent = await richReport(ctx, { title: "📔 Diary aktif", tables: [rows], tip: "Detail: .diary @user · Hapus: .diary del @user" });
      if (sent) return sent;
      return ctx.reply("*Diary aktif*\n\n" + l.map(([j, e]) => `▸ ${j.split("@")[0]} — ${e.n} sampel`).join("\n"));
    }
    const j = ctx.target() || (/^\d{6,}$/.test(sub) ? `${sub}@s.whatsapp.net` : null);
    const e = j && pd.get(j);
    if (!e) return ctx.usage(".diary add @user | .diary list | .diary @user");
    const max = Math.max(...e.h);
    const p = pd.predict(e);
    const text =
      `_${e.n} sampel (WIB)_\n00 ${e.h.map(v => bar(v, max)).join("")} 23\n\n` +
      (p ? `Biasanya aktif jam *${p.hours.map(h => `${hh(h)}:00`).join(", ")}*, paling ramai hari *${p.day}* (keyakinan ${p.conf}%).` : "Data belum cukup (min. 5 sampel).");
    const sent = await richReport(ctx, { title: `📔 Diary @${j.split("@")[0]}`, text, tip: "Jam aktif diperkirakan dari kebiasaan online." });
    if (sent) return sent;
    return ctx.reply(`*Diary @${j.split("@")[0]}*\n${text}`);
  }
};
