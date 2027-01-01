import { renderHtml } from "@/render/index.js";
import { render as htmlFile } from "@data/html/index.js";
const USABLE_ITEMS = {
  water: {
    name: "Air Mineral",
    emoji: "💧",
    hp: 15,
    mana: 0,
    category: "drink",
    desc: "Mata air segar pelepas dahaga."
  },
  juice: {
    name: "Jus Buah Segar",
    emoji: "🧃",
    hp: 30,
    mana: 10,
    category: "drink",
    desc: "Sari buah manis penambah stamina."
  },
  herbal_tea: {
    name: "Teh Herbal Daun Suci",
    emoji: "🍵",
    hp: 50,
    mana: 25,
    category: "drink",
    desc: "Seduhan herba pemulih fokus tempur."
  },
  mana_potion: {
    name: "Mana Potion",
    emoji: "🧪",
    hp: 0,
    mana: 80,
    category: "drink",
    desc: "Cairan biru kental pemulih kapasitas mana."
  },
  elixir: {
    name: "Elixir Suci Dewi",
    emoji: "✨",
    hp: 200,
    mana: 100,
    category: "drink",
    desc: "Ramuan mukjizat pemulih fisik dan energi seketika."
  },
  bread: {
    name: "Roti Gandum",
    emoji: "🍞",
    hp: 20,
    mana: 0,
    category: "food",
    desc: "Ransum darurat pengganjal perut."
  },
  rice: {
    name: "Nasi Putih Hangat",
    emoji: "🍚",
    hp: 40,
    mana: 5,
    category: "food",
    desc: "Karbohidrat pengisi energi harian."
  },
  grilled_fish: {
    name: "Ikan Bakar Rempah",
    emoji: "🐟",
    hp: 60,
    mana: 10,
    category: "food",
    desc: "Hasil pancingan gurih berprotein tinggi."
  },
  fruit_salad: {
    name: "Salad Buah Hutan",
    emoji: "🥗",
    hp: 45,
    mana: 30,
    category: "food",
    desc: "Kombinasi buah pemulih stamina dan pikiran."
  },
  roast_chicken: {
    name: "Ayam Panggang Madu",
    emoji: "🍗",
    hp: 80,
    mana: 15,
    category: "food",
    desc: "Daging unggas lezat pemulih tenaga fisik."
  },
  steak: {
    name: "Steak Barbarian Daging",
    emoji: "🥩",
    hp: 100,
    mana: 20,
    category: "food",
    desc: "Daging hasil buruan berenergi padat."
  }
};

function generateUseHTML(data) {
  const {
    playerName,
    itemName,
    itemIcon,
    qtyUsed,
    hpBefore,
    hpAfter,
    hpMax,
    manaBefore,
    manaAfter,
    manaMax,
    realHpGained,
    realManaGained,
    remainingQty
  } = data;
  const hpPct = Math.max(0, Math.min(100, Math.round((hpAfter / hpMax) * 100)));
  const mpPct = Math.max(0, Math.min(100, Math.round((manaAfter / manaMax) * 100)));
  return htmlFile("rpg/use", { itemIcon, itemName, qtyUsed, remainingQty, hpBefore, hpAfter, hpMax, hpPct, manaBefore, manaAfter, manaMax, mpPct, realHpGained, realManaGained, playerName });
}
function renderHtmlToImage(html) {
  return renderHtml(html);
}
async function handleUseAction(sock, ctx, msg, sender, rawText) {
  db.ensureUser(sender, ctx?.pushName);
  const user = app.db.user[sender];
  const parts = rawText.split(/\s+/);
  const itemKey = (parts[1] || "").toLowerCase().replaceAll(/\s+/g, "_");
  const qty = Math.max(1, parseInt(parts[2]) || 1);
  const prefix = ctx.prefix || ".";
  const userName = ctx.pushName || sender.split("@")[0];
  if (!USABLE_ITEMS[itemKey]) return;
  const item = USABLE_ITEMS[itemKey];
  const inv = user.inventory?.[item.category];
  if (!inv || (inv[itemKey] || 0) < qty) {
    return ctx.fail(
      `Persediaan *${item.name}* tidak mencukupi (Milikmu: ${inv?.[itemKey] || 0} buah).\nMasak makanan di *${prefix}cook* atau *${prefix}craft*!`
    );
  }
  if ((user.hp || 0) >= (user.hpMax || 100) && (user.mana || 0) >= (user.manaMax || 50)) {
    return ctx.reply(
      `–  *F U L L  V I T A L I T Y*\n\nKondisi HP dan Mana karaktermu sudah 100% penuh (${user.hp}/${user.hpMax} HP | ${user.mana}/${user.manaMax} MP)!\nSimpan bekalmu untuk bertarung di *${prefix}tower* atau *${prefix}dungeon*.`
    );
  }
  const hpBefore = user.hp || 0;
  const manaBefore = user.mana || 0;
  inv[itemKey] -= qty;
  const totalHpHeal = item.hp * qty;
  const totalManaHeal = item.mana * qty;
  user.hp = Math.min(user.hpMax || 100, (user.hp || 0) + totalHpHeal);
  user.mana = Math.min(user.manaMax || 50, (user.mana || 0) + totalManaHeal);
  const realHpGained = user.hp - hpBefore;
  const realManaGained = user.mana - manaBefore;
  db.write(app.db);
  await ctx.react("🧪");
  const html = generateUseHTML({
    playerName: userName,
    itemName: item.name,
    itemIcon: item.emoji,
    qtyUsed: qty,
    hpBefore,
    hpAfter: user.hp,
    hpMax: user.hpMax || 100,
    manaBefore,
    manaAfter: user.mana,
    manaMax: user.manaMax || 50,
    realHpGained,
    realManaGained,
    remainingQty: inv[itemKey]
  });
  const { buffer } = await renderHtmlToImage(html);
  const buttons = [];
  if (inv[itemKey] > 0 && (user.hp < user.hpMax || user.mana < user.manaMax)) {
    buttons.push({
      name: "quick_reply",
      buttonParamsJson: JSON.stringify({
        display_text: `🧪 Konsumsi Lagi (${inv[itemKey]}x)`,
        id: `${prefix}use ${itemKey} 1`
      })
    });
  }
  buttons.push(
    {
      name: "quick_reply",
      buttonParamsJson: JSON.stringify({
        display_text: "🗼 Uji Stamina di Menara",
        id: `${prefix}tower`
      })
    },
    {
      name: "quick_reply",
      buttonParamsJson: JSON.stringify({
        display_text: "⚔️ Masuk Dungeon",
        id: `${prefix}dungeon`
      })
    },
    {
      name: "quick_reply",
      buttonParamsJson: JSON.stringify({
        display_text: "🎒 Buka Inventory",
        id: `${prefix}inv`
      })
    }
  );
  const successText =
    `Hi ${userName}!\nKonsumsi bekal pemulih berhasil digunakan.\n\n` +
    `–  *P E M U L I H A N  V I T A L*\n\n` +
    `┌  ◦  *Item Dikonsumsi* : ${item.name} (x${qty})\n` +
    `${item.hp > 0 ? `│  ◦  *Health (HP)* : ${hpBefore} ➔ ${user.hp}/${user.hpMax} (+${realHpGained})\n` : ""}` +
    `${item.mana > 0 ? `│  ◦  *Mana (MP)* : ${manaBefore} ➔ ${user.mana}/${user.manaMax} (+${realManaGained})\n` : ""}` +
    `└  ◦  *Sisa di Tas* : ${inv[itemKey]} Buah\n\n` +
    `Tenaga karakter terasa kembali segar untuk melanjutkan pertempuran!`;
  const options = {
    image: buffer,
    params: {
      bottom_sheet: {
        in_thread_buttons_limit: 2,
        list_title: "Recovery Actions",
        button_title: "Aksi Selanjutnya"
      }
    },
    contextInfo: {
      mentionedJid: [sender]
    }
  };
  if (typeof ctx.send.cta === "function")
    return await ctx.send.cta(successText, "bot-zapo • Vitality Recovery", buttons, options);
  return await ctx.send.to(
    ctx.id,
    {
      image: buffer,
      caption: successText,
      mentions: [sender]
    },
    {
      quoted: msg
    }
  );
}
export default {
  name: "use",
  aliases: ["pakai", "consume", "makan", "minum", "heal"],
  description:
    "Mengonsumsi makanan, hidangan dapur, atau ramuan pemulih HP & Mana dengan Dynamic HTML Canvas",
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
      if (/^[.#/!]?(use|pakai|consume|makan|minum|heal)\s+[a-zA-Z0-9_]+/i.test(text)) {
        return await handleUseAction(sock, ctx, msg, sender, text);
      }
    } catch (e) {
      console.error("[USE BEFORE ERROR]:", e);
    }
  },
  async execute({ sock, ctx, msg }) {
    try {
      db.ensureUser(ctx.sender, ctx.pushname);
      const user = app.db.user[ctx.sender];
      const prefix = ctx.prefix || ".";
      const itemKey = ctx.args[0]?.toLowerCase().replaceAll(/\s+/g, "_");
      const qty = Math.max(1, parseInt(ctx.args[1]) || 1);
      const userName = ctx.pushname || ctx.sender.split("@")[0];
      if (itemKey && USABLE_ITEMS[itemKey]) {
        return await handleUseAction(sock, ctx, msg, ctx.sender, `${prefix}use ${itemKey} ${qty}`);
      }
      const ownedRows = [];
      for (const [key, item] of Object.entries(USABLE_ITEMS)) {
        const count = user.inventory?.[item.category]?.[key] || 0;
        if (count > 0) {
          const statText = [
            item.hp > 0 ? `+${item.hp} HP` : "",
            item.mana > 0 ? `+${item.mana} MP` : ""
          ]
            .filter(Boolean)
            .join(" & ");
          ownedRows.push({
            title: `${item.emoji} ${item.name} (${count}x)`.slice(0, 24),
            description: `Efek: ${statText}`,
            id: `${prefix}use ${key} 1`
          });
        }
      }
      const buttons = [];
      if (ownedRows.length > 0) {
        buttons.push({
          name: "single_select",
          buttonParamsJson: JSON.stringify({
            title: "🍽️ PILIH MAKANAN / RAMUAN DARI TAS",
            sections: [
              {
                title: `Bekal Milikmu (${ownedRows.length} Jenis)`,
                rows: ownedRows
              }
            ]
          })
        });
      }
      buttons.push(
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "⛺ Istirahat (.rest)",
            id: `${prefix}rest`
          })
        },
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "🍳 Masak di Dapur (.cook)",
            id: `${prefix}cook`
          })
        },
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "🎒 Buka Inventory",
            id: `${prefix}inv`
          })
        }
      );
      const menuText =
        `Hi ${userName}!\nKonsumsi perbekalan makanan atau ramuan untuk memulihkan daya tahan karaktermu.\n\n` +
        `–  *K O N D I S I  V I T A L*\n\n` +
        `┌  ◦  *Player* : @${ctx.sender.split("@")[0]}\n` +
        `│  ◦  *Health* : ${user.hp || 100} / ${user.hpMax || 100} HP\n` +
        `│  ◦  *Mana* : ${user.mana || 50} / ${user.manaMax || 50} MP\n` +
        `└  ◦  *Bekal Tersedia* : ${ownedRows.length} Jenis di dalam Tas\n\n` +
        `${ownedRows.length > 0 ? "Pilih makanan atau ramuan dari menu dropdown di bawah untuk langsung mengonsumsinya:" : "Kamu tidak memiliki makanan atau ramuan pemulih di dalam tas. Masak di *.cook* atau belanja di *.shop*!"}`;
      const options = {
        params: {
          bottom_sheet: {
            in_thread_buttons_limit: 2,
            list_title: "Consumable Inventory",
            button_title: "Pilih Makanan / Potion"
          }
        },
        contextInfo: {
          mentionedJid: [ctx.sender]
        }
      };
      if (typeof ctx.send.cta === "function")
        return await ctx.send.cta(menuText, "bot-zapo • Recovery Center", buttons, options);
      return await ctx.send.to(
        ctx.id,
        {
          text: menuText,
          mentions: [ctx.sender]
        },
        {
          quoted: msg
        }
      );
    } catch (err) {
      console.error("[USE ERROR]", err);
      ctx.fail(`Terjadi kendala saat menggunakan item: ${err.message}`);
    }
  }
};
