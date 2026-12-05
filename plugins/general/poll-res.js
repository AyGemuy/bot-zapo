import { app } from "../../src/core/state.js";
import { jidNormalizedUser, areJidsSameUser } from "../../src/client/wa/index.js";
import { decodeJid, resolveLidToJid, SerializeMessage } from "../../src/client/serialize.js";
import { UpsertMsgHandle } from "../../src/core/handler.js";
import chalk from "chalk";
export default {
  name: "pollresponse",
  aliases: ["pollresp", "onpoll"],
  description: "Merespons dan mengeksekusi pilihan vote polling WhatsApp secara otomatis",
  category: "Handler",
  async execute() {},
  async before(m, { sock, ctx, cmd }) {
    try {
      // zapo-js sudah mendekripsi vote: nama opsi tersedia langsung di m.pollUpdates
      const upd = (m.pollUpdates || ctx.pollUpdates || [])[0];
      const creationMsgKey = (m.message || ctx.message)?.pollUpdateMessage?.pollCreationMessageKey;
      if (!upd || !creationMsgKey?.id) return;
      const chatId = decodeJid(ctx.chat || ctx.id || m.key?.remoteJid);
      if (!chatId) return;
      const selectedNames = upd.selectedOptionNames || upd.vote?.selectedOptions || [];
      const voterSet = new Set();
      const rawVoter = m.key?.participant || m.key?.remoteJid || ctx.sender;
      if (rawVoter && !rawVoter.endsWith("@g.us")) voterSet.add(jidNormalizedUser(rawVoter));
      const alt = m.key?.participantAlt || m.key?.remoteJidAlt;
      if (alt) voterSet.add(jidNormalizedUser(alt));
      app.sessions.pollVoters = app.sessions.pollVoters || new Map();
      const voterKey =
        [...voterSet].find(j => j.endsWith("@s.whatsapp.net")) || [...voterSet][0] || ctx.sender;
      const historyKey = `${creationMsgKey.id}_${voterKey}`;
      const prevVotes = app.sessions.pollVoters.get(historyKey) || [];
      const currentVotes = [...selectedNames];
      app.sessions.pollVoters.set(historyKey, currentVotes);
      const newlyAddedHash = currentVotes.find(n => !prevVotes.includes(n));
      if (!newlyAddedHash) return true;
      let responseText = newlyAddedHash || "";
      if (app.sessions.pollMappings?.[creationMsgKey.id]) {
        const mapped = app.sessions.pollMappings[creationMsgKey.id].options?.find(
          o => o.name === responseText
        );
        if (mapped?.id || mapped?.cmd) {
          responseText = mapped.id || mapped.cmd;
        }
      }
      if (!responseText) return true;
      // opsi poll tanpa prefix yang kata pertamanya adalah perintah (mis. "ping") → tambahkan prefix agar dieksekusi
      if (
        !/^[^\w\s]/.test(responseText) &&
        (cmd || app.runtime.loader)?.getCommand?.(responseText.split(/\s+/)[0].toLowerCase())
      )
        responseText = (ctx.prefix || ".") + responseText;
      let activeVoter = voterKey;
      if (activeVoter && activeVoter.endsWith("@lid")) {
        const resolved = await resolveLidToJid(
          activeVoter,
          sock,
          null,
          ctx.participants || []
        ).catch(() => null);
        if (resolved && !resolved.endsWith("@lid")) activeVoter = resolved;
      }
      app.runtime.eventLocks = app.runtime.eventLocks || new Set();
      const lockKey = `poll_action:${creationMsgKey.id}_${activeVoter}_${newlyAddedHash}`;
      if (app.runtime.eventLocks.has(lockKey)) return true;
      app.runtime.eventLocks.add(lockKey);
      setTimeout(() => app.runtime.eventLocks.delete(lockKey), 3e3);
      const voterNum = (activeVoter || "").split("@")[0] || ctx.senderNumber || "User";
      console.log(
        chalk.gray(`[ POLL ] `) +
          chalk.cyan(`@${voterNum}`) +
          chalk.gray(` memilih: `) +
          chalk.greenBright.bold(`"${responseText}"`)
      );
      const isFromMe = areJidsSameUser(activeVoter, sock.user?.id);
      const fakeMsg = {
        key: {
          remoteJid: chatId,
          fromMe: isFromMe,
          id: `${creationMsgKey.id}_POLL_${Date.now().toString(36)}`,
          participant: chatId.endsWith("@g.us") ? activeVoter : undefined
        },
        message: {
          conversation: responseText
        },
        pushName: ctx.pushName || m.pushName || "User",
        messageTimestamp: Math.floor(Date.now() / 1e3)
      };
      const fakeCtx = await SerializeMessage(sock, fakeMsg);
      if (fakeCtx) {
        fakeCtx.loader = cmd || app.runtime.loader;
        fakeCtx.isPollVote = true;
        fakeCtx.text = responseText;
        fakeCtx.body = responseText;
        UpsertMsgHandle(sock, fakeMsg, fakeCtx, {
          cmd: cmd || app.runtime.loader
        }).catch(err => {
          console.error(chalk.red("[POLL EXEC ERROR]"), err.message);
        });
      }
      return true;
    } catch (e) {
      console.error(chalk.red("[POLL HANDLER ERROR]"), e);
    }
  }
};
