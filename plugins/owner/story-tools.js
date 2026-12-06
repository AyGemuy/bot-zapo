import { runSub, asJson, jidOf } from "../../src/core/subcmd.js";

export default {
  name: "storytools",
  aliases: ["stools"],
  description: "Kelola Status/Story: tarik status, atur privasi status, bisukan kontak",
  category: "Owner",
  owner: true,
  example:
    '.storytools tarik {"messageId":"..."} | .storytools bisu @user | .storytools buka @user',
  async run({ sock, ctx }) {
    return runSub(sock, ctx, {
      title: "Alat Status",
      usage: "storytools",
      table: {
        tarik: {
          help: "Tarik status (JSON: messageId)",
          run: a => sock.statusRevoke(asJson(a.text, {}))
        },
        privasi: {
          help: "Atur privasi status (JSON zapo)",
          run: a => sock.statusSetPrivacy(asJson(a.text, {}))
        },
        bisu: {
          help: "Bisukan status kontak",
          run: a => sock.statusMuteUser(jidOf(ctx, a.text), true)
        },
        buka: {
          help: "Buka bisu status kontak",
          run: a => sock.statusMuteUser(jidOf(ctx, a.text), false)
        }
      }
    });
  }
};
