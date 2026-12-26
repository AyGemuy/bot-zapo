// Pengaturan pesan rich: edit susulan, tampilan untuk pengguna PC, dan tes tiap mode.
import { AIRich } from "@/client/msg-builder.js";
import { EDIT, FORMAT, PC, getRichSetting, setRichSetting } from "@/client/wa/rich-compat.js";

export default {
  name: "setrich",
  aliases: ["richset", "setrelay"],
  description: "Atur edit susulan rich dan tampilan untuk WhatsApp Web/Desktop",
  category: "Owner",
  owner: true,
  async execute({ ctx, sock, app }) {
    const P = ctx.prefix || ".";
    const [a, b] = (ctx.args ?? []).map(x => String(x).toLowerCase());
    if (a === "format" && b in FORMAT) return ctx.ok(`Format rich: ${FORMAT[setRichSetting({ format: b }).format]}`);
    if (a === "edit" && b in EDIT) return ctx.ok(`Edit susulan: ${EDIT[setRichSetting({ edit: b }).edit]}`);
    if (a === "pc" && b in PC) return ctx.ok(`Perintah dari PC: ${PC[setRichSetting({ pc: b }).pc]}`);
    if (a === "tes") {
      // empat kombinasi format, supaya bisa dibandingkan di HP dan PC
      const cases = [
        ["A", "umum", true, "format umum"],
        ["B", "umum", false, "format unified"],
        ["C", "lama", true, "format lama"],
        ["D", "lama", false, "format lama unified"]
      ];
      for (const [code, format, native, label] of cases) {
        const rich = new AIRich(sock).setTitle(`Tes ${code} — ${label}`);
        rich.addText(`Tes ${code}: kalau tulisan dan tabel ini terlihat, ${label} berfungsi.`);
        rich.addTable([["Tes", "Format"], [code, label]]);
        await rich.send(ctx.chat || ctx.id, { native, richSetting: { format, edit: "auto", pc: "mati" } });
      }
      return ctx.info(
        `Cek di HP dan PC, lalu pilih:\nA → ${P}setrich format umum\nB → ${P}setrich format unified\nC / D → ${P}setrich format lama`
      );
    }
    const now = getRichSetting();
    const rows = (key, map) =>
      Object.entries(map).map(([k, label]) => ({ title: k, description: label, id: `${P}setrich ${key} ${k}` }));
    return ctx.send.cta(
      `*Pengaturan rich*\n\n• Format: *${now.format}*\n• Edit susulan: *${now.edit}*\n• Perintah dari PC: *${now.pc}*`,
      app.config?.footer || "",
      [
        {
          name: "single_select",
          params: {
            title: "Atur rich",
            sections: [
              { title: "Uji dulu", rows: [{ title: "Tes tiap mode", description: "Kirim 4 contoh untuk dicek di HP & PC", id: `${P}setrich tes` }] },
              { title: "Format", rows: rows("format", FORMAT) },
              { title: "Edit susulan", rows: rows("edit", EDIT) },
              { title: "Perintah dari PC", rows: rows("pc", PC) }
            ]
          }
        }
      ]
    );
  }
};
