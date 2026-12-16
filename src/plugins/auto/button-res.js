import chalk from "chalk";

import { logRun, once, runAs, toCommand } from "@/core/respond.js";

// Tombol / list / pilihan (buttons, template, list select, native flow quick_reply & single_select) → perintah bot.
// Handler sudah menjalankan tombol yang id-nya langsung berupa perintah. Hook ini menangani sisanya: id bukan perintah
// tetapi label/judulnya perintah, id berupa JSON/kunci lain (row_id, button_id, cmd, ...), atau perintah tanpa prefix.
// Config: buttonResponse:false (mati).
export default {
  name: "buttonres",
  aliases: ["onbutton", "onselect"],
  description:
    "Merespons tombol, list, dan pilihan (selected) menjadi perintah bot secara otomatis",
  category: "Auto",
  async execute() {},
  async before({ msg: m, sock, ctx, cmd, command, app }) {
    try {
      const reply = ctx.replyInfo;
      if (!reply || ctx.isButtonReply || command || app.config?.buttonResponse === false) return;
      const loader = cmd || app.runtime.loader;
      const opt = { loader, prefix: ctx.prefix || "." };
      const hit = toCommand(reply.id, opt) ?? toCommand(reply.label, opt);
      if (!hit) return;
      if (!once("button", m.key?.id, hit.text)) return true;
      logRun("BUTTON", ctx.sender, "memilih", hit.text, reply.label ? `(${reply.label})` : "");
      await runAs({
        sock,
        ctx,
        msg: m,
        text: hit.text,
        kind: "button",
        from: ctx.sender,
        origId: m.key?.id,
        loader,
        flags: { isButtonReply: true, selectedId: reply.id }
      });
      return true;
    } catch (e) {
      console.error(chalk.red("[BUTTON HANDLER ERROR]"), e);
    }
  }
};
