import { add as rpgAdd, levelUp as rpgLevelUp } from "@/rpg/core.js";
import { renderHtml } from "@/render/index.js";
import { render as htmlFile } from "@data/html/index.js";
const DUNGEON_MONSTERS = [
  {
    name: "Goblin Thief",
    icon: "👺",
    hp: 110,
    atk: 18,
    def: 6,
    exp: 45,
    money: 1500,
    ore: "coal",
    crate: "common"
  },
  {
    name: "Orc Berserker",
    icon: "👹",
    hp: 240,
    atk: 35,
    def: 12,
    exp: 90,
    money: 3e3,
    ore: "iron",
    crate: "uncommon"
  },
  {
    name: "Undead Knight",
    icon: "💀",
    hp: 380,
    atk: 52,
    def: 22,
    exp: 180,
    money: 5500,
    ore: "gold",
    crate: "uncommon"
  },
  {
    name: "Lava Golem",
    icon: "🗿",
    hp: 600,
    atk: 72,
    def: 35,
    exp: 350,
    money: 9500,
    ore: "diamond",
    crate: "legendary"
  },
  {
    name: "Ancient Wyvern",
    icon: "🐉",
    hp: 1e3,
    atk: 105,
    def: 55,
    exp: 700,
    money: 25e3,
    ore: "platinum",
    crate: "mythic"
  }
];
const WEAPON_BONUS = {
  sword_stone: 8,
  sword_iron: 18,
  sword_diamond: 35,
  sword_light: 60,
  sword_dark: 85
};
const ARMOR_BONUS = {
  armor_leather: 6,
  armor_iron: 15,
  armor_crystal: 32
};
const SESSION_TIMEOUT = 2 * 60 * 1e3;

function checkLevelUp(user) {
  return rpgLevelUp(user);
}

function calcFullFightStats(user) {
  const wpnKey = user.equipped?.weapon;
  const armKey = user.equipped?.armor;
  const wpnBase = WEAPON_BONUS[wpnKey] || 0;
  const armBase = ARMOR_BONUS[armKey] || 0;
  const wpnRefine = user.refine?.[wpnKey] || 0;
  const armRefine = user.refine?.[armKey] || 0;
  const strBonus = (user.stats?.str || 10) * 2;
  const vitBonus = (user.stats?.vit || 10) * 1;
  const now = Date.now();
  let foodAtkBonus = 0;
  let foodDefBonus = 0;
  if (user.buffs?.atk && user.buffs.atk.expireTime > now) foodAtkBonus = user.buffs.atk.val || 0;
  if (user.buffs?.def && user.buffs.def.expireTime > now) foodDefBonus = user.buffs.def.val || 0;
  let petAtkBonus = 0;
  if (user.pet && user.pet.type === "wolf") petAtkBonus = 8 + user.pet.level * 2;
  const totalAtk =
    (user.atk || 10) + wpnBase + wpnRefine * 6 + strBonus + foodAtkBonus + petAtkBonus;
  const totalDef = (user.def || 5) + armBase + armRefine * 4 + vitBonus + foodDefBonus;
  return {
    totalAtk,
    totalDef,
    wpnRefine,
    armRefine
  };
}

function generateDungeonHTML(data) {
  const {
    floor,
    playerName,
    playerHp,
    playerHpMax,
    playerMana,
    playerManaMax,
    totalAtk,
    totalDef,
    monster,
    monsterHp,
    monsterMaxHp,
    battleLog
  } = data;
  const hpPct = Math.max(0, Math.min(100, Math.round((playerHp / playerHpMax) * 100)));
  const mpPct = Math.max(0, Math.min(100, Math.round((playerMana / playerManaMax) * 100)));
  const monHpPct = Math.max(0, Math.min(100, Math.round((monsterHp / monsterMaxHp) * 100)));
  return htmlFile("rpg/dungeon", { floor, playerName, playerHp, playerHpMax, hpPct, playerMana, playerManaMax, mpPct, totalAtk, totalDef, monster, Math, monsterHp, monsterMaxHp, monHpPct, battleLog });
}
function renderHtmlToImage(html) {
  return renderHtml(html);
}
async function renderDungeonBattleUI(sock, ctx, user, session, battleLog = "") {
  const prefix = ctx.prefix || ".";
  const userName = user.name || ctx.pushname || ctx.sender.split("@")[0];
  const { totalAtk, totalDef } = calcFullFightStats(user);
  const html = generateDungeonHTML({
    floor: session.floor,
    playerName: userName,
    playerHp: user.hp || 100,
    playerHpMax: user.hpMax || 100,
    playerMana: user.mana || 50,
    playerManaMax: user.manaMax || 50,
    totalAtk,
    totalDef,
    monster: session.monster,
    monsterHp: session.monsterHp,
    monsterMaxHp: session.monsterMaxHp,
    battleLog
  });
  const { buffer } = await renderHtmlToImage(html);
  const text =
    `–  *D U N G E O N  B A T T L E  F L O O R  ${session.floor}*\n\n` +
    `• 👤 *Player:* @${ctx.sender.split("@")[0]} (Lv. ${user.level})\n` +
    `• 🩸 *HP:* ${user.hp}/${user.hpMax} | 🔷 *MP:* ${user.mana}/${user.manaMax}\n` +
    `• 👹 *Enemy:* ${session.monster.name} (${session.monsterHp}/${session.monsterMaxHp} HP)\n\n` +
    `${battleLog ? `📜 *Log:* ${battleLog}\n\n` : ""}` +
    `_Pilih tindakan tempur kamu melalui tombol di bawah:_`;
  const buttons = [
    {
      name: "quick_reply",
      buttonParamsJson: JSON.stringify({
        display_text: "🗡️ Serang Fisik",
        id: `${prefix}dungeon serang`
      })
    },
    {
      name: "quick_reply",
      buttonParamsJson: JSON.stringify({
        display_text: "🔮 Skill Sihir (20 MP)",
        id: `${prefix}dungeon sihir`
      })
    },
    {
      name: "quick_reply",
      buttonParamsJson: JSON.stringify({
        display_text: "🧪 Minum Potion",
        id: `${prefix}dungeon heal`
      })
    },
    {
      name: "quick_reply",
      buttonParamsJson: JSON.stringify({
        display_text: "🏃 Kabur",
        id: `${prefix}dungeon kabur`
      })
    }
  ];
  const options = {
    image: buffer,
    params: {
      bottom_sheet: {
        in_thread_buttons_limit: 2,
        list_title: "Battle Actions",
        button_title: "Aksi Tempur"
      }
    },
    contextInfo: {
      mentionedJid: [ctx.sender]
    }
  };
  if (typeof ctx.send.cta === "function")
    return await ctx.send.cta(text, "bot-zapo • Dungeon Raid", buttons, options);
  return await ctx.send.to(
    ctx.id,
    {
      image: buffer,
      caption: text,
      mentions: [ctx.sender]
    },
    {
      quoted: ctx.msg
    }
  );
}
export default {
  name: "dungeon",
  aliases: ["petualang"],
  description:
    "Menjelajahi dungeon bersesi realtime dan mengalahkan monster dengan Dynamic HTML Canvas",
  category: "RPG",
  register: true,
  async before({ msg, sock, ctx, app }) {
    try {
      const sender = ctx.sender;
      const user = app.db?.user?.[sender];
      if (!user || !user.dungeonSession) return;
      const now = Date.now();
      if (user.dungeonSession.expiresAt && now > user.dungeonSession.expiresAt) {
        delete user.dungeonSession;
        db.write(app.db);
        return ctx.reply("⏳ Sesi pertempuran dungeon telah kadaluarsa karena tidak ada respon.");
      }
      const raw = (ctx.text || ctx.body || "").toLowerCase().trim();
      const prefix = ctx.prefix || ".";
      const userName = user.name || ctx.pushname || sender.split("@")[0];
      if (
        ["serang", "attack", "sihir", "magic", "heal", "potion", "kabur", "run"].some(cmd =>
          raw.endsWith(cmd)
        )
      ) {
        const action = raw.replace(/^[.!/#]?\s*(dungeon|adv|adventure)\s*/i, "").trim();
        const session = user.dungeonSession;
        const { totalAtk, totalDef } = calcFullFightStats(user);
        let log = "";
        if (action === "kabur" || action === "run") {
          delete user.dungeonSession;
          db.write(app.db);
          await ctx.react("🏃");
          return ctx.reply(
            `🏃 kamu berhasil mundur dan melarikan diri dari *${session.monster.name}*!`
          );
        }
        if (action === "heal" || action === "potion") {
          const hasPotion = (user.inventory?.drink?.mana_potion || 0) > 0;
          const hasFood = (user.inventory?.food?.grilled_fish || 0) > 0;
          if (hasPotion || hasFood) {
            let healVal = 50;
            if (hasFood) {
              user.inventory.food.grilled_fish -= 1;
              healVal = 60;
            } else {
              user.inventory.drink.mana_potion -= 1;
              healVal = 40;
            }
            user.hp = Math.min(user.hpMax || 100, (user.hp || 0) + healVal);
            log = `🧪 Kamu mengonsumsi perbekalan dan memulihkan *+${healVal} HP*!`;
          } else {
            return ctx.fail("Kamu tidak memiliki potion atau makanan pemulih di tas!");
          }
        }
        if (action === "sihir" || action === "magic") {
          if ((user.mana || 0) < 20) {
            return ctx.fail("Mana tidak cukup untuk merapal mantra! (Butuh minimal 20 MP)");
          }
          user.mana -= 20;
          const magicDmg = Math.max(
            25,
            Math.floor(totalAtk * 1.8 - session.monster.def * 0.2 + Math.random() * 20)
          );
          session.monsterHp -= magicDmg;
          log = `🔮 Serangan sihir kosmikmu menghantam *${magicDmg} DMG*! (-20 MP)`;
        }
        if (action === "serang" || action === "attack") {
          const dmg = Math.max(
            12,
            Math.floor(totalAtk - session.monster.def * 0.35 + Math.random() * 12)
          );
          session.monsterHp -= dmg;
          log = `🗡️ Tebasan senjatamu melukai musuh sebesar *${dmg} DMG*!`;
        }
        if (session.monsterHp <= 0) {
          const m = session.monster;
          delete user.dungeonSession;
          user.exp = (user.exp || 0) + m.exp;
          user.money = (Number(user.money) || 0) + m.money;
          user.inventory = user.inventory || {};
          user.inventory.ores = user.inventory.ores || {};
          user.inventory.crate = user.inventory.crate || {};
          if (m.ore) user.inventory.ores[m.ore] = (user.inventory.ores[m.ore] || 0) + 1;
          if (m.crate) user.inventory.crate[m.crate] = (user.inventory.crate[m.crate] || 0) + 1;
          if (Math.random() < 0.5) rpgAdd(user, "material.meat", 1); // daging untuk .cook
          const lvlResult = checkLevelUp(user);
          db.write(app.db);
          await ctx.react("🏆");
          let winText =
            `🎉 *VICTORY! ${m.name.toUpperCase()} BERHASIL DITUMBANGKAN!* 🎉\n\n` +
            `–  *R E W A R D*\n\n` +
            `┌  ◦  *Balance* : +Rp ${m.money.toLocaleString("id-ID")}\n` +
            `├  ◦  *Exp* : +${m.exp} XP\n` +
            `├  ◦  *Mineral Drop* : +1x ${m.ore.toUpperCase()}\n` +
            `└  ◦  *Peti Harta* : +1x ${m.crate.toUpperCase()} Crate\n\n`;
          if (lvlResult.isLevelUp) {
            winText += `🌟 *LEVEL UP!* Level karakter naik ke *Lv. ${lvlResult.newLevel}*! Darah & Mana pulih penuh.\n\n`;
          }
          const winButtons = [
            {
              name: "quick_reply",
              buttonParamsJson: JSON.stringify({
                display_text: "⚔️ Dungeon Lagi",
                id: `${prefix}dungeon`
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
          return await ctx.send.to(
            ctx.id,
            {
              text: winText
            },
            {
              quoted: msg
            }
          );
        }
        const enemyDmg = Math.max(
          6,
          Math.floor(session.monster.atk - totalDef * 0.45 + Math.random() * 8)
        );
        user.hp = Math.max(0, (user.hp || 100) - enemyDmg);
        log += `\n💥 ${session.monster.name} membalas dan melukaimu sebesar *-${enemyDmg} HP*!`;
        if (user.hp <= 0) {
          delete user.dungeonSession;
          user.hp = Math.floor((user.hpMax || 100) * 0.25);
          user.exp = Math.max(0, (user.exp || 0) - 50);
          db.write(app.db);
          await ctx.react("☠️");
          return ctx.reply(
            `💀 *KAMU TEWAS DI DUNGEON!* 💀\n\nTubuhmu diangkut keluar dalam kondisi kritis (-50 XP). Beristirahatlah dengan *${prefix}rest*!`
          );
        }
        session.expiresAt = Date.now() + SESSION_TIMEOUT;
        db.write(app.db);
        await renderDungeonBattleUI(sock, ctx, user, session, log);
        return true;
      }
    } catch (err) {
      console.error("[Dungeon Before Error]:", err);
    }
  },
  async execute({ sock, ctx, msg, app }) {
    try {
      db.ensureUser(ctx.sender, ctx.pushname);
      const user = app.db.user[ctx.sender];
      const prefix = ctx.prefix || ".";
      const now = Date.now();
      if (user.dungeonSession) {
        if (user.dungeonSession.expiresAt && now > user.dungeonSession.expiresAt) {
          delete user.dungeonSession;
          db.write(app.db);
        } else {
          return await renderDungeonBattleUI(
            sock,
            ctx,
            user,
            user.dungeonSession,
            "Pertarunganmu masih aktif di dungeon!"
          );
        }
      }
      if ((user.hp || 100) < 30) {
        return ctx.fail(
          `Tubuhmu terlalu lemah (*${user.hp}/${user.hpMax} HP*). Pulihkan diri dengan *${prefix}rest* sebelum masuk dungeon!`
        );
      }
      const COOLDOWN = 2 * 60 * 1e3;
      if (user.cooldown?.dungeon && now - user.cooldown.dungeon < COOLDOWN) {
        const sisa = COOLDOWN - (now - user.cooldown.dungeon);
        const m = Math.floor(sisa / 6e4);
        const s = Math.floor((sisa % 6e4) / 1e3);
        return ctx.reply(`⏳ Kamu masih kelelahan sehabis menjelajah. Tunggu *${m}m ${s}s* lagi.`);
      }
      const floorIdx = Math.min(
        DUNGEON_MONSTERS.length - 1,
        Math.floor(((user.level || 1) - 1) / 3)
      );
      const monster = DUNGEON_MONSTERS[floorIdx];
      user.dungeonSession = {
        floor: floorIdx + 1,
        monster,
        monsterHp: monster.hp,
        monsterMaxHp: monster.hp,
        createdAt: now,
        expiresAt: now + SESSION_TIMEOUT
      };
      user.cooldown = user.cooldown || {};
      user.cooldown.dungeon = now;
      db.write(app.db);
      await ctx.react("⚔️");
      await renderDungeonBattleUI(
        sock,
        ctx,
        user,
        user.dungeonSession,
        `Kamu memasuki lantai ${floorIdx + 1} dan berhadapan dengan *${monster.name}*!`
      );
    } catch (err) {
      console.error("[Dungeon Execute Error]:", err);
      ctx.fail(`Terjadi kendala di dungeon: ${err.message}`);
    }
  }
};
