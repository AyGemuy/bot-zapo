import * as custom from "@/core/custom.js";

// Atur template menu — sinkron dengan dashboard web (Tampilan › Template menu): keduanya menulis pengaturan yang sama.
//   .setmenu                       → status + daftar template per grup
//   .setmenu <id>                  → terapkan template (mis. loc.list, doc.button, a2ui.list, nested.list, select.multi)
//   .setmenu mode <list|button|poll|text> · .setmenu header <image|video|document|location|offer|a2ui|none>
//   .setmenu media <none|image|document|video> [url]  → media pendamping sebelum menu
//   .setmenu sub <commands|grouped> [perSection] · .setmenu subnav <on|off>
//   .setmenu section <angka>       → kategori per section pada daftar utama (layout lanjutan)
export default {
  name: "setmenu",
  aliases: ["menustyle", "gayamenu", "menutype", "templatemenu"],
  description: "Atur template menu (lokasi, dokumen, A2UI, select, daftar bertingkat, tombol klik)",
  category: "Owner",
  owner: true,
  example:
    ".setmenu loc.list | .setmenu nested.list | .setmenu media document | .setmenu sub grouped 8",
  async execute({ ctx }) {
    const args = (ctx.args || []).map(x => String(x));
    const [a = "status", b, c] = args.map(x => x.toLowerCase());
    const cur = custom.getMenu();
    const done = m =>
      ctx.ok(
        `Menu: template *${m.style || "kustom"}* · mode *${m.mode}* · header *${m.header}*` +
          `${m.sidecar.kind === "none" ? "" : ` · media *${m.sidecar.kind}*`} · sub *${m.sub.style}*`
      );
    const save = patch => done(custom.setMenu({ ...cur, style: "", ...patch }));

    if (a in custom.MENU_PRESETS) {
      const p = custom.MENU_PRESETS[a].menu;
      return done(
        custom.setMenu({
          ...cur,
          ...p,
          style: a,
          layout: p.layout || { enabled: false },
          sidecar: p.sidecar || { kind: "none" },
          sub: p.sub || {}
        })
      );
    }
    if (a === "mode" && b in custom.MENU_MODES) return save({ mode: b });
    if (a === "header" && b in custom.MENU_HEADERS)
      return save({ header: b, showBanner: b !== "none" });
    if (a === "media" && b in custom.SIDECARS)
      return save({ sidecar: { ...cur.sidecar, kind: b, ...(args[2] ? { url: args[2] } : {}) } });
    if (a === "sub" && b in custom.SUB_STYLES)
      return save({
        sub: { ...cur.sub, style: b, ...(Number(c) ? { perSection: Number(c) } : {}) }
      });
    if (a === "subnav" && ["on", "off"].includes(b))
      return save({ sub: { ...cur.sub, nav: b === "on" } });
    if (a === "section" && Number.isFinite(Number(b)))
      return save({
        layout: {
          ...cur.layout,
          enabled: true,
          list: { ...cur.layout.list, perSection: Number(b) }
        }
      });

    const groups = {};
    for (const [k, v] of Object.entries(custom.MENU_PRESETS))
      (groups[v.group ?? "Lainnya"] ??= []).push(`│ ◦ *${k}* — ${v.label}`);
    const list = Object.entries(groups)
      .map(([g, rows]) => `*${g}*\n${rows.join("\n")}`)
      .join("\n\n");
    return ctx.reply(
      `– *S E T M E N U*\n\n┌ ◦ *Template aktif* : ${cur.style || "kustom"}\n│ ◦ *Mode* : ${cur.mode}\n│ ◦ *Header* : ${cur.header}\n│ ◦ *Media pendamping* : ${cur.sidecar.kind}\n└ ◦ *Sub-daftar* : ${cur.sub.style} (${cur.sub.perSection}/section)\n\n${list}\n\n_Contoh: .setmenu loc.list · .setmenu media document · .setmenu sub grouped 8 · .setmenu mode poll_\n_Pengaturan yang sama juga ada di dashboard web › Tampilan › Template menu._`
    );
  }
};
