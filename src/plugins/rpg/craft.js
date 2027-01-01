import { renderHtml } from "@/render/index.js";
import { render as htmlFile } from "@data/html/index.js";
const RECIPES = {
  sword_stone: {
    name: "Stone Sword",
    cat: "weapon",
    icon: "🗡️",
    stat: "+8 ATK Tempur",
    desc: "Pedang batu tajam untuk petualang pemula.",
    req: {
      "ores.stone": 8,
      "material.wood": 2
    }
  },
  sword_iron: {
    name: "Iron Sword",
    cat: "weapon",
    icon: "⚔️",
    stat: "+18 ATK Tempur",
    desc: "Pedang besi tempaan standar prajurit kerajaan.",
    req: {
      "ores.iron": 5,
      "ores.coal": 2,
      "material.wood": 2
    }
  },
  sword_diamond: {
    name: "Diamond Sword",
    cat: "weapon",
    icon: "💎⚔️",
    stat: "+35 ATK Tempur",
    desc: "Pedang berlian murni berkekuatan tebas tinggi.",
    req: {
      "ores.diamond": 3,
      "ores.gold": 2,
      "material.wood": 3
    }
  },
  sword_light: {
    name: "Holy Light Blade",
    cat: "weapon",
    icon: "✨🗡️",
    stat: "+60 ATK Tempur",
    desc: "Bilah pedang suci yang memancarkan aura cahaya.",
    req: {
      "ores.platinum": 2,
      "ores.diamond": 5,
      "ores.gold": 5
    }
  },
  armor_leather: {
    name: "Leather Armor",
    cat: "armor",
    icon: "🥋",
    stat: "+6 DEF Tempur",
    desc: "Baju pelindung dari kulit binatang buruan.",
    req: {
      "material.leather": 5,
      "material.wood": 2
    }
  },
  armor_iron: {
    name: "Iron Plate Armor",
    cat: "armor",
    icon: "🛡️",
    stat: "+15 DEF Tempur",
    desc: "Baju zirah pelat besi pelindung hantaman keras.",
    req: {
      "ores.iron": 8,
      "material.leather": 3
    }
  },
  armor_crystal: {
    name: "Crystal Aegis",
    cat: "armor",
    icon: "🔮🛡️",
    stat: "+32 DEF Tempur",
    desc: "Zirah kristal purba dengan pertahanan magis kokoh.",
    req: {
      "ores.diamond": 5,
      "ores.platinum": 2
    }
  },
  pickaxe_iron: {
    name: "Iron Pickaxe",
    cat: "tools",
    icon: "⛏️",
    stat: "+50% Hasil Tambang",
    desc: "Beliung besi pembuka urat mineral gua dalam.",
    req: {
      "ores.iron": 4,
      "material.wood": 3
    }
  },
  pickaxe_diamond: {
    name: "Diamond Pickaxe",
    cat: "tools",
    icon: "💎⛏️",
    stat: "+120% Hasil Tambang",
    desc: "Beliung berlian pemecah batuan terkeras.",
    req: {
      "ores.diamond": 3,
      "ores.gold": 1,
      "material.wood": 3
    }
  },
  rod_wood: {
    name: "Wood Fishing Rod",
    cat: "tools",
    icon: "🎣",
    stat: "+40% Hasil Pancing",
    desc: "Joran kayu lentur penarik ikan sungai.",
    req: {
      "material.wood": 5,
      "material.leather": 1
    }
  },
  rod_premium: {
    name: "Titanium Fishing Rod",
    cat: "tools",
    icon: "🎣✨",
    stat: "+100% Hasil Pancing",
    desc: "Joran laut dalam penakluk monster samudra.",
    req: {
      "ores.platinum": 2,
      "ores.iron": 6,
      "material.wood": 4
    }
  }
};

function getNestedValue(obj, dotKey) {
  const [cat, item] = dotKey.split(".");
  if (cat === "material") {
    return (obj?.material?.[item] || 0) + (obj?.nature?.[item] || 0);
  }
  return obj?.[cat]?.[item] || 0;
}

function deductNestedValue(obj, dotKey, qty) {
  const [cat, item] = dotKey.split(".");
  let remaining = qty;
  if (cat === "material") {
    if (obj.material && obj.material[item]) {
      const take = Math.min(remaining, obj.material[item]);
      obj.material[item] -= take;
      remaining -= take;
    }
    if (remaining > 0 && obj.nature && obj.nature[item]) {
      const take = Math.min(remaining, obj.nature[item]);
      obj.nature[item] -= take;
      remaining -= take;
    }
    return;
  }
  if (obj?.[cat]) {
    obj[cat][item] = Math.max(0, (obj[cat][item] || 0) - remaining);
  }
}

function generateCraftHTML(data) {
  const { playerName, recipe, isSuccess, inventory } = data;
  let reqListHTML = "";
  for (const [key, needed] of Object.entries(recipe.req)) {
    const owned = getNestedValue(inventory, key);
    const itemName = key.split(".")[1].toUpperCase();
    const isEnough = owned >= needed;
    reqListHTML += `
      <div class="req-item ${isEnough ? "enough" : "lacking"}">
        <span>📦 ${itemName}</span>
        <span>${owned} / ${needed}</span>
      </div>
    `;
  }
  return htmlFile("rpg/craft", { isSuccess, recipe, reqListHTML, playerName });
}
function renderHtmlToImage(html) {
  return renderHtml(html);
}
async function handleCraftAction(sock, ctx, msg, sender, rawText) {
  db.ensureUser(sender, ctx?.pushName);
  const user = app.db.user[sender];
  const parts = rawText.split(/\s+/);
  const targetItem = (parts[1] || "").toLowerCase();
  const prefix = ctx.prefix || ".";
  const userName = ctx.pushName || sender.split("@")[0];
  if (!RECIPES[targetItem]) return;
  const recipe = RECIPES[targetItem];
  for (const [matKey, qty] of Object.entries(recipe.req)) {
    const owned = getNestedValue(user.inventory || {}, matKey);
    if (owned < qty) {
      const matName = matKey.split(".")[1].toUpperCase();
      return ctx.fail(
        `Bahan tidak cukup untuk membuat *${recipe.name}*!\nButuh: *${qty}x ${matName}* (Milikmu: ${owned}).`
      );
    }
  }
  for (const [matKey, qty] of Object.entries(recipe.req)) {
    deductNestedValue(user.inventory, matKey, qty);
  }
  user.inventory = user.inventory || {};
  user.inventory[recipe.cat] = user.inventory[recipe.cat] || {};
  user.inventory[recipe.cat][targetItem] = (user.inventory[recipe.cat][targetItem] || 0) + 1;
  user.exp = (user.exp || 0) + 40;
  db.write(app.db);
  await ctx.react("🔨");
  const html = generateCraftHTML({
    playerName: userName,
    recipe,
    isSuccess: true,
    inventory: user.inventory
  });
  const { buffer } = await renderHtmlToImage(html);
  const buttons = [];
  if (recipe.cat === "weapon" || recipe.cat === "armor") {
    buttons.push({
      name: "quick_reply",
      buttonParamsJson: JSON.stringify({
        display_text: `🗡️ Pasang (${targetItem})`,
        id: `${prefix}equip ${targetItem}`
      })
    });
  }
  buttons.push(
    {
      name: "quick_reply",
      buttonParamsJson: JSON.stringify({
        display_text: "🔥 Tempa Refine (.forge)",
        id: `${prefix}forge select ${targetItem}`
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
    `Hi ${userName}!\nProses pembuatan item berhasil diselesaikan.\n\n` +
    `–  *C R A F T I N G  S U C C E S S*\n\n` +
    `┌  ◦  *Item* : ${recipe.name}\n` +
    `│  ◦  *Kategori* : ${recipe.cat.toUpperCase()}\n` +
    `│  ◦  *Statistik* : ${recipe.stat}\n` +
    `└  ◦  *Hadiah* : +40 EXP\n\n` +
    `Perlengkapan telah masuk ke tas (*${prefix}inv*) dan siap dipasang atau ditempa!`;
  const options = {
    image: buffer,
    params: {
      bottom_sheet: {
        in_thread_buttons_limit: 2,
        list_title: "Crafting Actions",
        button_title: "Aksi Selanjutnya"
      }
    },
    contextInfo: {
      mentionedJid: [sender]
    }
  };
  if (typeof ctx.send.cta === "function")
    return await ctx.send.cta(successText, "bot-zapo • Workshop", buttons, options);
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
  name: "craft",
  aliases: ["forgeitem", "nempa", "workshop", "bikin"],
  description:
    "Menempa senjata, zirah pelindung, beliung tambang, dan joran pancing dengan Dynamic HTML Canvas",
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
      if (/^[.#/!]?craft\s+[a-zA-Z0-9_]+/i.test(text)) {
        return await handleCraftAction(sock, ctx, msg, sender, text);
      }
    } catch (e) {
      console.error("[CRAFT BEFORE ERROR]:", e);
    }
  },
  async execute({ sock, ctx, msg }) {
    try {
      db.ensureUser(ctx.sender, ctx.pushname);
      const user = app.db.user[ctx.sender];
      const prefix = ctx.prefix || ".";
      const targetItem = (ctx.args[0] || "").toLowerCase();
      const userName = ctx.pushname || ctx.sender.split("@")[0];
      if (targetItem && RECIPES[targetItem]) {
        return await handleCraftAction(sock, ctx, msg, ctx.sender, `${prefix}craft ${targetItem}`);
      }
      const featuredRecipe = RECIPES.sword_iron;
      const html = generateCraftHTML({
        playerName: userName,
        recipe: featuredRecipe,
        isSuccess: false,
        inventory: user.inventory || {}
      });
      const { buffer } = await renderHtmlToImage(html);
      const rows = Object.entries(RECIPES).map(([key, val]) => {
        const matList = Object.entries(val.req)
          .map(([m, q]) => `${q}x ${m.split(".")[1]}`)
          .join(", ");
        return {
          title: `${val.icon} ${val.name}`.slice(0, 24),
          description: `Bahan: ${matList}`,
          id: `${prefix}craft ${key}`
        };
      });
      const buttons = [
        {
          name: "single_select",
          buttonParamsJson: JSON.stringify({
            title: "🔨 KATALOG RESEP TEMPAAN",
            sections: [
              {
                title: "Pilih Perlengkapan Untuk Ditempa",
                rows
              }
            ]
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
            display_text: "⛏️ Tambang Mineral",
            id: `${prefix}mine`
          })
        }
      ];
      const bodyText =
        `Hi ${userName}!\nSelamat datang di Bengkel Pandai Besi & Perlengkapan Tempur Kerajaan.\n\n` +
        `–  *W O R K S H O P  M E N U*\n\n` +
        `┌  ◦  *Weapons* : Stone, Iron, Diamond, Holy Light Blade\n` +
        `│  ◦  *Armors* : Leather, Iron Plate, Crystal Aegis\n` +
        `└  ◦  *Tools* : Iron/Diamond Pickaxe, Titanium Fishing Rod\n\n` +
        `Buka menu dropdown di bawah untuk memilih resep yang ingin kamu buat:`;
      const options = {
        image: buffer,
        params: {
          bottom_sheet: {
            in_thread_buttons_limit: 1,
            divider_indices: [1],
            list_title: "Workshop Catalog",
            button_title: "Pilih Resep Tempaan"
          }
        },
        mentions: [ctx.sender],
        contextInfo: {
          mentionedJid: [ctx.sender]
        }
      };
      if (typeof ctx.send.cta === "function")
        return await ctx.send.cta(bodyText, "bot-zapo • Workshop", buttons, options);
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
      console.error("[CRAFT ERROR]", err);
      ctx.fail(`Terjadi kendala di workshop: ${err.message}`);
    }
  }
};
