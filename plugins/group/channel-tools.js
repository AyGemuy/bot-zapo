import * as subcmd from "@/core/subcmd.js";

export default {
  name: "channeltools",
  aliases: ["chtools"],
  description:
    "Alat saluran WhatsApp: cari, direktori, rekomendasi, pengikut, edit/tarik pesan, vote, TOS",
  category: "Group",
  owner: true,
  example: ".channeltools cari berita | .channeltools pengikut 1203xx@newsletter",
  async execute({ sock, ctx }) {
    return subcmd.runSub(sock, ctx, {
      title: "Alat Saluran",
      usage: "channeltools",
      table: {
        cari: {
          help: "Cari saluran di direktori",
          run: a => sock.newsletterSearch({ query: a.text, limit: 10 })
        },
        direktori: {
          help: "Daftar direktori saluran",
          run: () => sock.newsletterDirectory({ limit: 10 })
        },
        kategori: {
          help: "Pratinjau kategori direktori",
          run: () => sock.newsletterDirectoryCategories({})
        },
        rekomendasi: {
          help: "Saluran yang direkomendasikan",
          run: () => sock.newsletterRecommended({})
        },
        mirip: { help: "Saluran serupa (jid)", run: a => sock.newsletterSimilar(a.args[0], {}) },
        pengikut: {
          help: "Daftar pengikut (jid)",
          run: a => sock.newsletterFollowers(a.args[0], {})
        },
        undangan: {
          help: "Undangan admin tertunda (jid)",
          run: a => sock.newsletterPendingInvites(a.args[0])
        },
        edit: {
          help: "Edit pesan: <jid> <idPesan> <teks baru>",
          run: a =>
            sock.newsletterEditMessage(a.args[0], a.args[1], { text: a.args.slice(2).join(" ") })
        },
        tarik: {
          help: "Tarik pesan (JSON input zapo)",
          run: a => sock.newsletterRevokeMessage(subcmd.asJson(a.text, {}))
        },
        pembaruan: {
          help: "Pembaruan pesan (JSON input zapo)",
          run: a => sock.newsletterMessageUpdates(subcmd.asJson(a.text, {}))
        },
        dilihat: {
          help: "Kirim tanda lihat (JSON input zapo)",
          run: a => sock.newsletterSendViewReceipt(subcmd.asJson(a.text, {}))
        },
        vote: {
          help: "Vote polling saluran (JSON input zapo)",
          run: a => sock.newsletterVotePoll(subcmd.asJson(a.text, {}))
        },
        voters: {
          help: "Pemilih polling: <jid> <idPesan> <hash>",
          run: a => sock.newsletterPollVoters(a.args[0], a.args[1], a.args[2])
        },
        tos: { help: "Status persetujuan TOS (id...)", run: a => sock.newsletterTosState(a.args) },
        setuju: { help: "Setujui TOS (id...)", run: a => sock.newsletterAcceptTos(a.args) },
        domain: {
          help: "Cek domain bisa dipratinjau",
          run: a => sock.newsletterDomainPreviewable(a.args)
        },
        ringkas: {
          help: "Info ringkas saluran (kunci/undangan)",
          run: a => sock.newsletterDehydrated(a.args[0], {})
        }
      }
    });
  }
};
