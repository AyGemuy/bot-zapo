import os from "node:os";

import { formatTime } from "@/helper/utils/util.js";

export default {
  name: "runtime",
  aliases: ["rt", "uptime"],
  description: "Lama bot dan server sudah menyala",
  category: "Main",
  async execute({ ctx, app }) {
    const botMs = Date.now() - (app.runtime?.startTime || Date.now() - process.uptime() * 1e3);
    const since = new Date(Date.now() - botMs).toLocaleString("id-ID", {
      timeZone: "Asia/Makassar",
      dateStyle: "medium",
      timeStyle: "short"
    });
    const fields = [
      ["Bot menyala", formatTime(botMs)],
      ["Sejak", `${since} WITA`],
      ["Server", formatTime(os.uptime() * 1e3)],
      ["Mode", app.config?.self === true ? "self" : "public"]
    ];
    try {
      return await ctx.send.card({
        title: `⏱️ Runtime — ${app.config?.name || "Bot"}`,
        fields,
        footer: "Bot aktif & siap melayani"
      });
    } catch (e) {
      console.error("[RUNTIME] card gagal:", e);
      return ctx.answer(fields.map(([k, v]) => `${k} : ${v}`).join("\n"), { title: "Runtime" });
    }
  }
};
