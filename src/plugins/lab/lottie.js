// Stiker lottie (application/was): kirim ulang stiker lottie yang di-reply, terhubung ke pesan perintah (association 11).
export default {
  name: "lottie",
  aliases: ["lottiesticker", "was"],
  description: "Kirim ulang stiker lottie (reply stiker lottie)",
  category: "Sticker",
  example: "reply stiker lottie + .lottie",
  async execute({ ctx, sock, msg }) {
    const o = ctx.quoted?.original?.() ?? ctx.quoted?.message;
    const st = o?.stickerMessage ?? o?.message?.stickerMessage;
    if (!st?.isLottie) return ctx.fail("Reply stiker lottie (animasi vektor WhatsApp).");
    await sock.relayMessage(
      ctx.chat,
      {
        messageContextInfo: { messageAssociation: { associationType: 11, parentMessageKey: msg.key } },
        stickerMessage: { ...st, isLottie: true, contextInfo: undefined }
      },
      {}
    );
  }
};
