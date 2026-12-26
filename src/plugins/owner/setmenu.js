import * as custom from "@/core/custom.js";

// Atur template menu — sinkron dengan dashboard web (Tampilan › Template menu): keduanya menulis pengaturan yang sama.
//   .setmenu                       → daftar pilihan (gaya & template)
//   .setmenu <acak|kotak|pohon|bintang|teks|custom> → gaya menu
//   .setmenu <id>                  → terapkan template (mis. loc.list, doc.button, a2ui.list, nested.list, select.multi)
//   .setmenu mode <list|button|poll|text> · .setmenu header <image|video|document|location|offer|a2ui|none>
//   .setmenu media <none|image|document|video> [url]  → media pendamping sebelum menu
//   .setmenu sub <commands|grouped> [perSection] · .setmenu subnav <on|off>
//   .setmenu section <angka>       → kategori per section pada daftar utama (layout lanjutan)
export default {
  name: "setmenu",
  aliases: ["menustyle", "gayamenu", "menutype", "templatemenu", "setmenustyle"],
  description: "Atur template menu (lokasi, dokumen, A2UI, select, daftar bertingkat, tombol klik)",
  category: "Owner",
  owner: true,
  example:
    ".setmenu loc.list | .setmenu nested.list | .setmenu media document | .setmenu sub grouped 8",
  async execute({ ctx, app }) {
    const args = (ctx.args || []).map(x => String(x));
    const [a = "status", b, c] = args.map(x => x.toLowerCase());
    const cur = custom.getMenu();
    const done = m =>
      ctx.ok(
        `Menu: template *${m.style || "kustom"}* · mode *${m.mode}* · header *${m.header}*` +
          `${m.sidecar.kind === "none" ? "" : ` · media *${m.sidecar.kind}*`} · sub *${m.sub.style}*`
      );
    // pengaturan lanjutan otomatis memindahkan gaya ke "custom" supaya benar-benar terlihat
    const save = patch => done(custom.setMenu({ ...cur, style: "", variant: "custom", ...patch }));
    if (a in custom.MENU_VARIANTS) {
      custom.setMenu({ ...cur, variant: a });
      return ctx.ok(`Gaya menu: *${custom.MENU_VARIANTS[a]}*\nCoba ketik ${ctx.prefix || "."}menu`);
    }

    if (a in custom.MENU_PRESETS) {
      const p = custom.MENU_PRESETS[a].menu;
      return done(
        custom.setMenu({
          ...cur,
          ...p,
          variant: "custom",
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

    const P = ctx.prefix || ".";
    const row = (title, description, id) => ({ title: title.slice(0, 24), description, id: `${P}setmenu ${id}` });
    const groups = {};
    for (const [k, v] of Object.entries(custom.MENU_PRESETS)) (groups[v.group ?? "Lainnya"] ??= []).push(row(k, v.label, k));
    const sections = [
      {
        title: "Gaya menu",
        highlight_label: "Rekomendasi",
        rows: Object.entries(custom.MENU_VARIANTS).map(([k, label]) => row(k, label, k))
      },
      ...Object.entries(groups).map(([g, rows]) => ({ title: `Kustom: ${g}`.slice(0, 24), rows }))
    ];
    return ctx.send.cta(
      `*Pengaturan menu*\n\n• Gaya aktif: *${cur.variant}*\n\nPilih dari daftar di bawah. Hasilnya sama dengan dashboard web › Tampilan.`,
      app.config?.footer || "",
      [{ name: "single_select", params: { title: "Pilih gaya menu", sections } }]
    );
  }
};
