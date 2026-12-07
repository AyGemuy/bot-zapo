import * as subcmd from "@/core/subcmd.js";

export default {
  name: "blist",
  aliases: ["broadcastlist"],
  description: "Daftar siaran WhatsApp Business: buat/ubah, hapus, kirim pesan ke seluruh anggota",
  category: "Owner",
  owner: true,
  example:
    '.blist set {"id":"a1","name":"Promo","recipients":["628xxx@s.whatsapp.net"]} | .blist kirim <listJid> teks',
  async execute({ sock, ctx }) {
    return subcmd.runSub(sock, ctx, {
      title: "Daftar Siaran",
      usage: "blist",
      table: {
        set: {
          help: "Buat/ubah daftar (JSON zapo)",
          run: a => sock.broadcastListSet(subcmd.asJson(a.text, {}))
        },
        hapus: { help: "Hapus daftar by id", run: a => sock.broadcastListRemove(a.args[0]) },
        kirim: {
          help: "Kirim teks: <listJid> <recipients,koma> <teks>",
          run: a =>
            sock.broadcastListSend({
              listJid: a.args[0],
              recipients: (a.args[1] || "").split(",").filter(Boolean),
              content: { text: a.args.slice(2).join(" ") }
            })
        }
      }
    });
  }
};
