// Bank pemain: simpan uang aman dari rampok, bunga 1%/jam (maks 24 jam menumpuk), kapasitas naik per level.
import { ensure } from "@/rpg/core.js";
import { saveDB } from "@/helper/utils/util.js";

const RATE = 0.01;
const cap = u => 5000 * u.level * (1 + (u.prestige ?? 0));

export function settle(u, now = Date.now()) {
  const b = (u.bank ||= { bal: 0, at: now });
  const hours = Math.min(24, Math.floor((now - b.at) / 3600e3));
  if (hours > 0 && b.bal > 0) b.bal = Math.min(cap(u), Math.floor(b.bal * (1 + RATE) ** hours));
  if (hours > 0) b.at += hours * 3600e3;
  if (b.bal === 0) b.at = now;
  return b;
}

export default {
  name: "bank",
  aliases: ["tabung", "deposit", "tarik-bank", "saldo"],
  description: "Bank: .bank · .bank deposit <jumlah|all> · .bank tarik <jumlah|all> (bunga 1%/jam)",
  example: ".bank deposit 5000",
  category: "RPG",
  cooldown: 3,
  async execute({ ctx }) {
    const u = app.db?.user?.[ctx.sender];
    if (!u) return ctx.fail("Data pemain belum ada.");
    ensure(u);
    const b = settle(u);
    const sub = String(ctx.arg(0)).toLowerCase();
    const amt = s => (/^(all|semua)$/i.test(s) ? Infinity : Math.floor(Number(String(s).replace(/[.,]/g, ""))));
    const fmt = n => n.toLocaleString("id-ID");
    if (/^(deposit|setor|simpan)$/.test(sub)) {
      let n = amt(ctx.arg(1));
      if (!n || n < 1) return ctx.usage(".bank deposit <jumlah|all>");
      n = Math.min(n, u.money, cap(u) - b.bal);
      if (n < 1) return ctx.fail(`Tidak bisa menyimpan (uang kosong atau kapasitas penuh ${fmt(cap(u))}).`);
      if (b.bal === 0) b.at = Date.now();
      u.money -= n;
      b.bal += n;
      saveDB();
      return ctx.ok(`Disimpan *${fmt(n)}*. Saldo bank: *${fmt(b.bal)}*`);
    }
    if (/^(tarik|withdraw|ambil)$/.test(sub)) {
      let n = amt(ctx.arg(1));
      if (!n || n < 1) return ctx.usage(".bank tarik <jumlah|all>");
      n = Math.min(n, b.bal);
      if (n < 1) return ctx.fail("Saldo bank kosong.");
      b.bal -= n;
      u.money += n;
      saveDB();
      return ctx.ok(`Ditarik *${fmt(n)}*. Sisa saldo bank: *${fmt(b.bal)}*`);
    }
    saveDB();
    return ctx.reply(`🏦 *Bank*\n\n*Saldo* : ${fmt(b.bal)}\n*Dompet* : ${fmt(u.money)}\n*Kapasitas* : ${fmt(cap(u))}\n*Bunga* : ${RATE * 100}%/jam\n\n.bank deposit <jumlah|all> · .bank tarik <jumlah|all>`);
  }
};
