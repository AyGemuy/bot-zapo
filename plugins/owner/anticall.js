import { app } from "../../src/core/state.js";
import db from "../../src/db/index.js";

// .anticall on|off|block|unblock|status — atur penolakan panggilan otomatis (config runtime; tidak menyentuh sesi)
export default {
  name: "anticall",
  aliases: ["antitelpon", "tolakcall"],
  description: "Atur anti-call: tolak panggilan masuk otomatis (on/off/block/status)",
  category: "Owner",
  owner: true,
  example: ".anticall on | off | block | unblock | status",
  async run({ sock, ctx }) {
    const a = String(ctx.args?.[0] || "status").toLowerCase();
    const c = app.config;
    if (["on", "aktif", "1"].includes(a)) c.anticall = true;
    else if (["off", "mati", "0"].includes(a)) c.anticall = false;
    else if (a === "block") {
      c.anticall = true;
      c.anticallBlock = true;
    } else if (a === "unblock") c.anticallBlock = false;
    else if (a !== "status")
      return ctx.reply(
        "–  *A N T I - C A L L*\n\nFormat: *.anticall on | off | block | unblock | status*"
      );
    try {
      app.db.settings ||= {};
      app.db.settings.anticall = Boolean(c.anticall);
      app.db.settings.anticallBlock = Boolean(c.anticallBlock);
      db.write(app.db);
    } catch {}
    return ctx.reply(
      `–  *A N T I - C A L L*\n\n┌ ◦ *Tolak panggilan* : ${c.anticall ? "AKTIF" : "mati"}\n│ ◦ *Blokir penelpon* : ${c.anticallBlock ? "ya" : "tidak"}\n└ ◦ *Sesi* : tidak terpengaruh (panggilan ditolak tanpa logout)`
    );
  }
};
