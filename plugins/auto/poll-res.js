import chalk from "chalk";

import * as serialize from "@/client/serialize.js";
import * as wa from "@/client/wa/index.js";
import { logRun, once, runAs, toCommand } from "@/core/respond.js";

export default {
  name: "pollresponse",
  aliases: ["pollresp", "onpoll"],
  description: "Merespons dan mengeksekusi pilihan vote polling WhatsApp secara otomatis",
  category: "Auto",
  async execute() {},
  async before({ msg: m, sock, ctx, cmd, app }) {
    try {
      // zapo-js sudah mendekripsi vote: nama opsi tersedia langsung di m.pollUpdates
      const upd = (m.pollUpdates || ctx.pollUpdates || [])[0];
      const creationMsgKey = (m.message || ctx.message)?.pollUpdateMessage?.pollCreationMessageKey;
      if (!upd || !creationMsgKey?.id) return;
      const chatId = serialize.decodeJid(ctx.chat || ctx.id || m.key?.remoteJid);
      if (!chatId) return;
      const selectedNames = upd.selectedOptionNames || upd.vote?.selectedOptions || [];
      const voterSet = new Set();
      const rawVoter = m.key?.participant || m.key?.remoteJid || ctx.sender;
      if (rawVoter && !rawVoter.endsWith("@g.us")) voterSet.add(wa.jidNorm(rawVoter));
      const alt = m.key?.participantAlt || m.key?.remoteJidAlt;
      if (alt) voterSet.add(wa.jidNorm(alt));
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
      const loader = cmd || app.runtime.loader;
      // opsi poll: perintah (dengan/tanpa prefix) — kata pertama yang merupakan perintah otomatis diberi prefix
      responseText =
        toCommand(responseText, { loader, prefix: ctx.prefix || "." })?.text ?? responseText;
      let activeVoter = voterKey;
      if (activeVoter && activeVoter.endsWith("@lid")) {
        const resolved = await serialize
          .lidToPn(activeVoter, sock, null, ctx.participants || [])
          .catch(() => null);
        if (resolved && !resolved.endsWith("@lid")) activeVoter = resolved;
      }
      if (!once("poll", `${creationMsgKey.id}_${activeVoter}`, newlyAddedHash)) return true;
      logRun("POLL", activeVoter || ctx.senderNumber, "memilih", responseText);
      await runAs({
        sock,
        ctx,
        msg: m,
        text: responseText,
        kind: "poll",
        from: activeVoter,
        origId: creationMsgKey.id,
        loader,
        flags: { isPollVote: true }
      });
      return true;
    } catch (e) {
      console.error(chalk.red("[POLL HANDLER ERROR]"), e);
    }
  }
};
