import chalk from "chalk";

import * as serialize from "@/client/serialize.js";
import { sameUser } from "@/client/wa/index.js";
import { inspect } from "@/client/viewonce.js";
import * as protect from "@/core/protect.js";

export default {
  name: "antiviewonce-watch", // perintahnya (.antiviewonce on/off) ditangani setgroup
  aliases: [],
  description: "Mendeteksi dan meneruskan kembali pesan sekali lihat (View-Once) secara otomatis",
  category: "Auto",
  async execute() {},
  async before({ msg, sock, ctx, app }) {
    try {
      const isGroup = ctx.isGroup;
      if (!isGroup) return;
      const groupData = app.db?.group?.[ctx.chat] || {};
      const isAntiViewOnce = protect.settings(groupData, app.config).antiviewonce;
      if (!isAntiViewOnce) return;
      const rawMsgObj = msg?.message || ctx.rawMessage || {};
      const vo = inspect(rawMsgObj); // semua lapisan pembungkus + flag viewOnce (image/video/ptv/audio)
      const mediaNode = vo?.node;
      const isViewOnceFlag = Boolean(vo?.isViewOnce || ctx.isViewOnce === true);
      if (!isViewOnceFlag || !mediaNode) return;
      const senderJid = msg?.key?.participant || msg?.key?.remoteJid || ctx.sender;
      const myId = sock.user?.id || sock.user?.jid || "";
      const isFromMe = Boolean(
        msg?.key?.fromMe || ctx.isFromMe || (senderJid && myId && sameUser(senderJid, myId))
      );
      if (isFromMe) return;
      console.log(
        chalk.green(
          `[ ANTI VIEW-ONCE ] Mendeteksi media sekali lihat dari ${senderJid} di grup ${ctx.chat}`
        )
      );
      let targetJid = ctx.chat || ctx.id || msg?.key?.remoteJid;
      targetJid = serialize.decodeJid(targetJid);
      if (!targetJid) return;
      const senderNum = senderJid ? senderJid.split("@")[0] : "User";
      await ctx.send
        .to(
          targetJid,
          {
            text: `–  *A N T I - V I E W - O N C E*\n\nTerdeteksi media sekali lihat dari @${senderNum}:`,
            mentions: [senderJid]
          },
          {
            quoted: msg
          }
        )
        .catch(() => {});
      const forwardFn = serialize.copyNForward || app.runtime.copyNForward || sock.copyNForward;
      if (typeof forwardFn === "function") {
        await forwardFn(sock, targetJid, rawMsgObj, false, {}, msg);
      } else {
        await ctx.send.to(
          targetJid,
          {
            forward: rawMsgObj
          },
          {
            quoted: msg
          }
        );
      }
      return true;
    } catch (e) {
      console.error("[ANTI VIEW-ONCE ERROR]", e);
    }
  }
};
