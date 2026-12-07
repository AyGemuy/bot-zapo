import * as tools from "@/core/tools.js";
import db from "@/db/index.js";
export default {
  name: "addowner",
  aliases: ["tambahowner"],
  description: "Menambahkan nomor ke daftar owner",
  category: "Owner",
  owner: true,
  async execute({ sock, ctx, msg, app }) {
    const prefix = ctx.prefix || ".";
    try {
      const raw = ctx.args[0]?.replace(/\D/g, "") || "";
      const jid = raw ? tools.makeJid(raw) : ctx.quoted?.sender;
      if (!jid) {
        return ctx.reply(`–  *A D D  O W N E R*

Silakan tentukan nomor target atau reply pesan pengguna yang ingin dijadikan owner.

┌  ◦  *Format* : ${prefix}addowner <nomor>
└  ◦  *Example* : ${prefix}addowner 6281234567890`);
      }
      if (typeof ctx.react === "function") await ctx.react("⏳");
      const noJid = jid.split("@")[0];
      tools.ensureUser(jid, noJid);
      if (!app.db.user[jid]) app.db.user[jid] = {};
      app.db.user[jid].ownerAcces = true;
      if (!app.config.owner) app.config.owner = [];
      if (!app.config.owner.includes(noJid)) {
        app.config.owner.push(noJid);
      }
      if (typeof db.write === "function") {
        db.write(app.db);
      }
      const successText = `–  *A D D  O W N E R*

┌  ◦  *Status* : Sukses
│  ◦  *Target* : @${noJid}
└  ◦  *Akses* : Owner Level Granted

Nomor tersebut telah berhasil diberikan hak akses penuh sebagai owner bot.`;
      await ctx.send.to(
        ctx.id,
        {
          text: successText,
          mentions: [jid]
        },
        {
          quoted: msg
        }
      );
      if (typeof ctx.react === "function") await ctx.react("✅");
    } catch (e) {
      if (typeof ctx.react === "function") await ctx.react("❌");
      ctx.fail(`Error: ${e.message}`);
    }
  }
};
