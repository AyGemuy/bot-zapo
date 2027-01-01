import { renderHtml } from "@/render/index.js";
import { render as htmlFile } from "@data/html/index.js";
const CLASSES = {
  warrior: {
    name: "Berserker Warrior",
    icon: "⚔️",
    desc: "Pejuang garis depan dengan tebasan fisik mematikan.",
    bonusAtk: 45,
    bonusDef: 15,
    bonusHp: 150,
    bonusMp: 0,
    skill: "Bloodlust Strike (Lifesteal 20%)"
  },
  mage: {
    name: "Archmage Elementalist",
    icon: "🔮",
    desc: "Penyihir agung pengendali elemen dan kapasitas mana raksasa.",
    bonusAtk: 60,
    bonusDef: 5,
    bonusHp: 50,
    bonusMp: 200,
    skill: "Meteor Fall (AoE Magic Burst)"
  },
  archer: {
    name: "Shadow Ranger",
    icon: "🏹",
    desc: "Penembak jitu berkecepatan tinggi dengan serangan kritikal akurat.",
    bonusAtk: 40,
    bonusDef: 10,
    bonusHp: 80,
    bonusMp: 60,
    skill: "Deadly Snipe (Critical Rate +35%)"
  },
  paladin: {
    name: "Holy Crusader",
    icon: "🛡️",
    desc: "Ksatria suci bertameng baja yang hampir mustahil ditembus musuh.",
    bonusAtk: 25,
    bonusDef: 45,
    bonusHp: 300,
    bonusMp: 80,
    skill: "Divine Barrier (Reflect 30% DMG)"
  }
};

function generateClassHTML(data) {
  const { playerName, currentClass, classes } = data;
  let cardsHTML = "";
  for (const [key, c] of Object.entries(classes)) {
    const isSelected = currentClass === key;
    cardsHTML += `
      <div class="class-card ${isSelected ? "selected" : ""}">
        <div class="class-badge">${isSelected ? "AKTIF SAAT INI" : "TERSEDIA"}</div>
        <div class="class-icon">${c.icon}</div>
        <div class="class-name">${c.name}</div>
        <div class="class-desc">${c.desc}</div>
        <div class="stat-pills">
          <span>⚔️ +${c.bonusAtk} ATK</span>
          <span>🛡️ +${c.bonusDef} DEF</span>
          <span>🩸 +${c.bonusHp} HP</span>
          <span>🔷 +${c.bonusMp} MP</span>
        </div>
        <div class="skill-tag">⚡ ${c.skill}</div>
      </div>
    `;
  }
  return htmlFile("rpg/class", { playerName, cardsHTML });
}
function renderHtmlToImage(html) {
  return renderHtml(html);
}
export default {
  name: "class",
  aliases: ["job", "awakening", "profesi"],
  description: "Memilih spesialisasi Class karakter RPG untuk memperoleh buff stat masif",
  category: "RPG",
  register: true,
  async before({ msg, sock, ctx, app }) {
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
      if (/^[.#/!]?class\s+(pick|pilih|warrior|mage|archer|paladin)/i.test(text)) {
        const parts = text.split(/\s+/);
        const target = (parts[2] || parts[1]).toLowerCase();
        if (!CLASSES[target]) return;
        db.ensureUser(sender, ctx.pushName);
        const user = app.db.user[sender];
        const prefix = ctx.prefix || ".";
        if (user.jobClass === target) {
          return ctx.warn(`Kamu sudah mengemban profesi *${CLASSES[target].name}*!`);
        }
        const cost = user.jobClass ? 1e5 : 0;
        if (user.money < cost) {
          return ctx.fail(
            `Biaya ganti class adalah *Rp ${cost.toLocaleString("id-ID")}* (Saldo: Rp ${(user.money || 0).toLocaleString("id-ID")}).`
          );
        }
        user.money -= cost;
        user.jobClass = target;
        db.write(app.db);
        const c = CLASSES[target];
        return ctx.reply(
          `🎉 *CLASS AWAKENING BERHASIL!* 🎉\n\nKamu kini resmi menjadi *${c.name}*!\n• +${c.bonusAtk} ATK | +${c.bonusDef} DEF\n• +${c.bonusHp} Max HP | +${c.bonusMp} Max MP\n• Skill Pasif: *${c.skill}*!`
        );
      }
    } catch (e) {
      console.error("[CLASS BEFORE ERROR]:", e);
    }
  },
  async execute({ sock, ctx, msg, app }) {
    try {
      db.ensureUser(ctx.sender, ctx.pushname);
      const user = app.db.user[ctx.sender];
      const prefix = ctx.prefix || ".";
      const userName = ctx.pushname || ctx.sender.split("@")[0];
      const html = generateClassHTML({
        playerName: userName,
        currentClass: user.jobClass || null,
        classes: CLASSES
      });
      const { buffer } = await renderHtmlToImage(html);
      const buttons = [
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "⚔️ Warrior",
            id: `${prefix}class warrior`
          })
        },
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "🔮 Mage",
            id: `${prefix}class mage`
          })
        },
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "🏹 Archer",
            id: `${prefix}class archer`
          })
        },
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "🛡️ Paladin",
            id: `${prefix}class paladin`
          })
        }
      ];
      const text =
        `⚔️ *AULA SPESIALISASI CLASS KARAKTER* ⚔️\n\n` +
        `• 👤 *Player:* @${userName}\n` +
        `• 🎖️ *Class Aktif:* ${user.jobClass ? CLASSES[user.jobClass].name : "Belum Memilih Class"}\n\n` +
        `_Pilih class di bawah untuk mengaktifkan pohon kekuatanmu:_`;
      const options = {
        image: buffer,
        params: {
          bottom_sheet: {
            in_thread_buttons_limit: 2,
            list_title: "Class List",
            button_title: "Opsi Profesi"
          }
        },
        contextInfo: {
          mentionedJid: [ctx.sender]
        }
      };
      if (typeof ctx.send.cta === "function")
        return await ctx.send.cta(text, "bot-zapo • Class System", buttons, options);
      return await ctx.send.to(
        ctx.id,
        {
          image: buffer,
          caption: text,
          mentions: [ctx.sender]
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
