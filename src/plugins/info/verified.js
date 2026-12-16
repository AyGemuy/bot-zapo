import { makeJid } from "@/helper/utils/tools.js";

export default {
  name: "verified",
  aliases: ["cekverif", "verifiedname", "centangbiru"],
  description: "Cek nama terverifikasi (akun bisnis) satu atau beberapa nomor",
  category: "Info",
  example: ".verified 628123456789 628987654321",
  args: { usage: "verified <nomor...> | @tag | (reply)" },
  async execute({ sock, ctx }) {
    const jids = [
      ...new Set(
        [
          ...ctx.args.filter(a => /\d{6,}/.test(a)).map(makeJid),
          ctx.target({ self: false })
        ].filter(Boolean)
      )
    ].slice(0, 10);
    if (!jids.length) return ctx.usage("verified <nomor...>");
    await ctx.wait("Memeriksa nama terverifikasi…");
    try {
      const res = await sock.fetchVerifiedNames(jids);
      const list = Array.isArray(res) ? res : Object.values(res?.names ?? res ?? {});
      const lines = jids.map((j, i) => {
        const r = list.find(x => String(x?.jid ?? "").startsWith(j.split("@")[0])) ?? list[i];
        const name = r?.verifiedName ?? r?.name ?? r?.verified_name;
        return `${i + 1}. +${j.split("@")[0]} — ${name ? `✔ *${name}*${r?.level ? ` (${r.level})` : ""}` : "tidak terverifikasi"}`;
      });
      return ctx.answer(lines.join("\n"), { title: "Nama Terverifikasi" });
    } catch (e) {
      return ctx.fail(`Gagal memeriksa: ${e.message}`);
    }
  }
};
