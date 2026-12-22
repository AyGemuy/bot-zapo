// Dagang antar pemain: .trade @user <item> <jumlah> <harga> → lawan menjawab .trade terima / .trade tolak (kedaluwarsa 2 menit).
import { TtlMap } from "@/helper/ttlmap.js";
import { add, ensure, findItem, has, itemInfo, take } from "@/rpg/core.js";
import { saveDB } from "@/helper/utils/util.js";

const offers = new TtlMap({ max: 500, ttl: 2 * 60e3 }); // kunci: jid pembeli

export default {
  name: "trade",
  aliases: ["dagang", "jual-ke", "tukar"],
  description: "Jual item ke pemain lain: .trade @user <item> <jumlah> <harga> · lawan: .trade terima | tolak",
  example: ".trade @user iron 5 3000",
  category: "RPG",
  cooldown: 3,
  async execute({ ctx }) {
    const me = app.db?.user?.[ctx.sender];
    if (!me) return ctx.fail("Data pemain belum ada.");
    ensure(me);
    const sub = String(ctx.arg(0)).toLowerCase();
    if (/^(terima|accept|ya)$/.test(sub) || /^(tolak|decline|batal|no)$/.test(sub)) {
      const o = offers.get(ctx.sender);
      if (!o) return ctx.fail("Tidak ada tawaran untukmu (atau sudah kedaluwarsa).");
      offers.delete(ctx.sender);
      if (/^(tolak|decline|batal|no)$/.test(sub)) return ctx.reply(`❌ Tawaran dari @${o.from.split("@")[0]} ditolak.`, { mentions: [o.from] });
      const seller = app.db.user[o.from];
      if (!seller) return ctx.fail("Penjual tidak ditemukan.");
      ensure(seller);
      const i = itemInfo(o.key);
      if (!has(seller, o.key, o.qty)) return ctx.fail("Penjual sudah tidak punya item itu.");
      if (me.money < o.price) return ctx.fail(`Uangmu kurang. Butuh *${o.price.toLocaleString("id-ID")}*.`);
      take(seller, o.key, o.qty);
      add(me, o.key, o.qty);
      me.money -= o.price;
      seller.money += o.price; // transaksi antar-pemain: tanpa pengali prestige agar tidak bisa di-farm
      saveDB();
      return ctx.reply(`🤝 *Transaksi berhasil*\n@${o.from.split("@")[0]} → @${ctx.sender.split("@")[0]}\n${i.emoji} ${i.name} ×${o.qty} seharga *${o.price.toLocaleString("id-ID")}*`, { mentions: [o.from, ctx.sender] });
    }
    const who = ctx.target();
    if (!who || who === ctx.sender) return ctx.usage(".trade @user <item> <jumlah> <harga>");
    const nums = ctx.args.filter(a => /^\d[\d.,]*$/.test(a)).map(a => Number(a.replace(/[.,]/g, "")));
    const word = ctx.args.filter(a => !/^@?\d[\d.,]*$/.test(a) && !a.startsWith("@")).join(" ");
    const key = findItem(word);
    const [qty, price] = nums.length >= 3 ? nums.slice(-2) : nums.length === 2 ? [nums[0], nums[1]] : [];
    if (!key || !qty || !Number.isFinite(price) || qty < 1 || price < 0) return ctx.usage(".trade @user <item> <jumlah> <harga>\nContoh: .trade @user iron 5 3000");
    if (!has(me, key, qty)) return ctx.fail("Item/jumlahmu tidak cukup. Lihat .inv");
    if (offers.has(who)) return ctx.fail("Pemain itu masih punya tawaran yang belum dijawab.");
    offers.set(who, { from: ctx.sender, key, qty, price });
    const i = itemInfo(key);
    return ctx.reply(`📦 @${ctx.sender.split("@")[0]} menawarkan ke @${who.split("@")[0]}:\n${i.emoji} *${i.name}* ×${qty} seharga *${price.toLocaleString("id-ID")}*\n\nBalas *.trade terima* atau *.trade tolak* (2 menit).`, { mentions: [ctx.sender, who] });
  }
};
