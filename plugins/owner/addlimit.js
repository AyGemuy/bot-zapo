import { app } from "../../src/core/state.js";
import { makeJid } from "../../src/core/tools.js";
import db from "../../src/db/index.js";

export default {
  name: "addlimit",
  aliases: ["tambahlimit", "addlmt"],
  description: "Tambah limit user (Owner)",
  category: "Owner",
  owner: true,
  async run({ sock, ctx, msg }) {
    try {
      if (!ctx.args || ctx.args.length < 2) {
        return ctx.reply(`–  *A D D  L I M I T*

┌  ◦  *Format* : ${ctx.prefix}addlimit <nomor> <jumlah>
└  ◦  *Example* : ${ctx.prefix}addlimit 628xxx 50`);
      }
      const jid = makeJid(ctx.args[0]);
      const amount = parseInt(ctx.args[1], 10);
      if (isNaN(amount) || amount <= 0) return ctx.reply("❌ Jumlah limit tidak valid.");
      db.ensureUser(jid, jid.split("@")[0]);
      app.db.user[jid].limit = (app.db.user[jid].limit ?? 0) + amount;
      await db.write(app.db).catch(() => {});
      const targetNum = jid.split("@")[0];
      const resText = `–  *A D D  L I M I T*

┌  ◦  *Target* : @${targetNum}
│  ◦  *Added* : +${amount} Limit
└  ◦  *Total* : ${app.db.user[jid].limit} Limit`;
      ctx.reply(resText, {
        mentions: [jid]
      });
    } catch (e) {
      ctx.reply(`❌ Error: ${e.message}`);
    }
  }
};
