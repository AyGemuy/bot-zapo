import { renderHtml } from "@/render/index.js";
import { render as htmlFile } from "@data/html/index.js";

function initClanDB() {
  if (!app.db) app.db = {};
  if (!app.db.clans) app.db.clans = {};
}

function generateClanHTML(clan) {
  const membersList = (clan.members || [])
    .slice(0, 5)
    .map(m => `<span>• @${m.split("@")[0]}</span>`)
    .join("<br>");
  return htmlFile("rpg/clan", { clan, membersList });
}
function renderHtmlToImage(html) {
  return renderHtml(html);
}
export default {
  name: "clan",
  aliases: ["klan", "guildwar", "benteng"],
  description: "Mendirikan klan bersama teman dan menaikkan level kas benteng aliansi",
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
      if (/^[.#/!]?clan\s+(create|donate|donasi)/i.test(text)) {
        initClanDB();
        db.ensureUser(sender, ctx.pushName);
        const user = app.db.user[sender];
        const parts = text.split(/\s+/);
        const action = parts[1].toLowerCase();
        if (action === "create") {
          const clanName = parts[2]?.toLowerCase();
          if (!clanName) return ctx.reply("Format: .clan create <NamaKlan>");
          if (user.clan) return ctx.fail("Kamu sudah terdaftar di klan lain!");
          if ((user.money || 0) < 25e4)
            return ctx.fail("Butuh Rp 250.000 untuk mendirikan bendera klan.");
          if (app.db.clans[clanName]) return ctx.fail("Nama klan tersebut sudah dipakai!");
          user.money -= 25e4;
          user.clan = clanName;
          app.db.clans[clanName] = {
            name: clanName,
            leader: sender,
            level: 1,
            treasury: 0,
            members: [sender]
          };
          db.write(app.db);
          return ctx.reply(
            `🏰 *KLAN BERHASIL DIDIRIKAN!*\n\nKlan *${clanName.toUpperCase()}* resmi berdiri dengan @${sender.split("@")[0]} sebagai komandan!`,
            {
              mentions: [sender]
            }
          );
        }
        if (action === "donate" || action === "donasi") {
          const amount = parseInt(parts[2]);
          if (!user.clan) return ctx.fail("Kamu belum bergabung di klan manapun!");
          if (isNaN(amount) || amount <= 0 || (user.money || 0) < amount) {
            return ctx.fail("Saldo tidak mencukupi untuk jumlah donasi tersebut.");
          }
          user.money -= amount;
          const clan = app.db.clans[user.clan];
          clan.treasury += amount;
          if (clan.treasury >= clan.level * 5e5) {
            clan.level += 1;
          }
          db.write(app.db);
          return ctx.reply(
            `🪙 *DONASI BENTENG BERHASIL!*\n\nMenyetor *Rp ${amount.toLocaleString("id-ID")}* ke kas klan *${clan.name.toUpperCase()}*!`
          );
        }
      }
    } catch (e) {
      console.error("[CLAN BEFORE ERROR]:", e);
    }
  },
  async execute({ sock, ctx, msg }) {
    try {
      initClanDB();
      db.ensureUser(ctx.sender, ctx.pushname);
      const user = app.db.user[ctx.sender];
      const prefix = ctx.prefix || ".";
      if (!user.clan || !app.db.clans[user.clan]) {
        return ctx.reply(
          `🏰 *ALIANSI & KLAN RPG* 🏰\n\nKamu belum memiliki klan!\n• Buat Klan Baru (Rp 250k): *${prefix}clan create <NamaKlan>*\n• Donasi Kas: *${prefix}clan donate <Jumlah>*`
        );
      }
      const clan = app.db.clans[user.clan];
      const html = generateClanHTML(clan);
      const { buffer } = await renderHtmlToImage(html);
      const buttons = [
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "🪙 Donasi 50k",
            id: `${prefix}clan donate 50000`
          })
        },
        {
          name: "quick_reply",
          buttonParamsJson: JSON.stringify({
            display_text: "🪙 Donasi 100k",
            id: `${prefix}clan donate 100000`
          })
        }
      ];
      const text = `🏰 *INFORMASI MARKAS BENTENG KLAN* 🏰\n\n• Nama: *${clan.name.toUpperCase()}*\n• Level: Benteng Lv. ${clan.level}\n• Total Kas: Rp ${clan.treasury.toLocaleString("id-ID")}\n• Anggota: ${clan.members.length}/10 Petualang`;
      const options = {
        image: buffer,
        contextInfo: {
          mentionedJid: clan.members
        }
      };
      if (typeof ctx.send.cta === "function")
        return await ctx.send.cta(text, "bot-zapo • Clan System", buttons, options);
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
