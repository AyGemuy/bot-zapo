import { app } from "../../src/core/state.js";
import db from "../../src/db/index.js";
export default {
  name: "resetlimit",
  aliases: ["resetlmt", "resetallimit"],
  description: "Reset limit semua user (Owner)",
  category: "Owner",
  owner: true,
  async execute(sock, ctx, msg) {
    try {
      const defaultLimit = app.config?.defaultLimit || 20;
      const count = db.resetAllLimits(defaultLimit);
      db.write(app.db);
      ctx.reply(
        `✅ *Reset Limit Berhasil*\n\n` +
          `👥 Total user direset: *${count}*\n` +
          `💳 Limit default: *${defaultLimit}*\n\n` +
          `ℹ️ User owner & premium tidak terpengaruh.`
      );
    } catch (e) {
      ctx.reply(`❌ Error: ${e.message}`);
    }
  }
};
