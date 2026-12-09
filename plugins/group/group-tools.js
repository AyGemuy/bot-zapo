import * as subcmd from "@/core/magic.js";

export default {
  name: "grouptools",
  aliases: ["gtools"],
  description:
    "Alat grup lanjutan: gabung via tautan, mode tautan anggota, bagikan riwayat, batalkan permintaan",
  category: "Group",
  admin: true,
  example: ".grouptools join https://chat.whatsapp.com/xxx | .grouptools linkmode admin_link",
  async execute({ sock, ctx }) {
    const gid = () => {
      if (!ctx.isGroup) throw new Error("Jalankan di dalam grup.");
      return ctx.chat;
    };
    return subcmd.runSub(sock, ctx, {
      title: "Alat Grup",
      usage: "grouptools",
      table: {
        join: {
          help: "Gabung lewat tautan/kode undangan",
          run: a => sock.groupJoinViaLink(a.args[0])
        },
        linkmode: {
          help: "Siapa yang boleh membagikan tautan: admin_link | all_member_link",
          run: a => sock.groupMemberLinkMode(gid(), a.args[0])
        },
        history: {
          help: "Mode bagi riwayat: admin_share | all_member_share",
          run: a => sock.groupShareHistoryMode(gid(), a.args[0])
        },
        share: {
          help: "Bagikan riwayat grup ke anggota baru (JSON zapo)",
          run: a => sock.shareGroupHistory(gid(), subcmd.asJson(a.text, {}))
        },
        batal: {
          help: "Batalkan permintaan gabung (nomor/jid)",
          run: a =>
            sock.groupCancelRequests(
              gid(),
              a.args.map(n => (n.includes("@") ? n : `${n.replaceAll(/\D/g, "")}@s.whatsapp.net`))
            )
        },
        internal: { help: "Apakah grup internal WhatsApp", run: () => sock.groupIsInternal(gid()) },
        banding: {
          help: "Ajukan banding suspensi grup (JSON opsi)",
          run: a => sock.groupSuspensionAppeal(gid(), subcmd.asJson(a.text, {}))
        },
        cache: { help: "Metadata grup dari cache bot", run: () => sock.cachedGroupMetadata(gid()) }
      }
    });
  }
};
