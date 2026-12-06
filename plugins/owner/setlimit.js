import { app } from "../../src/core/state.js";
import { makeJid } from "../../src/core/tools.js";
import db from "../../src/db/index.js";

export default {
  name: "setlimit",
  aliases: ["setlmt"],
  description: "Set limit user ke nilai tertentu (Owner)",
  category: "Owner",
  owner: true,
  async run({ sock, ctx, msg }) {
    try {
      if (!ctx.args || ctx.args.length < 2) {
        return ctx.reply(`–  *S E T  L I M I T*

┌  ◦  *Format* : ${ctx.prefix}setlimit <nomor> <jumlah>
└  ◦  *Example* : ${ctx.prefix}setlimit 628xxx 100`);
      }
      const jid = makeJid(ctx.args[0]);
      const amount = parseInt(ctx.args[1], 10);
      if (isNaN(amount) || amount < 0) return ctx.reply("❌ Jumlah limit tidak valid.");
      db.ensureUser(jid, jid.split("@")[0]);
      app.db.user[jid].limit = amount;
      await db.write(app.db).catch(() => {});
      const targetNum = jid.split("@")[0];
      const resText = `–  *S E T  L I M I T*

┌  ◦  *Target* : @${targetNum}
└  ◦  *Current Limit* : ${amount} Limit`;
      ctx.reply(resText, {
        mentions: [jid]
      });
    } catch (e) {
      ctx.reply(`❌ Error: ${e.message}`);
    }
  }
};
