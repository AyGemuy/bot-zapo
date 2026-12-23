// Keyword sentinel: bot mengirim DM ke kamu saat kata kunci disebut di grup tempat kamu menjadi anggota.
// .sentinel add <kata> · del <kata> · list · off
import { TtlMap } from "@/helper/ttlmap.js";
import { saveDB } from "@/helper/utils/util.js";

const quiet = new TtlMap({ max: 10000, ttl: 60e3 }); // 1 notifikasi / menit / (pengguna, grup)
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export default {
  name: "sentinel",
  aliases: ["pantau", "kata"],
  description: "Notifikasi DM saat kata kunci disebut di grup: .sentinel add <kata> | del <kata> | list",
  example: ".sentinel add diskon",
  category: "Main",
  async execute({ ctx }) {
    const u = (app.db.user[ctx.sender] ||= {});
    const w = (u.sentinel ||= []);
    const a = String(ctx.arg(0, "list")).toLowerCase();
    const word = (ctx.args ?? []).slice(1).join(" ").trim().toLowerCase();
    if (a === "add") {
      if (word.length < 3 || word.length > 40) return ctx.usage(".sentinel add <kata 3–40 huruf>");
      if (w.length >= 10) return ctx.fail("Maksimal 10 kata.");
      if (!w.includes(word)) w.push(word);
      saveDB();
      return ctx.ok(`Dipantau: *${word}*. Kamu dapat DM saat disebut di grup yang kamu ikuti bersama bot.`);
    }
    if (a === "del") {
      u.sentinel = w.filter(x => x !== word);
      saveDB();
      return ctx.ok("Dihapus.");
    }
    return ctx.reply(w.length ? "*Kata dipantau*\n" + w.map(x => `• ${x}`).join("\n") : "Belum ada. .sentinel add <kata>");
  },
  async before({ ctx, sock }) {
    if (!ctx.isGroup || ctx.fromMe) return false;
    const text = String(ctx.body || ctx.text || "").toLowerCase();
    if (text.length < 3 || text.startsWith(".")) return false;
    const meta = app.caches?.group?.get(ctx.id)?.data;
    const members = meta?.participants ? new Set(meta.participants.map(p => p.jid || p.phoneNumber || p.id)) : null;
    for (const [jid, u] of Object.entries(app.db.user ?? {})) {
      if (!u?.sentinel?.length || jid === ctx.sender) continue;
      if (members && !members.has(jid)) continue; // hanya grup tempat dia anggota (bila metadata tersedia)
      if (!members) continue; // tanpa data anggota: jangan bocorkan isi grup
      const hit = u.sentinel.find(k => new RegExp(`(^|[^\\p{L}\\p{N}])${esc(k)}($|[^\\p{L}\\p{N}])`, "u").test(text));
      if (!hit || quiet.has(`${jid}|${ctx.id}`)) continue;
      quiet.set(`${jid}|${ctx.id}`, 1);
      sock.sendMessage(jid, { text: `🔔 *Sentinel* “${hit}”\nGrup: ${meta?.subject || ctx.id}\n@${ctx.sender.split("@")[0]}: ${text.slice(0, 200)}`, mentions: [ctx.sender] }).catch(() => {});
    }
    return false;
  }
};
