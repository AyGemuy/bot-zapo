import { runSub } from "../../src/core/subcmd.js";

export default {
  name: "privacylist",
  aliases: ["plist"],
  description:
    "Daftar pengecualian privasi (Kecuali…) per kategori: lihat, tambah, hapus, sinkronkan",
  category: "Owner",
  owner: true,
  example: ".privacylist get last | .privacylist add last 628xxx | .privacylist del last 628xxx",
  async run({ sock, ctx }) {
    const jids = a =>
      a.args.slice(1).map(n => (n.includes("@") ? n : `${n.replace(/\D/g, "")}@s.whatsapp.net`));
    return runSub(sock, ctx, {
      title: "Daftar Privasi",
      usage: "privacylist",
      table: {
        get: {
          help: "Lihat daftar: last | profile | status | groupadd | ...",
          run: a => sock.privacyGetList(a.args[0])
        },
        add: {
          help: "Tambah nomor ke daftar",
          run: a => sock.privacySetList(a.args[0], { add: jids(a) })
        },
        del: {
          help: "Hapus nomor dari daftar",
          run: a => sock.privacySetList(a.args[0], { remove: jids(a) })
        },
        sync: { help: "Sinkronkan ulang semua privasi", run: () => sock.privacySync() }
      }
    });
  }
};
