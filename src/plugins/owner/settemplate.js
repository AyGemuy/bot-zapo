import * as template from "@/ui/template.js";

// .settemplate <pong|plain|modern|card> — bentuk balasan standar (ctx.ok / fail / warn / info / usage / wait) untuk SEMUA plugin
export default {
  name: "settemplate",
  aliases: ["template", "gayabalasan"],
  description: "Atur gaya template balasan bot: pong / plain / modern / card",
  category: "Owner",
  owner: true,
  example: ".settemplate modern | .settemplate card | .settemplate status",
  select: true,
  async execute({ ctx }) {
    const P = ctx.prefix || ".";
    const a = String(ctx.args?.[0] || "").toLowerCase();
    if (!a && typeof ctx.pickList === "function") {
      const cur0 = template.getTemplate();
      return ctx.pickList("Gaya balasan", [], {
        body: `*Gaya balasan bot*\n\nAktif: *${cur0.style}*\nPilih gaya, perubahan langsung tersimpan.`,
        button: "Pilih gaya",
        section: "Gaya",
        rows: Object.entries(template.STYLES).map(([k, v]) => ({
          title: k,
          description: v,
          id: `${P}settemplate ${k}`
        }))
      });
    }
    if (a in template.STYLES) template.setTemplate({ style: a });
    const cur = template.getTemplate();
    const demo = Object.keys(template.KINDS)
      .map(k => template.render(k, "Contoh isi pesan", { style: cur.style }))
      .join("\n\n");
    const list = Object.entries(template.STYLES)
      .map(([k, v]) => `│ ◦ *${k}* — ${v}`)
      .join("\n");
    return ctx.reply(
      `– *S E T T E M P L A T E*\n\n┌ ◦ *Gaya aktif* : ${cur.style}\n└ ◦ *Ubah* : .settemplate pong | plain | modern | card (atau lewat .tema)\n\n*Gaya tersedia*\n┌\n${list}\n└\n\n*Pratinjau*\n\n${demo}`
    );
  }
};
