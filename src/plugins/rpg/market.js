import { gameUi } from "@/render/templates/gameui/index.js";
import { renderHtml } from "@/render/index.js";
const COMMODITIES = {
  stone: {
    name: "Batu Alam",
    base: 150,
    cat: "ores",
    icon: "🪨"
  },
  coal: {
    name: "Batu Bara",
    base: 450,
    cat: "ores",
    icon: "⬛"
  },
  iron: {
    name: "Bijih Besi",
    base: 1200,
    cat: "ores",
    icon: "⛓️"
  },
  gold: {
    name: "Bijih Emas",
    base: 3500,
    cat: "ores",
    icon: "🪙"
  },
  diamond: {
    name: "Diamond",
    base: 15e3,
    cat: "ores",
    icon: "💎"
  },
  catfish: {
    name: "Ikan Lele",
    base: 800,
    cat: "fish",
    icon: "🐟"
  },
  platinum: { name: "Platinum", base: 4e4, cat: "ores", icon: "💠" },
  wood: { name: "Kayu", base: 300, cat: "material", icon: "🪵" },
  leather: { name: "Kulit", base: 900, cat: "material", icon: "🟫" },
  meat: { name: "Daging", base: 700, cat: "material", icon: "🥩" },
  tuna: { name: "Ikan Tuna", base: 1800, cat: "fish", icon: "🐟" },
  apple: { name: "Apel", base: 250, cat: "fruit", icon: "🍎" },
  carrot: { name: "Wortel", base: 200, cat: "vegetable", icon: "🥕" },
  salmon: {
    name: "Ikan Salmon",
    base: 2800,
    cat: "fish",
    icon: "🍣"
  }
};

function getDailyMarket() {
  if (!app.db.market || Date.now() - (app.db.market.lastUpdate || 0) > 864e5) {
    const prices = {};
    for (const [key, item] of Object.entries(COMMODITIES)) {
      const multiplier = 0.6 + Math.random() * 1.2;
      prices[key] = {
        price: Math.round(item.base * multiplier),
        trend: multiplier >= 1 ? "UP" : "DOWN",
        pct: Math.round(Math.abs(multiplier - 1) * 100)
      };
    }
    app.db.market = {
      prices,
      lastUpdate: Date.now()
    };
    if (typeof db?.write === "function") db.write(app.db);
  }
  return app.db.market.prices;
}

function generateMarketHTML(prices, userInv) {
  const rows = Object.entries(COMMODITIES).map(([key, item]) => {
    const m = prices[key];
    const owned = userInv?.[item.cat]?.[key] || 0;
    const up = m.trend === "UP";
    return {
      icon: item.icon,
      name: item.name,
      desc: `${up ? "▲ naik" : "▼ turun"} ${m.pct}% • milikmu ${owned}`,
      value: `Rp ${m.price.toLocaleString("id-ID")}`
    };
  });
  return gameUi.frame({
    theme: "parchment",
    title: "Bursa Komoditas",
    sub: "Harga berubah tiap 24 jam",
    tabs: [
      { name: "JUAL", sub: ".market sell <item> <jml>", on: true },
      { name: "TOKO", sub: ".shop" },
      { name: "TAS", sub: ".inv" }
    ],
    content: gameUi.list(rows)
  });
}
function renderHtmlToImage(html) {
  return renderHtml(html);
}
export default {
  name: "market",
  aliases: ["bursa", "pasar", "saham"],
  description: "Pasar komoditas fluktuatif untuk menjual mineral dan ikan hasil panen",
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
      if (/^[.#/!]?market\s+(sell|jual)/i.test(text)) {
        const parts = text.split(/\s+/);
        const itemKey = (parts[2] || "").toLowerCase();
        const qty = parts[3]?.toLowerCase() === "all" ? "all" : parseInt(parts[3]) || 1;
        if (!COMMODITIES[itemKey]) {
          return ctx.fail(`Komoditas *${itemKey}* tidak terdaftar di bursa.`);
        }
        db.ensureUser(sender, ctx.pushName);
        const user = app.db.user[sender];
        const prices = getDailyMarket();
        const itemInfo = COMMODITIES[itemKey];
        const owned = user.inventory?.[itemInfo.cat]?.[itemKey] || 0;
        const sellQty = qty === "all" ? owned : qty;
        if (sellQty <= 0 || owned < sellQty) {
          return ctx.fail(
            `Kamu tidak memiliki *${sellQty}x ${itemInfo.name}* di tas (Milikmu: ${owned}).`
          );
        }
        const totalPrice = prices[itemKey].price * sellQty;
        user.inventory[itemInfo.cat][itemKey] -= sellQty;
        user.money = (Number(user.money) || 0) + totalPrice;
        db.write(app.db);
        return ctx.reply(
          `💰 *TRANSAKSI BURSA SELESAI!*\n\nBerhasil melepas *${sellQty}x ${itemInfo.name}* seharga *Rp ${totalPrice.toLocaleString("id-ID")}*!\nSaldo telah ditambahkan.`
        );
      }
    } catch (e) {
      console.error("[MARKET BEFORE ERROR]:", e);
    }
  },
  async execute({ sock, ctx, msg }) {
    try {
      db.ensureUser(ctx.sender, ctx.pushname);
      const user = app.db.user[ctx.sender];
      const prefix = ctx.prefix || ".";
      const prices = getDailyMarket();
      const html = generateMarketHTML(prices, user.inventory || {});
      const { buffer } = await renderHtmlToImage(html);
      const buttons = [
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "🪙 Jual Semua Besi",
            id: `${prefix}market sell iron all`
          })
        },
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "🪙 Jual Semua Emas",
            id: `${prefix}market sell gold all`
          })
        },
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "🪙 Jual Semua Batu Bara",
            id: `${prefix}market sell coal all`
          })
        }
      ];
      const text = `📈 *PAPAN BURSA KOMODITAS REALTIME* 📉\n\nJual hasil panen tambang dan pancinganmu saat tren pasar sedang *HIJAU/NAIK* untuk melipatgandakan keuntungan!`;
      const options = {
        image: buffer,
        params: {
          bottom_sheet: {
            in_thread_buttons_limit: 2,
            list_title: "Market Actions",
            button_title: "Aksi Jual Cepat"
          }
        },
        contextInfo: {
          mentionedJid: [ctx.sender]
        }
      };
      if (typeof ctx.send.cta === "function")
        return await ctx.send.cta(text, "Wudysoft • Commodity Exchange", buttons, options);
      return await ctx.send.to(
        ctx.id,
        {
          image: buffer,
          caption: text
        },
        {
          quoted: msg
        }
      );
    } catch (err) {
      ctx.fail(`Error: ${err.message}`);
    }
  }
};
