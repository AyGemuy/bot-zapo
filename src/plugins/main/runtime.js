import os from "node:os";

import { formatTime } from "@/helper/utils/util.js";
import { richReport } from "@/ui/rich-info.js";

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
    const sent = await richReport(ctx, {
      title: `⏱️ Runtime — ${app.config?.name || "Bot"}`,
      tables: [[["Bagian", "Nilai"], ...fields]],
      tip: "Bot aktif & siap melayani",
      footer: app.config?.footer || ""
    });
    if (!sent) return ctx.answer(fields.map(([k, v]) => `▸ *${k}* : ${v}`).join("\n"), { title: "Runtime" });
    return sent;
  }
};
