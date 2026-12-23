// Time capsule: kirim pesan ke chat ini di waktu yang kamu tentukan (disimpan lokal, tahan restart)
import { all } from "@/services/capsule.js";
import { saveDB } from "@/helper/utils/util.js";

const UNIT = { s: 1e3, m: 6e4, h: 36e5, d: 864e5, w: 6048e5 };
/** "10m" "2h30m" "1d" atau "2026-12-31 23:59" (WIB) */
export function parseWhen(s) {
  s = String(s).trim();
  const abs = s.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})$/);
  if (abs) return Date.UTC(+abs[1], +abs[2] - 1, +abs[3], +abs[4], +abs[5]) - 7 * 36e5;
  const re = /(\d+)\s*([smhdw])/g;
  let t = 0, m, any = false;
  while ((m = re.exec(s))) {
    t += +m[1] * UNIT[m[2]];
    any = true;
  }
  return any ? Date.now() + t : null;
}

export default {
  name: "capsule",
  aliases: ["kapsul", "timecapsule", "pesanwaktu"],
  description: "Pesan terjadwal: .capsule <10m|2h|1d|2026-12-31 23:59> <pesan> · .capsule list · .capsule del <no>",
  example: ".capsule 1d Jangan lupa deadline!",
  category: "Main",
  cooldown: 5,
  async execute({ ctx, isOwner }) {
    const a0 = String(ctx.arg(0, "")).toLowerCase();
    const mine = () => all().filter(c => !c.sent && c.chat === ctx.id && (isOwner || c.by === ctx.sender));
    if (!a0 || a0 === "list") {
      const l = mine();
      if (!l.length) return ctx.reply("Tidak ada kapsul. Buat: .capsule 1d <pesan>");
      return ctx.reply("*Kapsul menunggu*\n\n" + l.map((c, i) => `${i + 1}. ${new Date(c.due + 7 * 36e5).toISOString().slice(0, 16).replace("T", " ")} WIB — ${c.text.slice(0, 60)}`).join("\n"));
    }
    if (a0 === "del" || a0 === "hapus") {
      const c = mine()[(+ctx.arg(1) || 0) - 1];
      if (!c) return ctx.fail("Nomor tidak valid (lihat .capsule list).");
      app.db.capsules = all().filter(x => x !== c);
      saveDB();
      return ctx.ok("Kapsul dihapus.");
    }
    // waktu bisa "2026-12-31 23:59" (2 token) atau "2h30m" (1 token)
    const t2 = `${ctx.arg(0)} ${ctx.arg(1, "")}`;
    let due = /^\d{4}-\d{2}-\d{2} /.test(t2) ? parseWhen(t2) : null, skip = 2;
    if (!due) {
      due = parseWhen(ctx.arg(0));
      skip = 1;
    }
    const text = (ctx.args ?? []).slice(skip).join(" ").trim() || ctx.quoted?.text || "";
    if (!due || !text) return ctx.usage(".capsule <10m|2h|1d|2026-12-31 23:59> <pesan>");
    if (due < Date.now() + 10e3) return ctx.fail("Waktu harus di masa depan.");
    if (due > Date.now() + 365 * 864e5) return ctx.fail("Maksimal 1 tahun.");
    if (mine().length >= 10 && !isOwner) return ctx.fail("Maksimal 10 kapsul aktif per chat.");
    all().push({ id: Date.now().toString(36), chat: ctx.id, by: ctx.sender, text: text.slice(0, 2000), at: Date.now(), due, sent: false });
    saveDB();
    return ctx.ok(`Kapsul tersimpan. Terkirim ${new Date(due + 7 * 36e5).toISOString().slice(0, 16).replace("T", " ")} WIB.`);
  }
};
