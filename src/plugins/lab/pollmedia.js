// Poll bergambar ASLI (pollCreationMessageV3 + PollContentType.IMAGE + pollCreationOptionImageMessage per opsi).
import { parseFlags } from "@/helper/utils/util.js";
import * as wa from "@/client/wa/index.js";
import { newId, secret, sha256 } from "@/media/labkit.js";

const hashOpt = (name, sha) =>
  sha256(
    Buffer.from(
      sha256(Buffer.from(String(name))).toString("hex") +
        (sha ? Buffer.from(sha).toString("base64") : "")
    )
  ).toString("hex");

export default {
  name: "pollmedia",
  aliases: ["imagepoll", "pollgambar"],
  description: "Poll dengan gambar di tiap opsi (poll gambar asli WhatsApp)",
  category: "Tools",
  example: ".pollmedia Pilih favorit | Kucing=https://…/a.jpg | Anjing=https://…/b.jpg",
  async execute({ ctx, sock, msg }) {
    const { rest } = parseFlags(String(ctx.query || ""), { raw: true });
    const parts = rest
      .split("|")
      .map(s => s.trim())
      .filter(Boolean);
    if (parts.length < 3)
      return ctx.usage(
        `${ctx.prefix || "."}pollmedia Judul | Nama1=URLgambar1 | Nama2=URLgambar2  (min. 2 opsi)`
      );
    const name = parts[0].slice(0, 120);
    const items = parts.slice(1, 11).map(p => {
      const i = p.indexOf("=");
      return i > 0 ? { name: p.slice(0, i).trim(), url: p.slice(i + 1).trim() } : { name: p };
    });
    if (items.some(i => !/^https?:\/\//i.test(i.url || "")))
      return ctx.fail("Tiap opsi harus berbentuk Nama=https://url-gambar");
    await ctx.react("⏳");
    const images = [];
    for (const it of items) {
      const m = await wa.prepMedia({ image: { url: it.url } }, { client: sock.client });
      const node = m.imageMessage;
      if (!node?.fileSha256) throw new Error(`Gagal menyiapkan gambar "${it.name}"`);
      images.push({
        name: it.name.slice(0, 100),
        node,
        optionHash: hashOpt(it.name.slice(0, 100), node.fileSha256)
      });
    }
    const parentId = newId(sock);
    await sock.relayMessage(
      ctx.chat,
      {
        pollCreationMessageV3: {
          name,
          selectableOptionsCount: 1,
          options: images.map(i => ({ optionName: i.name, optionHash: i.optionHash })),
          pollContentType: wa.proto.Message.PollContentType?.IMAGE ?? 2
        },
        messageContextInfo: { messageSecret: secret() }
      },
      {
        messageId: parentId,
        additionalNodes: [
          { tag: "meta", attrs: { polltype: "creation", contenttype: "image" } }
        ]
      }
    );
    const parentKey = { remoteJid: ctx.chat, fromMe: true, id: parentId };
    for (const { node } of images) {
      await sock.relayMessage(
        ctx.chat,
        {
          messageContextInfo: {
            messageAssociation: {
              parentMessageKey: parentKey,
              associationType: wa.proto.MessageAssociation?.AssociationType?.MEDIA_POLL ?? 6
            }
          },
          pollCreationOptionImageMessage: { message: { imageMessage: node } }
        },
        {
          messageId: newId(sock),
          additionalNodes: [{ tag: "meta", attrs: { message_association_type: "media_poll" } }]
        }
      );
    }
    await ctx.react("✅");
    void msg;
  }
};
