import { runSub } from "../../src/core/subcmd.js";

export default {
  name: "metaai",
  aliases: ["wabot"],
  description: "Bot Meta AI bawaan WhatsApp: daftar bot, profil, kirim prompt",
  category: "AI",
  example: ".metaai daftar | .metaai profil <jid bot> | .metaai tanya <jid bot> halo",
  async run({ sock, ctx }) {
    return runSub(sock, ctx, {
      title: "Meta AI",
      usage: "metaai",
      table: {
        daftar: { help: "Daftar bot tersedia", run: () => sock.botList() },
        profil: { help: "Profil bot (jid)", run: a => sock.botProfile(a.args[0]) },
        tanya: {
          help: "Kirim prompt: <jid bot> <teks>",
          run: a => sock.botSendPrompt(a.args[0], { text: a.args.slice(1).join(" ") })
        }
      }
    });
  }
};
