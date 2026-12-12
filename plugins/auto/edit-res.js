import chalk from "chalk";

import * as serialize from "@/client/serialize.js";
import { onMsg } from "@/core/handler.js";

// Pesan yang DIEDIT menjadi perintah (seperti pollresponse untuk vote): app.js mendeteksi edit (termasuk edit terenkripsi
// yang sudah didekripsi zapo-js) lalu meneruskannya ke handler dengan ctx.isEdited = true. Hook before() di sini menjalankannya
// ulang sebagai pesan baru (id baru) bila teks hasil edit adalah perintah berawalan prefix.
// Tanpa plugin ini, edit tetap dieksekusi biasa oleh handler. Matikan lewat config: editResponse: false.
export default {
  name: "editedcmd",
  aliases: ["editcmd", "onedit"],
  description: "Mengeksekusi pesan yang diedit menjadi perintah bot secara otomatis",
  category: "Auto",
  async execute() {},
  async before({ msg: m, sock, ctx, cmd, app }) {
    try {
      if (!ctx.isEdited || ctx.isEditReplay || app.config?.editResponse === false) return;
      const text = String(ctx.text ?? ctx.body ?? "").trim();
      const prefix = ctx.prefix || ".";
      if (!text.startsWith(prefix) || text.length <= prefix.length) return; // edit biasa (bukan perintah) diabaikan
      const chatId = serialize.decodeJid(ctx.chat || ctx.id || m.key?.remoteJid);
      if (!chatId) return;
      const origId = m.key?.id ?? ctx.key?.id;
      // satu eksekusi per versi teks (event edit ganda: protocol + addon)
      const lockKey = `edit_action:${origId}_${text}`;
      app.runtime.eventLocks ??= new Set();
      if (app.runtime.eventLocks.has(lockKey)) return true;
      app.runtime.eventLocks.add(lockKey);
      setTimeout(() => app.runtime.eventLocks.delete(lockKey), 3e3);

      const sender = ctx.sender || serialize.decodeJid(m.key?.participant || m.key?.remoteJid);
      const prev = app.caches.messages?.get(origId)?.editedFrom;
      console.log(
        chalk.gray("[ EDIT ] ") +
          chalk.cyan(`@${String(sender).split("@")[0]}`) +
          chalk.gray(" mengedit jadi: ") +
          chalk.greenBright.bold(`"${text}"`) +
          (prev ? chalk.gray(` (sebelumnya "${prev}")`) : "")
      );
      const fakeMsg = {
        key: {
          remoteJid: chatId,
          fromMe: Boolean(m.key?.fromMe),
          id: `${origId}_EDIT_${Date.now().toString(36)}`,
          participant: chatId.endsWith("@g.us") ? sender : undefined
        },
        message: { conversation: text },
        pushName: ctx.pushName || m.pushName || "User",
        messageTimestamp: Math.floor(Date.now() / 1e3)
      };
      const fakeCtx = await serialize.smsg(sock, fakeMsg);
      if (!fakeCtx) return;
      const loader = cmd || app.runtime.loader;
      Object.assign(fakeCtx, {
        loader,
        isEdited: true,
        isEditReplay: true,
        editOf: origId,
        text,
        body: text
      });
      onMsg(sock, fakeMsg, fakeCtx, { cmd: loader }).catch(err =>
        console.error(chalk.red("[EDIT EXEC ERROR]"), err.message)
      );
      return true;
    } catch (e) {
      console.error(chalk.red("[EDIT HANDLER ERROR]"), e);
    }
  }
};
