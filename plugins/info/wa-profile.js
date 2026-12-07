import * as subcmd from "@/core/subcmd.js";

export default {
  name: "waprofile",
  aliases: ["cekwa", "wainfo"],
  description:
    "Cek profil WhatsApp: foto, bio, username, status teks, pesan sementara, nama terverifikasi",
  category: "Info",
  example: ".waprofile bio @user | .waprofile verified 628xxx",
  async execute({ sock, ctx }) {
    const t = a => subcmd.jidOf(ctx, a.text);
    return subcmd.runSub(sock, ctx, {
      title: "Profil WhatsApp",
      usage: "waprofile",
      table: {
        profil: { help: "Ringkasan profil", run: a => sock.fetchProfiles(t(a)) },
        bio: { help: "Teks bio (about)", run: a => sock.fetchAbout(t(a)) },
        status: { help: "Status teks", run: a => sock.fetchTextStatuses(t(a)) },
        username: { help: "Username WhatsApp", run: a => sock.fetchUsernames(t(a)) },
        sementara: { help: "Mode pesan sementara", run: a => sock.fetchDisappearingMode(t(a)) },
        verified: { help: "Nama terverifikasi (bisnis)", run: a => sock.fetchVerifiedName(t(a)) }
      }
    });
  }
};
