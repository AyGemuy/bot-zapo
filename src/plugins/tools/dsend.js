// Pesan hilang setelah dibaca: extendedTextMessage dengan afterReadDuration (proto langsung).
import { buildMsg } from "@/client/wa/index.js";
import { parseFlags } from "@/helper/utils/util.js";

export default {
  name: "dsend",
  aliases: ["delaftersend", "afterread", "sekalibaca", "autohapus"],
  description: "Kirim teks yang terhapus otomatis beberapa detik setelah dibaca",
  category: "Tools",
  example: ".dsend pesan rahasia --detik 5",
  async execute({ sock, ctx, msg }) {
    const { flags, rest } = parseFlags(ctx.query ?? "", { alias: { detik: ["d", "s", "seconds"] } });
    const text = rest || ctx.quoted?.text || ctx.quoted?.body || "";
    if (!text) return ctx.fail("Tulis pesannya, contoh: .dsend halo --detik 5");
    const detik = flags.detik === undefined ? 5 : Number(flags.detik);
    if (!Number.isInteger(detik) || detik < 1 || detik > 86400)
      return ctx.fail("--detik diisi angka 1 sampai 86400.");
    const chat = ctx.chat || msg.key.remoteJid;
    const content = {
      extendedTextMessage: {
        text,
        previewType: 0,
        contextInfo: {
          expiration: 0,
          ephemeralSettingTimestamp: Date.now(),
          disappearingMode: { initiator: 0, trigger: 1 },
          afterReadDuration: detik
        },
        inviteLinkGroupTypeV2: 0
      }
    };
    // tanpa quoted: kutipan akan menimpa contextInfo pesan sementara
    const full = buildMsg(chat, content, { userJid: sock.user?.id });
    await sock.relayMessage(chat, full.message, { messageId: full.key.id });
  }
};
