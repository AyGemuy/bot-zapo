import * as custom from "@/core/custom.js";

// .setmenu <gaya> — pilih gaya menu: button | location.button | gif.button | image.button | image.list | contoh1 | contoh2
// .setmenu mode <list|button|poll|text> · .setmenu header <image|video|document|location|offer|a2ui|none>
export default {
  name: "setmenu",
  aliases: ["menustyle", "gayamenu", "menutype"],
  description:
    "Atur gaya menu: button, location.button, gif.button, image.button, contoh1, contoh2",
  category: "Owner",
  owner: true,
  example: ".setmenu gif.button | .setmenu contoh1 | .setmenu mode poll | .setmenu status",
  async execute({ ctx }) {
    const [a = "status", b] = (ctx.args || []).map(x => String(x).toLowerCase());
    const cur = custom.getMenu();
    const done = m =>
      ctx.ok(`Menu: gaya *${m.style || "kustom"}* · mode *${m.mode}* · header *${m.header}*`);

    if (a in custom.MENU_PRESETS) {
      const p = custom.MENU_PRESETS[a].menu;
      const base = { ...cur, ...p, style: a, layout: p.layout || { enabled: false } };
      return done(custom.setMenu(base));
    }
    if (a === "mode" && b in custom.MENU_MODES)
      return done(custom.setMenu({ ...cur, style: "", mode: b }));
    if (a === "header" && b in custom.MENU_HEADERS) {
      return done(custom.setMenu({ ...cur, style: "", header: b, showBanner: b !== "none" }));
    }
    const list = Object.entries(custom.MENU_PRESETS)
      .map(([k, v]) => `│ ◦ *${k}* — ${v.label}`)
      .join("\n");
    return ctx.reply(
      `– *S E T M E N U*\n\n┌ ◦ *Gaya aktif* : ${cur.style || "kustom"}\n│ ◦ *Mode* : ${cur.mode}\n└ ◦ *Header* : ${cur.header}\n\n*Gaya tersedia*\n┌\n${list}\n└\n\n_Contoh: .setmenu gif.button · .setmenu mode poll · .setmenu header location_`
    );
  }
};
