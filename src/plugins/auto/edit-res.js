import chalk from "chalk";

import * as serialize from "@/client/serialize.js";
import { logRun, once, runAs, toCommand } from "@/core/respond.js";

// Pesan yang DIEDIT menjadi perintah (seperti pollresponse untuk vote): app.js mendeteksi edit (termasuk edit terenkripsi
// yang sudah didekripsi zapo-js) lalu meneruskannya ke handler dengan ctx.isEdited = true. Hook before() di sini menjalankannya
// ulang sebagai pesan baru (id baru) bila teks hasil edit adalah perintah terdaftar (dengan/tanpa prefix).
// Tanpa plugin ini, edit tetap dieksekusi biasa oleh handler. Config: editResponse:false (mati), editNoPrefix:false.
export default {
  name: "editedcmd",
  aliases: ["editcmd", "onedit"],
  description: "Mengeksekusi pesan yang diedit menjadi perintah bot secara otomatis",
  category: "Auto",
  async execute() {},
  async before({ msg: m, sock, ctx, cmd, app }) {
    try {
      if (!ctx.isEdited || ctx.isEditReplay || app.config?.editResponse === false) return;
      const loader = cmd || app.runtime.loader;
      const hit = toCommand(ctx.text ?? ctx.body, {
        loader,
        prefix: ctx.prefix || ".",
        noPrefix: app.config?.editNoPrefix !== false
      });
      if (!hit) return; // edit biasa (bukan perintah) diabaikan
      const origId = m.key?.id ?? ctx.key?.id;
      if (!once("edit", origId, hit.text)) return true;
      const sender = ctx.sender || serialize.decodeJid(m.key?.participant || m.key?.remoteJid);
      logRun(
        "EDIT",
        sender,
        "mengedit jadi",
        hit.text,
        app.caches.messages?.get(origId)?.editedFrom
          ? `(sebelumnya "${app.caches.messages.get(origId).editedFrom}")`
          : ""
      );
      await runAs({
        sock,
        ctx,
        msg: m,
        text: hit.text,
        kind: "edit",
        from: sender,
        origId,
        loader,
        flags: { isEdited: true, isEditReplay: true, editOf: origId }
      });
      return true;
    } catch (e) {
      console.error(chalk.red("[EDIT HANDLER ERROR]"), e);
    }
  }
};
