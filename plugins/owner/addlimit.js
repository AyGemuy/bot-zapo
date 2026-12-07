import { makeJid } from "@/core/tools.js";
import db from "@/db/index.js";

export default {
  name: "addlimit",
  aliases: ["tambahlimit", "addlmt"],
  description: "Tambah limit user (Owner)",
  category: "Owner",
  owner: true,
  async execute({ sock, ctx, msg, app }) {
    try {
      if (!ctx.args || ctx.args.length < 2) {
        return ctx.reply(`–  *A D D  L I M I T*

┌  ◦  *Format* : ${ctx.prefix}addlimit <nomor> <jumlah>
└  ◦  *Example* : ${ctx.prefix}addlimit 628xxx 50`);
      }
      const jid = makeJid(ctx.args[0]);
      const amount = parseInt(ctx.args[1], 10);
      if (isNaN(amount) || amount <= 0) return ctx.fail("Jumlah limit tidak valid.");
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
      ctx.fail(`Error: ${e.message}`);
    }
  }
};
