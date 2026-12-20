import { gameUi } from "@/render/templates/gameui/index.js";
import { renderHtml } from "@/render/index.js";
const SHOP_ITEMS = {
  spice: { name: "Rempah Dapur", category: "nature", emoji: "🧂", price: 400, sell: 120, desc: "Bahan masak (.cook)." },
  water_jug: { name: "Kendi Air", category: "nature", emoji: "🏺", price: 600, sell: 180, desc: "Bahan masak & minum." },
  strawberry: { name: "Stroberi", category: "fruit", emoji: "🍓", price: 300, sell: 90, desc: "Buah segar (.cook)." },
  banana: { name: "Pisang", category: "fruit", emoji: "🍌", price: 250, sell: 75, desc: "Buah segar (.cook)." },
  grape: { name: "Anggur", category: "fruit", emoji: "🍇", price: 350, sell: 100, desc: "Buah segar (.cook)." },
  apple: { name: "Apel", category: "fruit", emoji: "🍎", price: 250, sell: 75, desc: "Buah segar (.cook)." },
  orange: { name: "Jeruk", category: "fruit", emoji: "🍊", price: 250, sell: 75, desc: "Buah segar (.cook)." },
  carrot: { name: "Wortel", category: "vegetable", emoji: "🥕", price: 200, sell: 60, desc: "Sayur segar (.cook)." },
  potato: { name: "Kentang", category: "vegetable", emoji: "🥔", price: 200, sell: 60, desc: "Sayur segar (.cook)." },
  tomato: { name: "Tomat", category: "vegetable", emoji: "🍅", price: 220, sell: 65, desc: "Sayur segar (.cook)." },
  corn: { name: "Jagung", category: "vegetable", emoji: "🌽", price: 220, sell: 65, desc: "Sayur segar (.cook)." },
  bait: {
    name: "Umpan Cacing",
    category: "nature",
    emoji: "🪱",
    price: 200,
    sell: 50,
    desc: "Umpan mancing & pakan pet."
  },
  water: {
    name: "Air Mineral",
    category: "drink",
    emoji: "💧",
    price: 100,
    sell: 30,
    desc: "Bahan masak & pemulih 15 HP."
  },
  juice: {
    name: "Jus Buah Segar",
    category: "drink",
    emoji: "🧃",
    price: 500,
    sell: 150,
    desc: "Pemulih 30 HP & 10 MP."
  },
  herbal_tea: {
    name: "Teh Herbal",
    category: "drink",
    emoji: "🍵",
    price: 800,
    sell: 250,
    desc: "Pemulih 50 HP & 25 MP."
  },
  mana_potion: {
    name: "Mana Potion",
    category: "drink",
    emoji: "🧪",
    price: 2e3,
    sell: 600,
    desc: "Pemulih instan 80 Mana."
  },
  elixir: {
    name: "Elixir Suci",
    category: "drink",
    emoji: "✨",
    price: 5e3,
    sell: 1500,
    desc: "Pemulih 200 HP & 100 MP."
  },
  bread: {
    name: "Roti Gandum",
    category: "food",
    emoji: "🍞",
    price: 300,
    sell: 80,
    desc: "Ransum darurat +20 HP."
  },
  rice: {
    name: "Nasi Putih",
    category: "food",
    emoji: "🍚",
    price: 400,
    sell: 100,
    desc: "Makanan pokok +40 HP."
  },
  pickaxe_iron: {
    name: "Iron Pickaxe",
    category: "tools",
    emoji: "⛏️",
    price: 5e3,
    sell: 1500,
    desc: "+50% Hasil Tambang di Gua."
  },
  pickaxe_diamond: {
    name: "Diamond Pickaxe",
    category: "tools",
    emoji: "💎⛏️",
    price: 2e4,
    sell: 6e3,
    desc: "+120% Hasil Tambang Langka."
  },
  rod_wood: {
    name: "Wood Fishing Rod",
    category: "tools",
    emoji: "🎣",
    price: 3e3,
    sell: 900,
    desc: "+40% Peluang Ikan Sungai."
  },
  rod_premium: {
    name: "Titanium Fishing Rod",
    category: "tools",
    emoji: "🎣✨",
    price: 15e3,
    sell: 4500,
    desc: "+100% Peluang Ikan Langka."
  },
  sword_stone: {
    name: "Stone Sword",
    category: "weapon",
    emoji: "🗡️",
    price: 3e3,
    sell: 800,
    desc: "+8 ATK Tempur Dasar."
  },
  sword_iron: {
    name: "Iron Sword",
    category: "weapon",
    emoji: "⚔️",
    price: 8e3,
    sell: 2400,
    desc: "+18 ATK Tempur Standar."
  },
  sword_diamond: {
    name: "Diamond Sword",
    category: "weapon",
    emoji: "💠",
    price: 25e3,
    sell: 7500,
    desc: "+35 ATK Tempur Tinggi."
  },
  sword_light: {
    name: "Holy Light Blade",
    category: "weapon",
    emoji: "☀️",
    price: 6e4,
    sell: 18e3,
    desc: "+60 ATK Cahaya Suci."
  },
  sword_dark: {
    name: "Dark Abyss Blade",
    category: "weapon",
    emoji: "🌑",
    price: 8e4,
    sell: 24e3,
    desc: "+85 ATK Daya Rusak Masif."
  },
  armor_leather: {
    name: "Leather Armor",
    category: "armor",
    emoji: "🟤",
    price: 4e3,
    sell: 1200,
    desc: "+6 DEF Pertahanan Ringan."
  },
  armor_iron: {
    name: "Iron Plate Armor",
    category: "armor",
    emoji: "🔩",
    price: 12e3,
    sell: 3600,
    desc: "+15 DEF Pelindung Baja."
  },
  armor_crystal: {
    name: "Crystal Aegis",
    category: "armor",
    emoji: "🔮🛡️",
    price: 35e3,
    sell: 10500,
    desc: "+32 DEF Pertahanan Magis."
  }
};

function generateShopHTML(data) {
  const { playerName, type, item, qty, totalPrice, balance, statusText } = data;
  const isBuy = type === "BUY";
  const isSell = type === "SELL";
  const featured = Object.values(SHOP_ITEMS)
    .filter(i => i.price)
    .slice(0, 18)
    .map((i, n) => ({ icon: i.emoji, name: i.name.length > 14 ? i.name.slice(0, 13) + "…" : i.name, price: i.price, rare: n % 5 === 4 ? 2 : 0 }));
  const receipt = item
    ? gameUi.list([
        {
          icon: item.emoji,
          name: `${isBuy ? "Beli" : isSell ? "Jual" : "Transaksi"} ${item.name}`,
          desc: `${qty || 1} pcs • ${statusText || "Transaksi tunai aman"}`,
          value: `${isBuy ? "-" : "+"}Rp ${(totalPrice || 0).toLocaleString("id-ID")}`
        }
      ])
    : "";
  return gameUi.frame({
    theme: "wood",
    title: "Toko Saudagar",
    sub: `Pelanggan: ${playerName}`,
    tabs: [
      { name: "BELI", sub: ".beli <item> <jml>", on: isBuy || !isSell },
      { name: "JUAL", sub: ".shop sell", on: isSell },
      { name: "TAS", sub: ".inv" },
      { name: "PASAR", sub: ".market" }
    ],
    content: `${receipt}${receipt ? '<div style="height:12px"></div>' : ""}${gameUi.grid(featured, { cols: 6, minRows: 2 })}`,
    gold: balance
  });
}
function renderHtmlToImage(html) {
  return renderHtml(html);
}
async function handleShopAction(sock, ctx, msg, sender, rawText) {
  db.ensureUser(sender, ctx?.pushName);
  const user = app.db.user[sender];
  const parts = rawText.split(/\s+/);
  const action = (parts[0] || "").toLowerCase().replace(/^[.#/!]/, "");
  const itemKey = (parts[1] || "").toLowerCase();
  const qty = parts[2]?.toLowerCase() === "all" ? "all" : Math.max(1, parseInt(parts[2]) || 1);
  const prefix = ctx.prefix || ".";
  const userName = ctx.pushName || sender.split("@")[0];
  if (action === "jual" || action === "sell") {
    if (!SHOP_ITEMS[itemKey]) return ctx.fail(`Barang *${itemKey}* tidak dapat dijual ke toko.`);
    const item = SHOP_ITEMS[itemKey];
    const inv = user.inventory?.[item.category];
    const owned = inv?.[itemKey] || 0;
    const finalQty = qty === "all" ? owned : qty;
    if (finalQty <= 0 || owned < finalQty) {
      return ctx.fail(
        `Persediaan di tas tidak mencukupi!\nBarang: *${item.name}*\nButuh: ${finalQty}x (Milikmu: ${owned}x).`
      );
    }
    inv[itemKey] -= finalQty;
    const totalSell = item.sell * finalQty;
    user.money = (Number(user.money) || 0) + totalSell;
    db.write(app.db);
    await ctx.react("💰");
    const html = generateShopHTML({
      playerName: userName,
      type: "SELL",
      item,
      qty: finalQty,
      totalPrice: totalSell,
      balance: user.money,
      statusText: "BARANG DITERIMA SAUDAGAR KERAJAAN"
    });
    const { buffer } = await renderHtmlToImage(html);
    const buttons = [
      {
        name: "quick_reply",
        buttonParamsJson: JSON.stringify({
          display_text: "🏪 Belanja Lagi",
          id: `${prefix}shop`
        })
      },
      {
        name: "quick_reply",
        buttonParamsJson: JSON.stringify({
          display_text: "🎒 Buka Inventory",
          id: `${prefix}inv`
        })
      }
    ];
    const sellText =
      `Hi ${userName}!\nPenjualan barang berhasil diproses ke kasir.\n\n` +
      `–  *S H O P  S E L L*\n\n` +
      `┌  ◦  *Barang Terjual* : ${item.name} (x${finalQty})\n` +
      `│  ◦  *Pemasukan* : +Rp ${totalSell.toLocaleString("id-ID")}\n` +
      `└  ◦  *Sisa Saldo Emas* : Rp ${user.money.toLocaleString("id-ID")}\n\n` +
      `Uang hasil penjualan telah dimasukkan ke pundi emasmu!`;
    const options = {
      image: buffer,
      params: {
        bottom_sheet: {
          in_thread_buttons_limit: 2,
          list_title: "Shop Actions",
          button_title: "Aksi Selanjutnya"
        }
      },
      contextInfo: {
        mentionedJid: [sender]
      }
    };
    if (typeof ctx.send.cta === "function")
      return await ctx.send.cta(sellText, "Wudysoft • Shop System", buttons, options);
    return await ctx.send.to(
      ctx.id,
      {
        image: buffer,
        caption: sellText,
        mentions: [sender]
      },
      {
        quoted: msg
      }
    );
  }
  if (action === "beli" || action === "buy") {
    if (!SHOP_ITEMS[itemKey])
      return ctx.fail(`Barang *${itemKey}* tidak tersedia di katalog belanja.`);
    const item = SHOP_ITEMS[itemKey];
    const finalQty = typeof qty === "number" ? qty : 1;
    const totalPrice = item.price * finalQty;
    if ((user.money || 0) < totalPrice) {
      return ctx.fail(
        `Saldo emas tidak mencukupi!\nBarang: *${item.name}* (x${finalQty})\nTotal Harga: Rp ${totalPrice.toLocaleString("id-ID")}\nSaldo Milikmu: Rp ${(user.money || 0).toLocaleString("id-ID")}.`
      );
    }
    user.money -= totalPrice;
    user.inventory = user.inventory || {};
    user.inventory[item.category] = user.inventory[item.category] || {};
    user.inventory[item.category][itemKey] =
      (user.inventory[item.category][itemKey] || 0) + finalQty;
    db.write(app.db);
    await ctx.react("🛒");
    const html = generateShopHTML({
      playerName: userName,
      type: "BUY",
      item,
      qty: finalQty,
      totalPrice,
      balance: user.money,
      statusText: "PEMBAYARAN DITERIMA & BARANG DIKIRIM"
    });
    const { buffer } = await renderHtmlToImage(html);
    const buttons = [
      {
        name: "quick_reply",
        buttonParamsJson: JSON.stringify({
          display_text: "🎒 Cek Inventory",
          id: `${prefix}inv`
        })
      },
      {
        name: "quick_reply",
        buttonParamsJson: JSON.stringify({
          display_text: "🏪 Belanja Lagi",
          id: `${prefix}shop`
        })
      }
    ];
    if (item.category === "weapon" || item.category === "armor") {
      buttons.unshift({
        name: "quick_reply",
        buttonParamsJson: JSON.stringify({
          display_text: `🛡️ Pasang (${itemKey})`,
          id: `${prefix}equip ${itemKey}`
        })
      });
    }
    const buyText =
      `Hi ${userName}!\nPembelian barang berhasil diselesaikan.\n\n` +
      `–  *S H O P  B U Y*\n\n` +
      `┌  ◦  *Barang Dibeli* : ${item.name} (x${finalQty})\n` +
      `│  ◦  *Total Bayar* : -Rp ${totalPrice.toLocaleString("id-ID")}\n` +
      `└  ◦  *Sisa Saldo Emas* : Rp ${user.money.toLocaleString("id-ID")}\n\n` +
      `Barang pesanan telah dimasukkan ke tas inventaris (*${prefix}inv*)!`;
    const options = {
      image: buffer,
      params: {
        bottom_sheet: {
          in_thread_buttons_limit: 2,
          list_title: "Shop Actions",
          button_title: "Aksi Selanjutnya"
        }
      },
      contextInfo: {
        mentionedJid: [sender]
      }
    };
    if (typeof ctx.send.cta === "function")
      return await ctx.send.cta(buyText, "Wudysoft • Shop System", buttons, options);
    return await ctx.send.to(
      ctx.id,
      {
        image: buffer,
        caption: buyText,
        mentions: [sender]
      },
      {
        quoted: msg
      }
    );
  }
}
export default {
  name: "shop",
  aliases: ["toko", "store", "beli", "buy", "jual", "sell"],
  description: "Pasar dan toko perlengkapan petualang lengkap dengan Dynamic HTML Canvas",
  category: "RPG",
  register: true,
  async before({ msg, sock, ctx }) {
    try {
      const isFromMe = Boolean(msg?.key?.fromMe || ctx?.isFromMe);
      if (isFromMe) return;
      const sender = ctx?.sender || msg?.key?.participant || msg?.key?.remoteJid;
      const text = (
        ctx?.text ||
        ctx?.query ||
        msg?.message?.conversation ||
        msg?.message?.extendedTextMessage?.text ||
        ""
      ).trim();
      if (/^[.#/!]?(beli|buy|jual|sell)\s+[a-zA-Z0-9_]+/i.test(text)) {
        return await handleShopAction(sock, ctx, msg, sender, text);
      }
    } catch (e) {
      console.error("[SHOP BEFORE ERROR]:", e);
    }
  },
  async execute({ sock, ctx, msg }) {
    try {
      db.ensureUser(ctx.sender, ctx.pushname);
      const user = app.db.user[ctx.sender];
      const prefix = ctx.prefix || ".";
      const cmd = (ctx.cmd || "").toLowerCase();
      const args = ctx.args || [];
      const userName = ctx.pushname || ctx.sender.split("@")[0];
      if (cmd === "beli" || cmd === "buy" || cmd === "jual" || cmd === "sell") {
        return await handleShopAction(
          sock,
          ctx,
          msg,
          ctx.sender,
          `${prefix}${cmd} ${args.join(" ")}`
        );
      }
      const html = generateShopHTML({
        playerName: userName,
        type: "BROWSE",
        item: null,
        qty: 0,
        totalPrice: 0,
        balance: user.money || 0,
        statusText: "SAUDAGAR SIAP MELAYANI JUAL-BELI"
      });
      const { buffer } = await renderHtmlToImage(html);
      const grouped = {};
      for (const [key, val] of Object.entries(SHOP_ITEMS)) {
        if (!grouped[val.category]) grouped[val.category] = [];
        grouped[val.category].push({
          key,
          ...val
        });
      }
      const catLabels = {
        nature: "🌿 ALAM & UMPAN",
        drink: "🧪 MINUMAN & POTION",
        food: "🍱 MAKANAN",
        tools: "🔧 PERKAKAS & ALAT",
        weapon: "⚔️ SENJATA TEMPUR",
        armor: "🛡️ BAJU ZIRAH"
      };
      const sections = Object.entries(grouped).map(([cat, items]) => ({
        title: catLabels[cat] || cat.toUpperCase(),
        rows: items.map(item => ({
          title: `${item.emoji} ${item.name}`.slice(0, 24),
          description: `Beli: Rp ${item.price.toLocaleString("id-ID")} | Jual: Rp ${item.sell.toLocaleString("id-ID")}`,
          id: `${prefix}beli ${item.key} 1`
        }))
      }));
      const buttons = [
        {
          name: "single_select",
          buttonParamsJson: JSON.stringify({
            title: "🛒 BUKA KATALOG BELANJA TOKO",
            sections
          })
        },
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "🎒 Buka Inventory",
            id: `${prefix}inv`
          })
        },
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "📈 Bursa Pasar (.market)",
            id: `${prefix}market`
          })
        }
      ];
      const bodyText =
        `Hi ${userName}!\nSelamat datang di Kios Saudagar & Pasar Perlengkapan Kerajaan.\n\n` +
        `–  *M A R K E T P L A C E*\n\n` +
        `┌  ◦  *Player* : @${ctx.sender.split("@")[0]}\n` +
        `│  ◦  *Saldo Emas* : Rp ${(user.money || 0).toLocaleString("id-ID")}\n` +
        `└  ◦  *Katalog* : ${Object.keys(SHOP_ITEMS).length} Macam Barang Tersedia\n\n` +
        `–  *F O R M A T  P E R I N T A H*\n\n` +
        `┌  ◦  *Beli Barang* : ${prefix}beli <nama_item> <jumlah>\n` +
        `└  ◦  *Jual Barang* : ${prefix}jual <nama_item> <jumlah / all>\n\n` +
        `Pilih barang dari menu dropdown di bawah untuk membeli langsung 1 pcs:`;
      const options = {
        image: buffer,
        params: {
          bottom_sheet: {
            in_thread_buttons_limit: 1,
            divider_indices: [1],
            list_title: "Shop Catalog",
            button_title: "Katalog Belanja"
          }
        },
        mentions: [ctx.sender],
        contextInfo: {
          mentionedJid: [ctx.sender]
        }
      };
      if (typeof ctx.send.cta === "function")
        return await ctx.send.cta(bodyText, "Wudysoft • Shop System", buttons, options);
      return await ctx.send.to(
        ctx.id,
        {
          image: buffer,
          caption: bodyText,
          mentions: [ctx.sender]
        },
        {
          quoted: msg
        }
      );
    } catch (err) {
      console.error("[SHOP ERROR]", err);
      ctx.fail(`Terjadi kendala di toko: ${err.message}`);
    }
  }
};
