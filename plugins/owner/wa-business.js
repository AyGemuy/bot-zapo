import * as subcmd from "@/core/subcmd.js";

export default {
  name: "bizedit",
  aliases: ["bisnisedit"],
  description: "Kelola profil WhatsApp Business: edit data, foto sampul, hapus sampul",
  category: "Owner",
  owner: true,
  example: '.bizedit edit {"description":"Toko kami"} | balas gambar → .bizedit sampul',
  async execute({ sock, ctx }) {
    return subcmd.runSub(sock, ctx, {
      title: "Profil Bisnis",
      usage: "bizedit",
      table: {
        edit: {
          help: "Ubah profil (JSON zapo)",
          run: a => sock.businessEditProfile(subcmd.asJson(a.text, {}))
        },
        sampul: {
          help: "Pasang sampul dari gambar yang dibalas/dikirim",
          run: async () => {
            const media = await (ctx.quoted?.download || ctx.download)?.call(ctx.quoted || ctx);
            if (!media) throw new Error("Balas atau kirim gambar.");
            return sock.businessUpdateCover(media);
          }
        },
        hapus: { help: "Hapus sampul by id", run: a => sock.businessDeleteCover(a.args[0]) }
      }
    });
  }
};
