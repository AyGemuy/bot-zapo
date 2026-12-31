import * as custom from "@/core/custom.js";
import { comboRows, PARTS, parseCombo, getCombo, applyCombo, comboText } from "@/ui/compose.js";
import {
  PACKS,
  SHAPES,
  allPacks,
  customPacks,
  deletePack,
  packSummary,
  resolvePack,
  randomPack,
  activePack,
  applyPack,
  saveCurrentPack
} from "@/ui/template-pack.js";

// Rakit sekaligus: .setmenu loc+offer+doc+list+footer (juga --header loc --offer on …) · .setmenu rakit
// Atur template menu — sinkron dengan dashboard web (Tampilan › Template menu): keduanya menulis pengaturan yang sama.
//   .setmenu                       → daftar template paket (satu pilihan, semua gaya ikut)
//   .setmenu <paket> | paket <id>  → terapkan paket (tema + bingkai + menu + tombol sekaligus)
//   .setmenu paket simpan <id> [nama]  → simpan tampilan SEKARANG sebagai template kustom
//   .setmenu paket hapus <id>  ·  .setmenu paket saya  → kelola template kustom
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
  select: true,
  owner: true,
  example:
    ".setmenu loc+offer+doc+list+footer | .setmenu rakit | .setmenu loc.list | .setmenu nested.list | .setmenu media document | .setmenu sub grouped 8",
  async execute({ ctx, app }) {
    const args = (ctx.args || []).map(x => String(x));
    const [a = "status", b, c] = args.map(x => x.toLowerCase());
    const cur = custom.getMenu();
    const done = m =>
      ctx.ok(
        `Menu: template *${m.style || "kustom"}* · mode *${m.mode}* · header *${m.header}*` +
          ` · sub *${m.sub.style}*`
      );
    // pengaturan lanjutan otomatis memindahkan gaya ke "custom" supaya benar-benar terlihat
    const save = patch => done(custom.setMenu({ ...cur, style: "", variant: "custom", ...patch }));
    const P = ctx.prefix || ".";
    // daftar pilih per bagian; tiap ketuk mengubah satu bagian, lainnya tetap
    const builder = combo =>
      ctx.send.cta(
        `*Rakit menu*\n\n${comboText(combo)}\n\nKetuk untuk mengubah, atau tulis sekaligus:\n${P}setmenu loc+offer+doc+list+footer\n\nCek hasil: ${P}menu`,
        app.config?.footer || "",
        [
          {
            name: "single_select",
            params: {
              title: "Ubah bagian",
              sections: Object.entries(PARTS).map(([k, part]) => ({
                title: part.label.slice(0, 24),
                rows: Object.entries(part.options).map(([v, label]) => ({
                  title: `${combo[k] === v ? "✓ " : ""}${label}`.slice(0, 24),
                  description: part.label,
                  id: `${P}setmenu set ${k === "textIn" ? "teks" : k === "mode" ? "tombol" : k}=${v}`
                }))
              }))
            }
          }
        ]
      );
    if (a === "bentuk") {
      // langkah 2: semua bentuk kiriman untuk tampilan yang dipilih
      if (!Object.hasOwn(allPacks(), b ?? ""))
        return ctx.pickList(
          "Pilih tampilan",
          Object.entries(allPacks()).map(([k, v]) => ({ title: v.label, description: v.desc.slice(0, 72), id: `${P}setmenu bentuk ${k}` })),
          { body: `Langkah 1 dari 2: pilih tampilan (tema, bingkai, gaya).\n${Object.keys(allPacks()).length} tampilan × ${Object.keys(SHAPES).length} bentuk.`, button: "Tampilan" }
        );
      const groups = {};
      for (const [k, v] of Object.entries(SHAPES)) (groups[v.group] ??= []).push({ title: v.label.slice(0, 24), description: `${allPacks()[b].label} · ${v.label}`.slice(0, 72), id: `${P}setmenu paket ${b}.${k}` });
      return ctx.send.cta(`*Tampilan: ${allPacks()[b].label}*\n\nLangkah 2 dari 2: pilih bentuk menu.`, app.config?.footer || "", [
        { name: "single_select", params: { title: "Pilih bentuk", sections: Object.entries(groups).map(([title, rows]) => ({ title, rows })) } }
      ]);
    }
    if (a === "tombol" && !b) {
      // kombinasi tombol: tiap pilihan hanya mengubah bagiannya, sisanya tetap
      const now = getCombo();
      const section = (title, key) => ({
        title,
        rows: Object.entries(PARTS[key].options).map(([v, label]) => ({ title: `${now[key] === v ? "✓ " : ""}${label}`.slice(0, 24), description: label.slice(0, 72), id: `${P}setmenu set ${key}=${v}` }))
      });
      return ctx.send.cta(
        `*Kombinasi tombol menu*\n\n${comboText(now)}\n\nPilih satu bagian; bagian lain tidak berubah.`,
        app.config?.footer || "",
        [{ name: "single_select", params: { title: "Atur tombol", sections: [section("Jenis menu", "mode"), section("Isi tombol", "set"), section("Berlaku untuk", "scope"), section("Offer", "offer"), section("Panel Menu", "sheet"), section("Header (lokasi / media)", "header")] } }]
      );
    }
    /* ---------- template kustom: simpan / hapus / daftar ---------- */
    if (a === "paket" && ["simpan", "save", "buat", "baru"].includes(b)) {
      const id = args[2];
      if (!id)
        return ctx.fail(`Tulis ID template.\n\n_Contoh:_ ${P}setmenu paket simpan kawai-manis Kawai Manis`);
      const label = args.slice(3).join(" ").trim();
      try {
        const p = saveCurrentPack({ id, label: label || undefined });
        const pk = resolvePack(p.id);
        return ctx.ok(
          `Template kustom *${p.label}* disimpan.\n${pk ? packSummary(pk) : ""}\n\nPakai: ${P}setmenu paket ${p.id}\nDaftar: ${P}setmenu paket saya`
        );
      } catch (e) {
        return ctx.fail(e.message || "Gagal menyimpan template.");
      }
    }
    if (a === "paket" && ["hapus", "delete", "del"].includes(b)) {
      if (!args[2]) return ctx.fail(`Tulis ID template. Contoh: ${P}setmenu paket hapus kawai-manis`);
      try {
        deletePack(args[2]);
        return ctx.ok(`Template kustom *${args[2]}* dihapus.`);
      } catch (e) {
        return ctx.fail(e.message || "Gagal menghapus template.");
      }
    }
    if (a === "paket" && ["saya", "kustom", "custom", "list"].includes(b)) {
      const mine = customPacks();
      const ids = Object.keys(mine);
      if (!ids.length)
        return ctx.ok(
          `Belum ada template kustom.\n\nSimpan tampilan sekarang:\n${P}setmenu paket simpan <id> [nama]\n\nAtur dulu gaya lewat ${P}setmenu rakit atau ${P}tema.`
        );
      const active = activePack();
      return ctx.pickList(
        "Template kustom",
        ids.map(id => ({
          title: `${id === active ? "✓ " : ""}${mine[id].label}`.slice(0, 24),
          description: `${packSummary(mine[id])} · ketuk untuk pakai`.slice(0, 72),
          id: `${P}setmenu paket ${id}`
        })),
        { body: `*Template kustom* (${ids.length})\n\nKetuk untuk memakai. Hapus: ${P}setmenu paket hapus <id>`, button: "Pakai template" }
      );
    }
    const packId = a === "paket" ? b : a === "acak-semua" ? randomPack() : args.length === 1 && resolvePack(a) ? a : "";
    if (packId) {
      const p = applyPack(packId);
      return p ? ctx.ok(`Template *${p.label}* dipakai.\nTema, bingkai pesan, menu, dan tombol sudah mengikuti.\n\nCek: ${P}menu`) : ctx.fail(`Paket tidak ada. Buka ${P}setmenu`);
    }
    if (a === "rakit") return builder(getCombo());
    if (a === "combo") {
      // langkah 1: pilih header · langkah 2: semua paduan media × tombol × offer × posisi teks
      const header = parseCombo([b ?? ""])?.header;
      if (!header)
        return ctx.pickList(
          "Pilih header",
          Object.entries(PARTS.header.options).map(([k, v]) => ({ title: v.slice(0, 24), description: "Lihat semua kombinasinya", id: `${P}setmenu combo ${k}` })),
          { body: "Langkah 1 dari 2: pilih header menu.", button: "Header" }
        );
      return ctx.send.cta(`*Kombinasi: ${PARTS.header.options[header]}*\n\nLangkah 2 dari 2: pilih satu paduan.`, app.config?.footer || "", [
        { name: "single_select", params: { title: "Pilih kombinasi", sections: comboRows(header, P) } }
      ]);
    }
    if (a === "set") {
      const patch = parseCombo(args.slice(1));
      return patch ? builder(applyCombo(patch)) : ctx.fail(`Pilihan tidak dikenal. Buka ${P}setmenu rakit`);
    }
    const raw = args.join(" ");
    const single = ["mode", "header", "sub", "subnav", "section"].includes(a) && !/[+=]|--/.test(raw);
    if (!single && !(a in custom.MENU_PRESETS) && !(args.length === 1 && a in custom.MENU_VARIANTS) && (/[+]|--|=/.test(raw) || args.length > 1)) {
      const patch = parseCombo(args);
      if (!patch) return ctx.fail(`Ada kata yang tidak dikenal.\nContoh: ${P}setmenu loc+offer+doc+list+footer\nAtau pilih dari daftar: ${P}setmenu rakit`);
      return ctx.ok(`Menu dirakit:\n${comboText(applyCombo(patch, { full: true }))}\n\nCek: ${P}menu`);
    }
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
          compose: false,
          textIn: "body",
          style: a,
          layout: p.layout || { enabled: false },
          sub: p.sub || {}
        })
      );
    }
    if (a === "mode" && b in custom.MENU_MODES) return save({ mode: b });
    if (a === "header" && b in custom.MENU_HEADERS)
      return save({ header: b, showBanner: b !== "none" });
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

    const row = (title, description, id) => ({ title: title.slice(0, 24), description, id: `${P}setmenu ${id}` });
    const groups = {};
    for (const [k, v] of Object.entries(custom.MENU_PRESETS)) (groups[v.group ?? "Lainnya"] ??= []).push(row(k, v.label, k));
    const active = activePack();
    const sections = [
      {
        title: "Template paket",
        highlight_label: "Semua ikut",
        rows: Object.entries(allPacks()).map(([k, v]) => row(`${k === active ? "✓ " : ""}${v.label}`, `${v.desc} · ${packSummary(v)}`.slice(0, 72), `paket ${k}`))
      },
      {
        title: "Template kustom",
        highlight_label: `${Object.keys(customPacks()).length} tersimpan`,
        rows: [
          row("Template saya", "paket saya", "daftar template buatan sendiri"),
          row("Simpan tampilan ini", "paket simpan", `contoh: ${P}setmenu paket simpan gayaku`),
          row("Hapus template", "paket hapus", `contoh: ${P}setmenu paket hapus gayaku`)
        ]
      },
      {
        title: "Full kombinasi",
        highlight_label: `${Object.keys(allPacks()).length * Object.keys(SHAPES).length} pilihan`,
        rows: [row("Atur tombol", "offer, lokasi/media, panel, isi tombol", "tombol"), row("Tampilan × bentuk", "pilih tampilan lalu header, tombol, offer", "bentuk"), row("Acak semua", "satu kombinasi acak", "acak-semua")]
      },
      { title: "Rakit kombinasi", highlight_label: "Baru", rows: [row("Semua kombinasi", "pilih header, lalu paduan lengkap", "combo"), row("Rakit per bagian", "ubah satu-satu, termasuk gaya teks", "rakit")] },
      ...Object.entries(groups).map(([g, rows]) => ({ title: `Kustom: ${g}`.slice(0, 24), rows }))
    ];
    return ctx.send.cta(
      `*Pengaturan menu*\n\n• Template aktif: *${resolvePack(active)?.label ?? "kombinasi sendiri"}*\n\nPilih dari daftar di bawah. Hasilnya sama dengan dashboard web › Tampilan.`,
      app.config?.footer || "",
      [{ name: "single_select", params: { title: "Pilih gaya menu", sections } }]
    );
  }
};
