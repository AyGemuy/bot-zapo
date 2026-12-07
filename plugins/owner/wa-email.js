import * as subcmd from "@/core/subcmd.js";

export default {
  name: "waemail",
  aliases: ["emailwa"],
  description: "Email pemulihan akun WhatsApp: status, atur, minta kode, verifikasi, konfirmasi",
  category: "Owner",
  owner: true,
  example: ".waemail status | .waemail set nama@mail.com | .waemail verify 123456",
  async execute({ sock, ctx }) {
    return subcmd.runSub(sock, ctx, {
      title: "Email Akun",
      usage: "waemail",
      table: {
        status: { help: "Status email terpasang", run: () => sock.emailStatus() },
        set: { help: "Atur email", run: a => sock.emailSet(a.args[0]) },
        kode: {
          help: "Minta kode verifikasi (JSON opsional)",
          run: a => sock.emailRequestCode(subcmd.asJson(a.text, {}))
        },
        verify: { help: "Verifikasi kode", run: a => sock.emailVerify(a.args[0]) },
        confirm: { help: "Konfirmasi perubahan", run: a => sock.emailConfirm(a.args[0]) }
      }
    });
  }
};
