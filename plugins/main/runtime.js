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
    return ctx.answer(
      [
        `Bot menyala : ${formatTime(botMs)}`,
        `Sejak       : ${since} WITA`,
        `Server      : ${formatTime(os.uptime() * 1e3)}`,
        `Mode        : ${app.config?.self === true ? "self" : "public"}`
      ].join("\n"),
      { title: "Runtime" }
    );
  }
};
