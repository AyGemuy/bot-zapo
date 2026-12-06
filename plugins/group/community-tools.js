import { runSub } from "../../src/core/subcmd.js";

export default {
  name: "communitytools",
  aliases: ["ctools"],
  description:
    "Alat komunitas: nonaktifkan, pindah pemilik, saran subgrup, gabung subgrup, peserta tertaut",
  category: "Group",
  admin: true,
  example: ".communitytools saran | .communitytools pemilik 628xxx",
  async run({ sock, ctx }) {
    const cid = () => {
      if (!ctx.isGroup) throw new Error("Jalankan di grup komunitas.");
      return ctx.chat;
    };
    const num = n =>
      String(n).includes("@") ? n : `${String(n).replace(/\D/g, "")}@s.whatsapp.net`;
    return runSub(sock, ctx, {
      title: "Alat Komunitas",
      usage: "communitytools",
      table: {
        saran: {
          help: "Saran subgrup untuk komunitas",
          run: a => sock.communitySubgroupSuggestions(cid(), a.args[0])
        },
        gabung: {
          help: "Gabung subgrup tertaut (jid subgrup)",
          run: a => sock.communityJoinLinkedGroup(cid(), a.args[0])
        },
        peserta: {
          help: "Peserta seluruh subgrup tertaut",
          run: () => sock.communityLinkedParticipants(cid())
        },
        pemilik: {
          help: "Pindahkan kepemilikan ke nomor",
          run: a => sock.communityTransferOwnership(cid(), num(a.args[0]))
        },
        tutup: { help: "Nonaktifkan komunitas", run: () => sock.communityDeactivate(cid()) }
      }
    });
  }
};
