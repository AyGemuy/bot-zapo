// Adu cepat mengetik: kalimat muncul, siapa pertama menyalin dengan akurat ≥ 90% menang (WPM dihitung).
import { TtlMap } from "@/helper/ttlmap.js";
import { gainExp, gainMoney } from "@/rpg/core.js";
import { saveDB } from "@/helper/utils/util.js";

const SENT = [
  "kucing hitam melompat ke atas pagar kayu yang tinggi",
  "pagi ini matahari bersinar terang di atas bukit hijau",
  "belajar sedikit setiap hari lebih baik daripada belajar banyak sekali saja",
  "bot whatsapp ini dibuat untuk membantu pekerjaan sehari hari",
  "ketekunan adalah kunci utama untuk mencapai tujuan yang besar",
  "hujan turun deras sehingga jalanan menjadi licin dan sepi",
  "kopi hangat dan buku bagus adalah teman terbaik di malam hari"
];
const races = new TtlMap({ max: 300, ttl: 90e3 });

export function accuracy(a, b) {
  const m = a.length, n = b.length;
  if (!m || !n) return 0;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return 1 - prev[n] / Math.max(m, n);
}

const again = (ctx, text, cmd, opts) =>
  ctx.send.cta(text, app.config?.footer || "", [{ name: "quick_reply", params: { display_text: "Main lagi", id: `${ctx.prefix || "."}${cmd}` } }], opts);

export default {
  name: "typerace",
  aliases: ["ketik", "adumengetik", "typing"],
  description: "Adu cepat mengetik kalimat; pemenang dapat hadiah: .typerace",
  example: ".typerace",
  category: "Game",
  cooldown: 5,
  async execute({ ctx }) {
    if (races.has(ctx.id)) return ctx.reply("Lomba masih berjalan! Salin kalimatnya.");
    const text = SENT[Math.floor(Math.random() * SENT.length)];
    races.set(ctx.id, { text, at: Date.now() + 3000 });
    await ctx.reply("⌨️ *TYPE RACE* — siap dalam 3 detik…");
    await new Promise(r => setTimeout(r, 3000));
    if (!races.has(ctx.id)) return;
    return ctx.reply(`Ketik kalimat ini secepatnya:\n\n*${text}*`);
  },
  async before({ ctx }) {
    const r = races.get(ctx.id);
    if (!r || Date.now() < r.at) return false;
    const typed = String(ctx.body ?? ctx.text ?? "").trim().toLowerCase();
    if (typed.length < 10 || accuracy(typed, r.text) < 0.9) return false;
    races.delete(ctx.id);
    const sec = (Date.now() - r.at) / 1e3;
    const wpm = Math.round(r.text.split(" ").length / (sec / 60));
    if (wpm > 220) return false; // mustahil: kemungkinan salin-tempel instan
    const u = app.db?.user?.[ctx.sender];
    let hadiah = "";
    if (u && wpm > (u.bestWpm ?? 0)) {
      if (u.bestWpm) hadiah = `\n📈 Rekor pribadi baru (sebelumnya ${u.bestWpm} WPM)`;
      u.bestWpm = wpm;
    }
    if (u) {
      const money = 200 + Math.min(800, wpm * 8);
      gainMoney(u, money);
      gainExp(u, 30);
      saveDB();
      hadiah += `\n+${money} uang · +30 exp`;
    }
    await again(ctx, `🏁 *@${ctx.sender.split("@")[0]} menang!*\n⏱️ ${sec.toFixed(1)} detik · *${wpm} WPM* · akurasi ${(accuracy(typed, r.text) * 100).toFixed(0)}%${hadiah}`, "typerace", { mentions: [ctx.sender] });
    return true;
  }
};
