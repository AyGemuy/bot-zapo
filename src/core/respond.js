import chalk from "chalk";

import * as serialize from "@/client/serialize.js";
import { app } from "@/core/state.js";
import { onMsg } from "@/core/handler.js";

import { autobind } from "@/helper/autobind.js";
// Mesin respons otomatis: poll vote, edit pesan, tombol/list/native flow → dieksekusi sebagai perintah bot.
// Dipakai plugin auto (poll-res, edit-res, button-res) agar perilakunya seragam.

const LOCK_MS = 3e3;

/** respond: kumpulan fungsi modul ini dibungkus kelas (instance tunggal; fungsi bernama diekspor sebagai alias). */
class RespondService {
  constructor() {
    autobind(this, ["toCommand", "once", "runAs", "logRun"]);
  }

  /** Kandidat perintah dari teks: { text (sudah berprefix), name } bila kata pertama adalah perintah terdaftar, selain itu null. */
  toCommand(raw, { loader, prefix = ".", noPrefix = true } = {}) {
    let text = String(raw ?? "").trim();
    if (!text) return null;
    const pfx = [prefix, ...(Array.isArray(app.config?.prefix) ? app.config.prefix : [])].find(
      p => p && text.startsWith(p)
    );
    const name = (pfx ? text.slice(pfx.length) : text).trim().split(/\s+/)[0]?.toLowerCase();
    if (!name || !loader?.getCommand?.(name)) return null;
    if (!pfx) {
      if (!noPrefix) return null;
      text = prefix + text;
    }
    return { text, name };
  }

  /** Satu eksekusi per (jenis, id, teks) dalam 3 dtk — event ganda (protocol + addon, vote ulang) tidak diproses dua kali. */
  once(kind, id, text) {
    const locks = (app.runtime.eventLocks ??= new Set());
    const key = `${kind}:${id}:${text}`;
    if (locks.has(key)) return false;
    locks.add(key);
    setTimeout(() => locks.delete(key), LOCK_MS);
    return true;
  }

  /**
   * Jalankan `text` sebagai pesan baru dari pengirim yang sama.
   * @param {object} o { sock, ctx, msg, text, kind: "poll"|"edit"|"button", from (jid pengirim), origId, flags, loader }
   */
  async runAs({ sock, ctx, msg, text, kind, from, origId, flags = {}, loader }) {
    const chatId = serialize.decodeJid(ctx.chat || ctx.id || msg?.key?.remoteJid);
    if (!chatId) return false;
    const sender = from || ctx.sender;
    const ld = loader || app.runtime.loader;
    const fakeMsg = {
      key: {
        remoteJid: chatId,
        fromMe: Boolean(msg?.key?.fromMe),
        id: `${origId ?? msg?.key?.id ?? "MSG"}_${kind.toUpperCase()}_${Date.now().toString(36)}`,
        participant: chatId.endsWith("@g.us") ? sender : undefined
      },
      message: { conversation: text },
      pushName: ctx.pushName || msg?.pushName || "User",
      messageTimestamp: Math.floor(Date.now() / 1e3)
    };
    const fakeCtx = await serialize.smsg(sock, fakeMsg);
    if (!fakeCtx) return false;
    Object.assign(
      fakeCtx,
      { loader: ld, text, body: text, replayOf: origId, replayKind: kind },
      flags
    );
    onMsg(sock, fakeMsg, fakeCtx, { cmd: ld }).catch(err =>
      console.error(chalk.red(`[${kind.toUpperCase()} EXEC ERROR]`), err.message)
    );
    return true;
  }

  /** Baris log seragam: [ POLL ] @user memilih: "…" */
  logRun(tag, user, verb, text, extra = "") {
    console.log(
      chalk.gray(`[ ${tag} ] `) +
        chalk.cyan(`@${String(user ?? "").split("@")[0] || "User"}`) +
        chalk.gray(` ${verb}: `) +
        chalk.greenBright.bold(`"${text}"`) +
        (extra ? chalk.gray(` ${extra}`) : "")
    );
  }
}
const respondService = new RespondService();
const toCommand = respondService.toCommand;
const once = respondService.once;
const runAs = respondService.runAs;
const logRun = respondService.logRun;




export { toCommand, once, runAs, logRun };

export { respondService };
