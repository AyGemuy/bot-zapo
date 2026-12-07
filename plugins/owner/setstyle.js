import * as custom from "@/core/custom.js";

// .setstyle — tema & font untuk SEMUA tampilan plugin (juga di dashboard › Tampilan)
//   .setstyle                → daftar & status      .setstyle tema neoxr    .setstyle font bold
export default {
  name: "setstyle",
  aliases: ["settema", "setfont", "gayateks"],
  description: "Atur tema & font tampilan semua plugin",
  category: "Owner",
  owner: true,
  example: ".setstyle tema neoxr | .setstyle font smallcaps",
  async execute({ sock, ctx }) {
    const [k, v] = [
      String(ctx.args?.[0] || "").toLowerCase(),
      String(ctx.args?.[1] || "").toLowerCase()
    ];
    const themes = custom.listThemes(),
      fonts = custom.FONT_LIST();
    try {
      if (["tema", "theme"].includes(k) && v) {
        custom.setActiveTheme(v);
        return ctx.ok(`Tema aktif: *${v}*`);
      }
      if (["console", "konsol", "log"].includes(k) && v) {
        if (!custom.CONSOLE_THEME_LIST().some(t => t.id === v))
          return ctx.reply(
            `Tema konsol: ${custom
              .CONSOLE_THEME_LIST()
              .map(t => t.id)
              .join(", ")}`
          );
        custom.setStyle({ ...custom.getStyle(), consoleTheme: v });
        return ctx.ok(`Tema konsol: *${v}*`);
      }
      if (k === "font" && v) {
        if (!fonts.some(f => f.id === v))
          return ctx.reply(`Font tidak dikenal. Pilihan: ${fonts.map(f => f.id).join(", ")}`);
        custom.setStyle({ ...custom.getStyle(), font: v });
        return ctx.ok(`Font: *${v}*`);
      }
    } catch (e) {
      return ctx.fail(`${e.message}`);
    }
    const s = custom.getStyle();
    return ctx.reply(
      `– *S E T S T Y L E*\n\n┌ ◦ *Tema* : ${custom.activeThemeId()}\n└ ◦ *Font* : ${s.font}\n\n*Tema* : ${themes.map(t => t.id).join(", ")}\n*Font* : ${fonts.map(f => f.id).join(", ")}\n\n_Contoh: .setstyle tema neoxr · .setstyle font bold · .setstyle console neon_`,
      {
        interactiveButtons: [
          {
            list: {
              title: "Pilih Tema",
              sections: [
                {
                  title: "Tema",
                  rows: themes.map(t => ({ title: t.name, id: `.setstyle tema ${t.id}` }))
                }
              ]
            }
          },
          {
            list: {
              title: "Pilih Font",
              sections: [
                {
                  title: "Font",
                  rows: fonts
                    .slice(0, 10)
                    .map(f => ({ title: f.name.slice(0, 24), id: `.setstyle font ${f.id}` }))
                }
              ]
            }
          }
        ]
      }
    );
  }
};
