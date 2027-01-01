import { renderHtml } from "@/render/index.js";
import { render as htmlFile } from "@data/html/index.js";
const WEAPON_DATA = {
  sword_stone: {
    name: "Stone Sword",
    atk: 8,
    emoji: "🗡️",
    desc: "Pedang batu tajam dasar."
  },
  sword_iron: {
    name: "Iron Sword",
    atk: 18,
    emoji: "⚔️",
    desc: "Pedang besi tempaan prajurit."
  },
  sword_diamond: {
    name: "Diamond Sword",
    atk: 35,
    emoji: "💠",
    desc: "Pedang berlian berdaya tebas tinggi."
  },
  sword_light: {
    name: "Holy Light Blade",
    atk: 60,
    emoji: "☀️",
    desc: "Pedang cahaya suci pemusnah kegelapan."
  },
  sword_dark: {
    name: "Dark Abyss Blade",
    atk: 85,
    emoji: "🌑",
    desc: "Pedang kegelapan purba berdaya rusak masif."
  }
};
const ARMOR_DATA = {
  armor_leather: {
    name: "Leather Armor",
    def: 6,
    emoji: "🟤",
    desc: "Zirah kulit binatang buruan."
  },
  armor_iron: {
    name: "Iron Plate Armor",
    def: 15,
    emoji: "🔩",
    desc: "Zirah pelat besi penahan benturan."
  },
  armor_crystal: {
    name: "Crystal Aegis",
    def: 32,
    emoji: "💎",
    desc: "Zirah kristal abadi berenergi magis."
  }
};

function generateArmoryHTML(data) {
  const {
    playerName,
    wpnName,
    wpnIcon,
    wpnBaseAtk,
    wpnRefine,
    wpnTotalAtk,
    armName,
    armIcon,
    armBaseDef,
    armRefine,
    armTotalDef,
    playerAtk,
    playerDef,
    finalAtk,
    finalDef,
    statusText
  } = data;
  return htmlFile("rpg/equip", { playerName, wpnIcon, wpnName, wpnRefine, wpnBaseAtk, wpnTotalAtk, armIcon, armName, armRefine, armBaseDef, armTotalDef, statusText, finalAtk, finalDef });
}
function renderHtmlToImage(html) {
  return renderHtml(html);
}

function calcGearStats(user) {
  const wpnKey = user.equipped?.weapon;
  const armKey = user.equipped?.armor;
  const wpnData = wpnKey && WEAPON_DATA[wpnKey] ? WEAPON_DATA[wpnKey] : null;
  const armData = armKey && ARMOR_DATA[armKey] ? ARMOR_DATA[armKey] : null;
  const wpnRefine = user.refine?.[wpnKey] || 0;
  const armRefine = user.refine?.[armKey] || 0;
  const wpnTotalBonus = wpnData ? wpnData.atk + wpnRefine * 6 : 0;
  const armTotalBonus = armData ? armData.def + armRefine * 4 : 0;
  const finalAtk = (user.atk || 10) + wpnTotalBonus;
  const finalDef = (user.def || 5) + armTotalBonus;
  return {
    wpnKey,
    armKey,
    wpnData,
    armData,
    wpnRefine,
    armRefine,
    wpnTotalBonus,
    armTotalBonus,
    finalAtk,
    finalDef
  };
}
async function renderArmoryHUD(user, userName, statusMsg = "") {
  const stats = calcGearStats(user);
  const html = generateArmoryHTML({
    playerName: userName,
    wpnName: stats.wpnData ? stats.wpnData.name : "Tangan Kosong",
    wpnIcon: stats.wpnData ? stats.wpnData.emoji : "👊",
    wpnBaseAtk: stats.wpnData ? stats.wpnData.atk : 0,
    wpnRefine: stats.wpnRefine,
    wpnTotalAtk: stats.wpnTotalBonus,
    armName: stats.armData ? stats.armData.name : "Pakaian Biasa",
    armIcon: stats.armData ? stats.armData.emoji : "👕",
    armBaseDef: stats.armData ? stats.armData.def : 0,
    armRefine: stats.armRefine,
    armTotalDef: stats.armTotalBonus,
    playerAtk: user.atk || 10,
    playerDef: user.def || 5,
    finalAtk: stats.finalAtk,
    finalDef: stats.finalDef,
    statusText: statusMsg
  });
  return await renderHtmlToImage(html);
}
async function handleEquipAction(sock, ctx, msg, sender, rawText) {
  db.ensureUser(sender, ctx?.pushName);
  const user = app.db.user[sender];
  user.equipped = user.equipped || {
    weapon: null,
    armor: null
  };
  user.refine = user.refine || {};
  const parts = rawText.split(/\s+/);
  const action = (parts[0] || "").toLowerCase().replace(/^[.#/!]/, "");
  const target = (parts[1] || "").toLowerCase();
  const prefix = ctx.prefix || ".";
  const userName = ctx.pushName || sender.split("@")[0];
  if (action === "unequip" || action === "lepas") {
    if (target === "weapon" || target === "senjata") {
      if (!user.equipped.weapon) return ctx.warn("Kamu sedang tidak memasang senjata apapun.");
      const old = user.equipped.weapon;
      user.equipped.weapon = null;
      db.write(app.db);
      const hud = await renderArmoryHUD(
        user,
        userName,
        `Senjata ${WEAPON_DATA[old]?.name || old} berhasil dilepas.`
      );
      return ctx.reply(
        `🔓 Senjata *${WEAPON_DATA[old]?.name || old}* telah dilepas kembali ke tas.`
      );
    }
    if (target === "armor" || target === "zirah") {
      if (!user.equipped.armor) return ctx.warn("Kamu sedang tidak memakai baju zirah apapun.");
      const old = user.equipped.armor;
      user.equipped.armor = null;
      db.write(app.db);
      const hud = await renderArmoryHUD(
        user,
        userName,
        `Baju zirah ${ARMOR_DATA[old]?.name || old} berhasil dilepas.`
      );
      return ctx.reply(`🔓 Zirah *${ARMOR_DATA[old]?.name || old}* telah dilepas kembali ke tas.`);
    }
    if (target === "all" || target === "semua") {
      user.equipped.weapon = null;
      user.equipped.armor = null;
      db.write(app.db);
      return ctx.reply("🔓 Seluruh senjata dan baju zirah telah berhasil dilepas dari slot aktif.");
    }
  }
  if (action === "equip" || action === "pasang") {
    if (WEAPON_DATA[target]) {
      if ((user.inventory?.weapon?.[target] || 0) <= 0) {
        return ctx.fail(
          `Kamu tidak memiliki *${WEAPON_DATA[target].name}* di dalam tas. Tempa di *${prefix}craft*!`
        );
      }
      user.equipped.weapon = target;
      db.write(app.db);
      await ctx.react("⚔️");
      const stats = calcGearStats(user);
      const hud = await renderArmoryHUD(
        user,
        userName,
        `Senjata ${WEAPON_DATA[target].name} dipasang (+${stats.wpnTotalBonus} ATK).`
      );
      const buttons = [
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "🗼 Uji di Menara (.tower)",
            id: `${prefix}tower`
          })
        },
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "🔥 Tempa di Pandai Besi",
            id: `${prefix}forge select ${target}`
          })
        },
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "🎒 Cek Inventory",
            id: `${prefix}inv`
          })
        }
      ];
      const text =
        `Hi ${userName}!\nSenjata tempur berhasil dipasang ke slot aktif.\n\n` +
        `–  *W E A P O N  E Q U I P P E D*\n\n` +
        `┌  ◦  *Item* : ${WEAPON_DATA[target].name}\n` +
        `│  ◦  *Tempaan* : +${stats.wpnRefine} Refine Forge\n` +
        `│  ◦  *Total Output* : +${stats.wpnTotalBonus} ATK\n` +
        `└  ◦  *Total Serangan Karakter* : ${stats.finalAtk} ATK\n\n` +
        `Senjata siap dipakai untuk bertarung di Menara atau Boss Raid!`;
      const options = {
        image: hud.buffer,
        params: {
          bottom_sheet: {
            in_thread_buttons_limit: 2,
            list_title: "Weapon Equipped",
            button_title: "Aksi Selanjutnya"
          }
        },
        contextInfo: {
          mentionedJid: [sender]
        }
      };
      if (typeof ctx.send.cta === "function")
        return await ctx.send.cta(text, "bot-zapo • Armory", buttons, options);
      return await ctx.send.to(
        ctx.id,
        {
          image: hud.buffer,
          caption: text,
          mentions: [sender]
        },
        {
          quoted: msg
        }
      );
    }
    if (ARMOR_DATA[target]) {
      if ((user.inventory?.armor?.[target] || 0) <= 0) {
        return ctx.fail(
          `Kamu tidak memiliki *${ARMOR_DATA[target].name}* di dalam tas. Tempa di *${prefix}craft*!`
        );
      }
      user.equipped.armor = target;
      db.write(app.db);
      await ctx.react("🛡️");
      const stats = calcGearStats(user);
      const hud = await renderArmoryHUD(
        user,
        userName,
        `Baju zirah ${ARMOR_DATA[target].name} dipakai (+${stats.armTotalBonus} DEF).`
      );
      const buttons = [
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "🗼 Uji di Menara (.tower)",
            id: `${prefix}tower`
          })
        },
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "🔥 Tempa di Pandai Besi",
            id: `${prefix}forge select ${target}`
          })
        },
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "🎒 Cek Inventory",
            id: `${prefix}inv`
          })
        }
      ];
      const text =
        `Hi ${userName}!\nBaju zirah pelindung berhasil dipakai ke slot pertahanan.\n\n` +
        `–  *A R M O R  E Q U I P P E D*\n\n` +
        `┌  ◦  *Item* : ${ARMOR_DATA[target].name}\n` +
        `│  ◦  *Tempaan* : +${stats.armRefine} Refine Forge\n` +
        `│  ◦  *Total Output* : +${stats.armTotalBonus} DEF\n` +
        `└  ◦  *Total Pertahanan Karakter* : ${stats.finalDef} DEF\n\n` +
        `Ketahanan fisikmu meningkat untuk mereduksi damage musuh!`;
      const options = {
        image: hud.buffer,
        params: {
          bottom_sheet: {
            in_thread_buttons_limit: 2,
            list_title: "Armor Equipped",
            button_title: "Aksi Selanjutnya"
          }
        },
        contextInfo: {
          mentionedJid: [sender]
        }
      };
      if (typeof ctx.send.cta === "function")
        return await ctx.send.cta(text, "bot-zapo • Armory", buttons, options);
      return await ctx.send.to(
        ctx.id,
        {
          image: hud.buffer,
          caption: text,
          mentions: [sender]
        },
        {
          quoted: msg
        }
      );
    }
  }
}
export default {
  name: "equip",
  aliases: ["pasang", "unequip", "lepas", "equipment", "armory"],
  description:
    "Memasang dan melepas senjata atau zirah dengan sinkronisasi Refine Forge & Dynamic HTML Canvas",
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
      if (/^[.#/!]?(equip|pasang|unequip|lepas)\s+[a-zA-Z0-9_]+/i.test(text)) {
        return await handleEquipAction(sock, ctx, msg, sender, text);
      }
    } catch (e) {
      console.error("[EQUIP BEFORE ERROR]:", e);
    }
  },
  async execute({ sock, ctx, msg }) {
    try {
      db.ensureUser(ctx.sender, ctx.pushname);
      const user = app.db.user[ctx.sender];
      const prefix = ctx.prefix || ".";
      const cmd = (ctx.cmd || "").toLowerCase();
      const targetItem = (ctx.args[0] || "").toLowerCase().replaceAll(/\s+/g, "_");
      const userName = ctx.pushname || ctx.sender.split("@")[0];
      user.equipped = user.equipped || {
        weapon: null,
        armor: null
      };
      user.refine = user.refine || {};
      if (cmd === "unequip" || cmd === "lepas") {
        return await handleEquipAction(
          sock,
          ctx,
          msg,
          ctx.sender,
          `${prefix}unequip ${targetItem || "all"}`
        );
      }
      if (targetItem) {
        return await handleEquipAction(sock, ctx, msg, ctx.sender, `${prefix}equip ${targetItem}`);
      }
      const stats = calcGearStats(user);
      const hud = await renderArmoryHUD(user, userName, "Ruang ganti perlengkapan kerajaan.");
      const ownedWeapons = Object.keys(WEAPON_DATA).filter(
        k => (user.inventory?.weapon?.[k] || 0) > 0
      );
      const ownedArmors = Object.keys(ARMOR_DATA).filter(
        k => (user.inventory?.armor?.[k] || 0) > 0
      );
      const availableRows = [];
      for (const wKey of ownedWeapons) {
        const item = WEAPON_DATA[wKey];
        const isEquipped = user.equipped.weapon === wKey;
        const ref = user.refine?.[wKey] || 0;
        availableRows.push({
          title: `${item.emoji} ${item.name} ${ref > 0 ? `(+${ref})` : ""}`.slice(0, 24),
          description: `${isEquipped ? "● DIPAKAI | " : ""}+${item.atk + ref * 6} ATK`,
          id: `${prefix}equip ${wKey}`
        });
      }
      for (const aKey of ownedArmors) {
        const item = ARMOR_DATA[aKey];
        const isEquipped = user.equipped.armor === aKey;
        const ref = user.refine?.[aKey] || 0;
        availableRows.push({
          title: `${item.emoji} ${item.name} ${ref > 0 ? `(+${ref})` : ""}`.slice(0, 24),
          description: `${isEquipped ? "● DIPAKAI | " : ""}+${item.def + ref * 4} DEF`,
          id: `${prefix}equip ${aKey}`
        });
      }
      const buttons = [];
      if (availableRows.length > 0) {
        buttons.push({
          name: "single_select",
          buttonParamsJson: JSON.stringify({
            title: "⚔️ PILIH PERLENGKAPAN DARI TAS",
            sections: [
              {
                title: `Perlengkapan Milikmu (${availableRows.length} Buah)`,
                rows: availableRows
              }
            ]
          })
        });
      }
      buttons.push(
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "🔓 Lepas Senjata",
            id: `${prefix}lepas weapon`
          })
        },
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "🔓 Lepas Zirah",
            id: `${prefix}lepas armor`
          })
        },
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "🔥 Tempa (.forge)",
            id: `${prefix}forge`
          })
        }
      );
      const bodyText =
        `Hi ${userName}!\nBerikut adalah status perlengkapan tempur karakter kamu saat ini.\n\n` +
        `–  *E Q U I P M E N T  S T A T U S*\n\n` +
        `┌  ◦  *Senjata Aktif* : ${stats.wpnData ? `${stats.wpnData.name} (+${stats.wpnTotalBonus} ATK)` : "Tangan Kosong"}\n` +
        `│  ◦  *Tempaan Senjata* : +${stats.wpnRefine} Refine Stars\n` +
        `│  ◦  *Zirah Aktif* : ${stats.armData ? `${stats.armData.name} (+${stats.armTotalBonus} DEF)` : "Pakaian Biasa"}\n` +
        `│  ◦  *Tempaan Zirah* : +${stats.armRefine} Refine Stars\n` +
        `├  ◦  *Total Serangan Karakter* : ${stats.finalAtk} ATK\n` +
        `└  ◦  *Total Pertahanan Karakter* : ${stats.finalDef} DEF\n\n` +
        `Pilih perlengkapan dari daftar tas di bawah untuk mengganti perlengkapan aktif:`;
      const options = {
        image: hud.buffer,
        params: {
          bottom_sheet: {
            in_thread_buttons_limit: 2,
            divider_indices: [1],
            list_title: "Equipment Management",
            button_title: "Kelola Perlengkapan"
          }
        },
        mentions: [ctx.sender],
        contextInfo: {
          mentionedJid: [ctx.sender]
        }
      };
      if (typeof ctx.send.cta === "function")
        return await ctx.send.cta(bodyText, "bot-zapo • Armory Management", buttons, options);
      return await ctx.send.to(
        ctx.id,
        {
          image: hud.buffer,
          caption: bodyText,
          mentions: [ctx.sender]
        },
        {
          quoted: msg
        }
      );
    } catch (err) {
      console.error("[EQUIP ERROR]", err);
      ctx.fail(`Terjadi kendala pada armory: ${err.message}`);
    }
  }
};
