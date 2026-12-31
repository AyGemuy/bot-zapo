// Gaya respons fitur: .respon <normal|annotation|rich> [perintah] · .respon reset <perintah> · .respon (lihat)
import * as custom from "@/core/custom.js";

export default {
  name: "respon",
  aliases: ["gayarespon", "respondmode"],
  description: "Atur jenis respon media: normal / annotation / rich (bawaan atau per perintah)",
  example: ".respon rich sc",
  category: "Owner",
  select: true,
  owner: true,
  async execute({ ctx }) {
    const cur = custom.getRespond();
    let a0 = String(ctx.arg(0, "")).toLowerCase();
    const isMedia = a0 === "media";
    const mode = String(ctx.arg(isMedia ? 1 : 0, "")).toLowerCase();
    const name = String(ctx.arg(isMedia ? 2 : 1, "")).toLowerCase();
    if (isMedia) {
      if (!(mode in cur.modes)) return ctx.fail("Pakai: .respon media <normal|annotation|rich> [perintah]");
      if (name) custom.setRespond({ mediaPlugins: { ...cur.mediaPlugins, [name]: mode } });
      else custom.setRespond({ media: mode });
      return ctx.ok(name ? `Media ${name}: ${mode}.` : `Tipe pengiriman media: ${mode}.`);
    }
    if (!mode) {
      const rows = Object.entries(cur.plugins).map(([k, v]) => `• ${k} → ${v}`);
      const P = ctx.prefix || ".";
      await ctx.reply(
        `*Gaya respons*\nBawaan: *${cur.default}* · Media: *${cur.media}*\n\n${Object.entries(cur.modes).map(([k, v]) => `• ${k}: ${v}`).join("\n")}\n\n*Per perintah:*\n${rows.join("\n") || "-"}\n\nUbah: .respon <normal|annotation|rich|reset> [perintah]`
      );
      return ctx.pickList("Ubah gaya bawaan", Object.entries(cur.modes).map(([k, v]) => ({ title: k, description: v, id: `${P}respon ${k}` })), { body: "Pilih gaya respons bawaan.", button: "Gaya" });
    }
    if (mode === "reset") {
      if (!name) return ctx.usage(".respon reset <perintah>");
      const p = { ...cur.plugins };
      delete p[name];
      custom.setRespond({ plugins: p });
      return ctx.ok(`Gaya respons ${name} dikembalikan ke bawaan.`);
    }
    if (!(mode in cur.modes)) return ctx.fail("Pilih: normal, annotation, rich, atau reset.");
    if (name) custom.setRespond({ plugins: { ...cur.plugins, [name]: mode } });
    else custom.setRespond({ default: mode });
    return ctx.ok(name ? `Respons ${name}: ${mode}.` : `Respons bawaan: ${mode}.`);
  }
};
