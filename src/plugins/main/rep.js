// Reputasi antar-pengguna: .rep @user memberi +1 (sekali per 12 jam per pemberi). Papan peringkat: .reptop
import { saveDB } from "@/helper/utils/util.js";

const WAIT = 12 * 3600e3;
const badge = n => (n >= 100 ? "🏆 Legenda" : n >= 50 ? "💎 Dihormati" : n >= 20 ? "🌟 Terpercaya" : n >= 5 ? "🙂 Dikenal" : "🌱 Baru");

export default {
  name: "rep",
  aliases: ["reputasi", "reptop", "toprep"],
  description: "Beri reputasi +1 ke pengguna lain (12 jam sekali) · .reptop untuk peringkat",
  example: ".rep @user",
  category: "Main",
  cooldown: 3,
  async execute({ ctx }) {
    const users = (app.db.user ||= {});
    if (String(ctx.cmd).toLowerCase().includes("top")) {
      const top = Object.entries(users).filter(([, u]) => u.rep > 0).sort((a, b) => b[1].rep - a[1].rep).slice(0, 10);
      if (!top.length) return ctx.reply("Belum ada yang punya reputasi.");
      return ctx.reply("*Peringkat Reputasi*\n\n" + top.map(([j, u], i) => `${i + 1}. ${u.name || j.split("@")[0]} — *${u.rep}* ${badge(u.rep)}`).join("\n"));
    }
    const who = ctx.target();
    if (!who) {
      const me = users[ctx.sender];
      return ctx.reply(`Reputasimu: *${me?.rep ?? 0}* ${badge(me?.rep ?? 0)}\nBeri orang lain: .rep @user`);
    }
    if (who === ctx.sender) return ctx.fail("Tidak bisa memberi reputasi ke diri sendiri.");
    const me = db.user ? db.user(ctx.sender) : (users[ctx.sender] ||= {});
    const target = db.user ? db.user(who) : (users[who] ||= {});
    const left = (me.repAt ?? 0) + WAIT - Date.now();
    if (left > 0) return ctx.reply(`⏳ Kamu bisa memberi reputasi lagi dalam *${Math.floor(left / 3600e3)}j ${Math.ceil((left % 3600e3) / 60e3)}m*.`);
    me.repAt = Date.now();
    target.rep = (target.rep ?? 0) + 1;
    saveDB();
    return ctx.reply(`👍 @${who.split("@")[0]} mendapat +1 reputasi → *${target.rep}* ${badge(target.rep)}`, { mentions: [who] });
  }
};
