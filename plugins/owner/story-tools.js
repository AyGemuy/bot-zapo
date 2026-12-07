import * as subcmd from "@/core/subcmd.js";

export default {
  name: "storytools",
  aliases: ["stools"],
  description: "Kelola Status/Story: tarik status, atur privasi status, bisukan kontak",
  category: "Owner",
  owner: true,
  example:
    '.storytools tarik {"messageId":"..."} | .storytools bisu @user | .storytools buka @user',
  async execute({ sock, ctx }) {
    return subcmd.runSub(sock, ctx, {
      title: "Alat Status",
      usage: "storytools",
      table: {
        tarik: {
          help: "Tarik status (JSON: messageId)",
          run: a => sock.statusRevoke(subcmd.asJson(a.text, {}))
        },
        privasi: {
          help: "Atur privasi status (JSON zapo)",
          run: a => sock.statusSetPrivacy(subcmd.asJson(a.text, {}))
        },
        bisu: {
          help: "Bisukan status kontak",
          run: a => sock.statusMuteUser(subcmd.jidOf(ctx, a.text), true)
        },
        buka: {
          help: "Buka bisu status kontak",
          run: a => sock.statusMuteUser(subcmd.jidOf(ctx, a.text), false)
        }
      }
    });
  }
};
