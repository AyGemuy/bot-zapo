// Wordle Indonesia: tebak kata 5 huruf dalam 6 percobaan. Tebakan cukup diketik biasa saat sesi aktif di chat itu.
import { TtlMap } from "@/helper/ttlmap.js";
import { gainExp, gainMoney } from "@/rpg/core.js";
import { saveDB } from "@/helper/utils/util.js";

const WORDS = `abjad acuan adegan agama ajaib akibat alasan amanat angsa antar arang aroma atlas bakso balon bambu bantu bapak barat basah batik batuk bebek bedak belut benar benih berat besar betul bibir bijak bocah bohong bosan bukti bulan bumbu cabai cahaya cakap cemas cerah cinta curam dadar damai dapur datang dekat dewan dingin dosen duduk dunia emosi gagah gajah galak garam gelas gigih gulai hadiah halus hantu harga hemat hijau honor hujan ikhlas indah ingat istri jalan jamur janda jarak jejak jeruk jilat jujur kabut kader kakak kalah kamus kapal karet kasur kawan kebun kecil kedai kelas kerja kopra kosong kudus kupas kurus lagak lampu lanjut lemah lemak lezat licin lompat luwes madu makan malam mampu manis marah masak mawar mimpi mobil mulia murah musim nanas nyata nyaman obeng odong paham pagar pahit pakaian pandai pantai pasar pelan pensil petir pisau pohon pulau pupuk rajin rakus ramai rapat rasul rawat rebus ringan roket rumah sabar sakit salju sapuan sarapan sawah sayur segar sekolah selai semut senyum sepatu serat sinar siram soket sopan subuh sukses sungai tabah tahan taman tanah tegas teguh tekan telur tempe tenang tepat terang tikus timba tinggi tomat tulis tunai ulang untuk upaya urusan utama vokal warna warga wajah yakin zaman zebra`
  .split(/\s+/)
  .filter(w => w.length === 5);
const games = new TtlMap({ max: 500, ttl: 15 * 60e3 });
const SQ = { g: "🟩", y: "🟨", x: "⬛" };

export function score(guess, answer) {
  const res = Array(5).fill("x");
  const left = answer.split("");
  for (let i = 0; i < 5; i++) if (guess[i] === answer[i]) { res[i] = "g"; left[i] = null; }
  for (let i = 0; i < 5; i++) {
    if (res[i] === "g") continue;
    const k = left.indexOf(guess[i]);
    if (k >= 0) { res[i] = "y"; left[k] = null; }
  }
  return res.join("");
}
const board = g => g.rows.map(r => `${[...r.s].map(c => SQ[c]).join("")}  ${r.w.toUpperCase()}`).join("\n");
const keys = g => {
  const st = {};
  for (const r of g.rows) [...r.w].forEach((c, i) => { const v = r.s[i]; if (v === "g" || (v === "y" && st[c] !== "g") || (v === "x" && !st[c])) st[c] = v; });
  const out = { g: [], y: [], x: [] };
  for (const [c, v] of Object.entries(st)) out[v].push(c.toUpperCase());
  return `🟩 ${out.g.sort().join(" ") || "-"}\n🟨 ${out.y.sort().join(" ") || "-"}\n⬛ ${out.x.sort().join(" ") || "-"}`;
};

const again = (ctx, text, cmd, opts) =>
  ctx.send.cta(text, app.config?.footer || "", [{ name: "quick_reply", params: { display_text: "Main lagi", id: `${ctx.prefix || "."}${cmd}` } }], opts);

export default {
  name: "wordle",
  aliases: ["tebakkata5", "katle"],
  description: "Tebak kata 5 huruf (6 percobaan): .wordle untuk mulai, lalu ketik tebakanmu · .wordle nyerah",
  example: ".wordle",
  category: "Game",
  group: false,
  async execute({ ctx }) {
    const cur = games.get(ctx.id);
    if (/^(nyerah|stop|menyerah)$/i.test(ctx.arg(0))) {
      if (!cur) return ctx.reply("Tidak ada permainan aktif.");
      games.delete(ctx.id);
      return ctx.reply(`🏳️ Menyerah. Jawabannya: *${cur.answer.toUpperCase()}*`);
    }
    if (cur) return ctx.reply(`Permainan sedang berjalan (${cur.rows.length}/6).\n\n${cur.rows.length ? board(cur) + "\n\n" + keys(cur) : "Ketik tebakan 5 huruf."}`);
    games.set(ctx.id, { answer: WORDS[Math.floor(Math.random() * WORDS.length)], rows: [], by: ctx.sender });
    return ctx.reply("🔤 *WORDLE ID*\nTebak kata 5 huruf dalam 6 percobaan.\n🟩 benar · 🟨 ada, posisi salah · ⬛ tidak ada\n\nKetik tebakanmu langsung di chat ini (tanpa titik). Menyerah: .wordle nyerah");
  },
  async before({ ctx }) {
    const g = games.get(ctx.id);
    if (!g) return false;
    const w = String(ctx.body ?? ctx.text ?? "").trim().toLowerCase();
    if (!/^[a-z]{5}$/.test(w)) return false;
    if (!WORDS.includes(w) && w !== g.answer) {
      await ctx.reply(`❔ *${w.toUpperCase()}* tidak ada di kamus permainan.`);
      return true;
    }
    g.rows.push({ w, s: score(w, g.answer) });
    games.set(ctx.id, g); // perpanjang TTL
    if (w === g.answer) {
      games.delete(ctx.id);
      const u = app.db?.user?.[ctx.sender];
      let bonus = "";
      if (u) {
        const exp = 40 + (6 - g.rows.length) * 20;
        const money = 300 + (6 - g.rows.length) * 200;
        gainExp(u, exp);
        gainMoney(u, money);
        saveDB();
        bonus = `\n+${exp} exp · +${money} uang`;
      }
      await again(ctx, `${board(g)}\n\n🎉 Benar dalam *${g.rows.length}/6*!${bonus}`, "wordle");
      return true;
    }
    if (g.rows.length >= 6) {
      games.delete(ctx.id);
      await again(ctx, `${board(g)}\n\n💀 Kalah. Jawabannya: *${g.answer.toUpperCase()}*`, "wordle");
      return true;
    }
    await ctx.reply(`${board(g)}\n\n${keys(g)}\nSisa percobaan: ${6 - g.rows.length}`);
    return true;
  }
};
