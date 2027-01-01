import { renderHtml } from "@/render/index.js";
import { render as htmlFile } from "@data/html/index.js";

function generateCampHTML(data) {
  const { playerName, oldHp, hpMax, oldMana, manaMax, foragedItems, petRestText, cooldownMin } =
    data;
  let foragedHTML = "";
  if (foragedItems.length === 0) {
    foragedHTML = `<span>Tidur lelap tanpa mencari bahan di semak.</span>`;
  } else {
    foragedHTML = foragedItems
      .map(item => `<span>${item.icon} +${item.qty} ${item.name}</span>`)
      .join(" • ");
  }
  return htmlFile("rpg/rest", { petRestText, oldHp, hpMax, oldMana, manaMax, foragedHTML, playerName, cooldownMin });
}
function renderHtmlToImage(html) {
  return renderHtml(html);
}
export default {
  name: "rest",
  aliases: ["tidur", "istirahat", "camp", "kemah"],
  description:
    "Mendirikan tenda perkemahan dan memulihkan seluruh HP & Mana dengan Dynamic HTML Canvas",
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
      if (/^[.#/!]?(rest|tidur|istirahat|kemah)\b/i.test(text)) {
      }
    } catch (e) {
      console.error("[REST BEFORE ERROR]:", e);
    }
  },
  async execute({ sock, ctx, msg, app }) {
    try {
      db.ensureUser(ctx.sender, ctx.pushname);
      const user = app.db.user[ctx.sender];
      const botName = app.config?.name || "bot-zapo";
      const botFooter = app.config?.footer || `${botName} • Rest & Camp`;
      const prefix = ctx.prefix || ".";
      const userName = ctx.pushname || ctx.sender.split("@")[0];
      const senderNum = ctx.sender.split("@")[0];
      const now = Date.now();
      const COOLDOWN = 10 * 60 * 1e3;
      if (user.cooldown?.rest && now - user.cooldown.rest < COOLDOWN) {
        const sisa = COOLDOWN - (now - user.cooldown.rest);
        const m = Math.floor(sisa / 6e4);
        const s = Math.floor((sisa % 6e4) / 1e3);
        const cdText =
          `Hi ${userName}!\nKamu baru saja beristirahat di perkemahan.\n\n` +
          `–  *C O O L D O W N*\n\n` +
          `┌  ◦  *Remaining* : ${m}m ${s}s\n` +
          `└  ◦  *Status* : Rested & Energized\n\n` +
          `Tubuhmu masih terasa sangat bugar untuk menjelajah!`;
        const cdButtons = [
          {
            name: "quick_reply",
            buttonParamsJson: JSON.stringify({
              display_text: "🗼 Panjat Menara",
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
        ];
        const options = {
          params: {
            bottom_sheet: {
              in_thread_buttons_limit: 2,
              list_title: "Rest Cooldown",
              button_title: "Aktivitas Tempur"
            }
          },
          contextInfo: {
            mentionedJid: [ctx.sender]
          }
        };
        if (typeof ctx.send.cta === "function")
          return await ctx.send.cta(cdText, botFooter, cdButtons, options);
        return await ctx.send.to(
          ctx.id,
          {
            text: cdText,
            mentions: [ctx.sender]
          },
          {
            quoted: msg
          }
        );
      }
      if ((user.hp || 0) >= (user.hpMax || 100) && (user.mana || 0) >= (user.manaMax || 50)) {
        return ctx.reply(
          `–  *F U L L  E N E R G Y*\n\nKondisi HP dan Mana karaktermu sudah penuh (${user.hp}/${user.hpMax} HP | ${user.mana}/${user.manaMax} MP).\nKaraktermu siap bertarung di *${prefix}tower* atau *${prefix}dungeon*!`
        );
      }
      const oldHp = user.hp || 0;
      const oldMana = user.mana || 0;
      user.hp = user.hpMax || 100;
      user.mana = user.manaMax || 50;
      user.cooldown = user.cooldown || {};
      user.cooldown.rest = now;
      user.inventory = user.inventory || {};
      user.inventory.fruit = user.inventory.fruit || {};
      user.inventory.material = user.inventory.material || {};
      user.inventory.drink = user.inventory.drink || {};
      const foragedItems = [];
      const roll = Math.random();
      if (roll < 0.45) {
        user.inventory.fruit.apple = (user.inventory.fruit.apple || 0) + 2;
        foragedItems.push({
          name: "Apel Segar",
          icon: "🍎",
          qty: 2
        });
      }
      if (roll < 0.35) {
        user.inventory.material.wood = (user.inventory.material.wood || 0) + 3;
        foragedItems.push({
          name: "Kayu Bakar (Craft)",
          icon: "🪵",
          qty: 3
        });
      }
      if (roll < 0.25) {
        user.inventory.drink.water = (user.inventory.drink.water || 0) + 1;
        foragedItems.push({
          name: "Mata Air Jernih (Cook)",
          icon: "💧",
          qty: 1
        });
      }
      let petRestText = "Berkemah seorang diri di alam bebas.";
      if (user.pet) {
        user.pet.affection = Math.min(100, (user.pet.affection || 0) + 5);
        petRestText = `🐾 ${user.pet.name} tidur lelap di sisimu (+5% Sayang).`;
      }
      db.write(app.db);
      await ctx.react("⛺");
      const html = generateCampHTML({
        playerName: userName,
        oldHp,
        hpMax: user.hpMax,
        oldMana,
        manaMax: user.manaMax,
        foragedItems,
        petRestText,
        cooldownMin: 10
      });
      const { buffer } = await renderHtmlToImage(html);
      const foragedText = foragedItems.length
        ? foragedItems.map(i => `${i.icon} ${i.name} *(+${i.qty})*`).join(", ")
        : "Tidak menemukan bahan di sekitar.";
      const restText =
        `Hi ${userName}!\nKamu beristirahat dengan tenang di samping hangatnya api unggun perkemahan.\n\n` +
        `–  *P E M U L I H A N  K A R A K T E R*\n\n` +
        `┌  ◦  *Player* : @${senderNum}\n` +
        `│  ◦  *Health* : ${oldHp} ➔ ${user.hpMax}/${user.hpMax} HP (100% Penuh)\n` +
        `│  ◦  *Mana* : ${oldMana} ➔ ${user.manaMax}/${user.manaMax} MP (100% Penuh)\n` +
        `└  ◦  *Mitra Pet* : ${petRestText}\n\n` +
        `–  *H A S I L  M E R A M B A H*\n\n` +
        `└  ◦  ${foragedText}\n\n` +
        `Kondisi fisikmu telah pulih sempurna. Ayo lanjutkan petualangan!`;
      const buttons = [
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "🗼 Panjat Menara (.tower)",
            id: `${prefix}tower`
          })
        },
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "⚔️ Masuk Dungeon (.dungeon)",
            id: `${prefix}dungeon`
          })
        },
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "⛏️ Gali Gua (.cavern)",
            id: `${prefix}cavern`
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
      const options = {
        image: buffer,
        params: {
          bottom_sheet: {
            in_thread_buttons_limit: 2,
            divider_indices: [1],
            list_title: `${botName} • Rest & Camp`,
            button_title: "Aksi Selanjutnya"
          }
        },
        mentions: [ctx.sender],
        contextInfo: {
          mentionedJid: [ctx.sender]
        }
      };
      if (typeof ctx.send.cta === "function")
        return await ctx.send.cta(restText, botFooter, buttons, options);
      return await ctx.send.to(
        ctx.id,
        {
          image: buffer,
          caption: restText,
          mentions: [ctx.sender]
        },
        {
          quoted: msg
        }
      );
    } catch (err) {
      console.error("[REST ERROR]", err);
      ctx.fail(`Terjadi kendala saat berkemah: ${err.message}`);
    }
  }
};
