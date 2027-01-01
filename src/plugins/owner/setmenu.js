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
  READY_HEADERS,
  readyPacks,
  applyPack,
  saveCurrentPack
} from "@/ui/template-pack.js";
import { RAKIT_PARTS, getRakit, setRakit, rakitText, rakitGroups, getMenuText, setMenuText } from "@/ui/rakit.js";
import { CARD_THEMES, CARD_FRAMES, CARD_STYLES, getGameCard, setGameCard, gameCardSummary } from "@/ui/game-card.js";

// Tampilan bot punya DUA pintu saja supaya mudah:
//   1. Template menu  → satu ketuk, semua gaya (tema + bingkai + tombol + header + offer) ikut berganti
//   2. Rakit menu     → atur satu-satu sampai ke akarnya (tema, bingkai, huruf, gaya, header, tombol,
//                       daftar, offer, kartu game/RPG, teks menu)
// Perintah lama tetap jalan: .setmenu loc+offer+doc+list+footer · .setmenu <paket> · .setmenu mode list · dst.
export default {
  name: "setmenu",
  aliases: ["menustyle", "gayamenu", "menutype", "templatemenu", "setmenustyle"],
  description: "Atur tampilan menu: template siap pakai atau rakit sendiri sampai detail",
  category: "Owner",
  select: true,
  owner: true,
  example:
    ".setmenu | .setmenu template | .setmenu rakit | .setmenu rakit Tampilan bingkai | .setmenu rakit kartuTema=kawai | .setmenu teks",
  async execute({ ctx, app }) {
    const args = (ctx.args || []).map(x => String(x));
    const [a = "status", b, c] = args.map(x => x.toLowerCase());
    const cur = custom.getMenu();
    const P = ctx.prefix || ".";
    const done = m =>
      ctx.ok(
        `Tampilan disimpan.\nTema *${m.theme || "kustom"}* · header *${m.header}* · tombol *${m.mode}* · sub *${m.sub.style}*` +
          `\n\nCek hasilnya: ${P}menu`
      );
    // pengaturan lanjutan otomatis memindahkan gaya ke "custom" supaya benar-benar terlihat
    const save = patch => done(custom.setMenu({ ...cur, style: "", variant: "custom", ...patch }));

    /* ═════════════ 1. TEMPLATE MENU (satu ketuk) ═════════════ */
    // Bertingkat supaya tetap muat di batas WhatsApp (10 bagian × 10 baris):
    //   .setmenu template            → pilih kelompok
    //   .setmenu template <kelompok> → pilih template di kelompok itu
    //   .setmenu template siap       → pilih jenis pesan → pilih template
    if (a === "template" || a === "templates" || a === "siap" || (a === "paket" && !b)) {
      const active = activePack();
      const packs = Object.entries(allPacks());
      const ready = readyPacks();
      const readyCount = Object.keys(ready).length;
      const groupOf = id =>
        /^siap-/.test(id)
          ? "siap"
          : DESIGN_IDS.has(id)
            ? "desain"
            : /^kawai/.test(id)
              ? "kawai"
              : /^cool/.test(id)
                ? "cool"
                : /^(neoxr|nexray)/.test(id)
                  ? "neoxr"
                  : /^modern/.test(id)
                    ? "modern"
                    : /^(retro|bisnis|zen|ocean)/.test(id)
                      ? "retro"
                      : "klasik";
      const GROUP_NAMES = {
        siap: "Siap pakai 🚀",
        desain: "Desain 2026 🆕",
        modern: "Modern",
        neoxr: "Neoxr / Nexray",
        kawai: "Kawai 🌸",
        cool: "Cool ⚡",
        retro: "Retro & bisnis",
        klasik: "Klasik & lain"
      };
      const byGroup = {};
      for (const [id, p] of packs) (byGroup[groupOf(id)] ??= []).push([id, p]);
      const rowOf = (id, p) => ({
        title: `${id === active ? "✓ " : ""}${p.label}`.slice(0, 24),
        description: `${p.desc}`.slice(0, 72),
        id: `${P}setmenu paket ${id}`
      });

      // "siap": langkah jenis pesan → template
      const siapStep = a === "siap" ? (b ?? "") : b === "siap" ? (c ?? "") : null;
      if (siapStep !== null) {
        const headerOf = id => Object.keys(READY_HEADERS).find(h => id.startsWith(`siap-${h}-`)) ?? "";
        if (!siapStep) {
          const rows = Object.entries(READY_HEADERS).map(([h, label]) => {
            const list = Object.entries(ready).filter(([id]) => id.startsWith(`siap-${h}-`));
            return {
              title: `${list.some(([id]) => id === active) ? "✓ " : ""}${label}`.slice(0, 24),
              description: `${list.length} pilihan daftar & tombol`.slice(0, 72),
              id: `${P}setmenu template siap ${h}`
            };
          });
          const special = Object.entries(ready).filter(([id]) => !headerOf(id));
          rows.push({
            title: `${special.some(([id]) => id === active) ? "✓ " : ""}Poll · Teks · Carousel · Rich`.slice(0, 24),
            description: `${special.length} jenis pesan tanpa header media`.slice(0, 72),
            id: `${P}setmenu template siap lain`
          });
          return ctx.pickList("Siap pakai", rows, {
            body: `*Template siap pakai*\n\n${readyCount} template, tiap jenis pesan sudah lengkap: daftar, tombol, isi di footer/body, mendatar/menurun, offer aktif/mati.\n\nLangkah 1 dari 2: pilih jenis pesan.`,
            button: "Jenis pesan"
          });
        }
        // terima kunci maupun sebutan Indonesia: "document" / "dokumen", "none" / "tanpa"
        const SIAP_ALIAS = {
          produk: "product",
          product: "product",
          gambar: "image",
          image: "image",
          video: "video",
          gif: "video",
          dokumen: "document",
          document: "document",
          doc: "document",
          lokasi: "location",
          location: "location",
          loc: "location",
          legacy: "legacy",
          offer: "offer",
          penawaran: "offer",
          a2ui: "a2ui",
          kartu: "a2ui",
          tanpa: "none",
          none: "none",
          kosong: "none"
        };
        const key = SIAP_ALIAS[siapStep.toLowerCase()] || siapStep.toLowerCase();
        const rows =
          key === "lain" || key === "others"
            ? Object.entries(ready)
                .filter(([id]) => !headerOf(id))
                .map(([id, p]) => rowOf(id, p))
            : Object.entries(ready)
                .filter(([id]) => id.startsWith(`siap-${key}-`))
                .map(([id, p]) => rowOf(id, p));
        if (!rows.length)
          return ctx.pickList(
            "Siap pakai",
            Object.entries(READY_HEADERS).map(([h, label]) => ({ title: label.slice(0, 24), description: `Template siap pakai ${label}`, id: `${P}setmenu template siap ${h}` })),
            { body: `Jenis pesan *${siapStep}* belum ada. Pilih salah satu di bawah.`, button: "Jenis pesan" }
          );
        return ctx.pickList(`Siap pakai · ${READY_HEADERS[key] || "Lain"}`, rows, {
          body: `*Siap pakai · ${READY_HEADERS[key] || "Lain"}*\n\nLangkah 2 dari 2: ketuk untuk langsung memasang. Semua setelan lain ikut menyesuaikan.`,
          button: "Pasang template"
        });
      }

      // kelompok dipilih → daftar template kelompok itu
      const groupKey = b && GROUP_NAMES[b] ? b : "";
      if (groupKey) {
        const list = byGroup[groupKey] || [];
        return ctx.pickList(`Template · ${GROUP_NAMES[groupKey]}`, list.map(([id, p]) => rowOf(id, p)), {
          body: `*Template · ${GROUP_NAMES[groupKey]}*\n\n${list.length} template. Ketuk untuk memasang, semua setelan ikut berganti.\n\nKembali: ${P}setmenu template`,
          button: "Pasang template"
        });
      }

      // langkah 1: pilih kelompok
      const rows = Object.entries(GROUP_NAMES).map(([key, name]) => {
        const list = byGroup[key] || [];
        const cur = list.some(([id]) => id === active);
        return {
          title: `${cur ? "✓ " : ""}${name}`.slice(0, 24),
          description: `${list.length} template · ${list.slice(0, 2).map(([, p]) => p.label).join(", ")}`.slice(0, 72),
          id: `${P}setmenu template ${key}`
        };
      });
      return ctx.pickList("Template menu", rows, {
        body: `*Template menu*\n\n${packs.length} tampilan siap pakai, tidak ada yang kembar. Satu ketuk langsung mengubah tema, bingkai, header, tombol, dan offer.\n\n${readyCount} di antaranya template *siap pakai* lengkap untuk tiap jenis pesan.\n\nMau atur sendiri? ${P}setmenu rakit`,
        button: "Pilih kelompok"
      });
    }

    /* ═════════════ 2. RAKIT MENU (sampai ke akar) ═════════════ */
    if (a === "rakit") {
      const groups = rakitGroups();
      // langkah 1: pilih grup
      if (!b) {
        return ctx.pickList(
          "Rakit menu",
          Object.entries(groups).map(([g, parts]) => ({
            title: g.slice(0, 24),
            description: `${parts.length} bagian: ${parts.map(p => p.label.split(" (")[0]).slice(0, 3).join(", ")}…`.slice(0, 72),
            id: `${P}setmenu rakit ${g}`
          })),
          {
            body: `*Rakit menu*\n\n${rakitText()}\n\nKetuk grup untuk mengubah bagiannya. Semua perubahan langsung tersimpan dan sama dengan dashboard web.`,
            button: "Pilih grup"
          }
        );
      }
      // langkah 3: pilih nilai sebuah bagian (b = grup, c = bagian) — nama bagian tidak peka huruf besar
      const groupKey = Object.keys(groups).find(k => k.toLowerCase() === String(args[1]).toLowerCase());
      if (groupKey) {
        const parts = groups[groupKey];
        const part = c ? parts.find(p => p.key.toLowerCase() === c || p.label.toLowerCase() === c) : null;
        if (!part) {
          return ctx.pickList(
            groupKey,
            parts.map(p => ({
              title: `${p.label.split(" (")[0]}`.slice(0, 24),
              description: `sekarang: ${p.options[getRakit()[p.key]] ?? "-"}`.slice(0, 72),
              id: `${P}setmenu rakit ${groupKey} ${p.key}`
            })),
            { body: `*${groupKey}*\n\nKetuk bagian yang mau diubah.`, button: "Pilih bagian" }
          );
        }
        const now = getRakit()[part.key];
        const opts = Object.entries(part.options);
        return ctx.pickList(
          part.label,
          opts.map(([v, label]) => ({
            title: `${v === now ? "✓ " : ""}${label}`.slice(0, 24),
            description: `${groupKey} · ketuk untuk pakai`.slice(0, 72),
            id: `${P}setmenu rakit ${part.key}=${v}`
          })),
          { body: `*${part.label}*\n\nSekarang: *${part.options[now] ?? now}*\n\n${opts.length} pilihan.`, button: "Pilih" }
        );
      }
      // langsung: .setmenu rakit kartuTema=kawai (bisa beberapa: tema=cyber bingkai=crimson)
      const patch = parseRakitArgs(args.slice(1));
      if (!patch) return ctx.fail(`Pilihan tidak dikenal.\n\n_Contoh:_ ${P}setmenu rakit kartuTema=kawai\n_Daftar grup:_ ${P}setmenu rakit`);
      const value = setRakit(patch);
      return ctx.ok(`Rakit menu disimpan.\n\n${rakitText(value)}\n\nCek hasilnya: ${P}menu`);
    }

    /* ═════════════ teks menu (langsung diedit) ═════════════ */
    if (a === "teks" || a === "text") {
      if (!b) {
        const t = getMenuText();
        return ctx.reply(
          `*Teks menu*\n\nTemplate sekarang:\n\`\`\`\n${(t.template || t.defTpl).slice(0, 1200)}\n\`\`\`\n\nGanti:\n${P}setmenu teks <tulisan baru>\nKembalikan bawaan: ${P}setmenu teks bawaan\n\n_Placeholder:_ ${custom.MENU_VARS.slice(0, 12).map(v => `{${v}}`).join(" ")}`
        );
      }
      if (["bawaan", "default", "reset"].includes(b)) {
        setMenuText({ template: "" });
        return ctx.ok(`Teks menu kembali ke bawaan tema.\n\nCek: ${P}menu`);
      }
      const template = args.slice(1).join(" ");
      setMenuText({ template });
      return ctx.ok(`Teks menu disimpan (${template.length} karakter).\n\nCek: ${P}menu`);
    }

    /* ═════════════ kartu game/RPG ═════════════ */
    if (a === "kartu" || a === "kartugame" || a === "card") {
      const card = getGameCard();
      if (!b) {
        return ctx.pickList(
          "Kartu Game/RPG",
          [
            { title: `Tema kartu`, description: CARD_THEMES[card.theme].label, id: `${P}setmenu kartu tema` },
            { title: `Bingkai kartu`, description: CARD_FRAMES[card.frame], id: `${P}setmenu kartu bingkai` },
            { title: `Gaya kartu`, description: CARD_STYLES[card.style], id: `${P}setmenu kartu gaya` },
            { title: `Huruf kartu`, description: card.font, id: `${P}setmenu kartu huruf` },
            { title: `Lingkup`, description: card.scope === "all" ? "Semua gambar HTML" : "Game & RPG saja", id: `${P}setmenu kartu lingkup` },
            { title: `Uji kartu`, description: "kirim contoh kartu", id: `${P}kartugame uji` }
          ],
          { body: `*Kartu Game/RPG*\n\n${gameCardSummary(card)}\n\nBerlaku untuk semua kartu hasil API game/RPG (tebak-lagu, slot, trivia, rank, level).`, button: "Atur kartu" }
        );
      }
      const map = {
        tema: ["theme", CARD_THEMES],
        theme: ["theme", CARD_THEMES],
        bingkai: ["frame", CARD_FRAMES],
        frame: ["frame", CARD_FRAMES],
        gaya: ["style", CARD_STYLES],
        style: ["style", CARD_STYLES],
        huruf: ["font", { normal: 1, bold: 1, mono: 1, serif: 1, rounded: 1 }],
        font: ["font", { normal: 1, bold: 1, mono: 1, serif: 1, rounded: 1 }],
        lingkup: ["scope", { game: 1, all: 1 }],
        scope: ["scope", { game: 1, all: 1 }]
      };
      const target = map[b];
      if (!target) return ctx.fail(`Bagian kartu tidak dikenal.\n\n_Contoh:_ ${P}setmenu kartu tema`);
      const [key, opts] = target;
      const labels = key === "theme" ? Object.fromEntries(Object.entries(CARD_THEMES).map(([k, v]) => [k, v.label])) : opts;
      const now = card[key];
      if (!c) {
        return ctx.pickList(
          `Kartu: ${key}`,
          Object.entries(labels).map(([v, label]) => ({
            title: `${v === now ? "✓ " : ""}${typeof label === "string" ? label : v}`.slice(0, 24),
            description: "ketuk untuk pakai",
            id: `${P}setmenu kartu ${b} ${v}`
          })),
          { body: `*Kartu Game/RPG — ${key}*\n\nSekarang: *${now}*` }
        );
      }
      if (!Object.hasOwn(labels, c)) return ctx.fail(`Pilihan *${c}* tidak ada.\n\n_Contoh:_ ${P}setmenu kartu ${b} ${Object.keys(labels)[0]}`);
      const next = setGameCard({ [key]: c });
      return ctx.ok(`Kartu game/RPG diperbarui.\n${gameCardSummary(next)}\n\nLihat contoh: ${P}kartugame uji`);
    }

    /* ═════════════ subperintah lama (tetap jalan) ═════════════ */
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
          `Belum ada template kustom.\n\nSimpan tampilan sekarang:\n${P}setmenu paket simpan <id> [nama]\n\nAtur dulu gaya lewat ${P}setmenu rakit`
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
      if (!patch) return ctx.fail(`Pilihan tidak dikenal. Buka ${P}setmenu rakit`);
      const value = setRakit(patch);
      return ctx.ok(`Rakit menu disimpan.\n\n${rakitText(value)}`);
    }
    const raw = args.join(" ");
    const single = ["mode", "header", "sub", "subnav", "section"].includes(a) && !/[+=]|--/.test(raw);
    if (!single && !(a in custom.MENU_PRESETS) && !(args.length === 1 && a in custom.MENU_VARIANTS) && (/[+]|--|=/.test(raw) || args.length > 1)) {
      const patch = parseCombo(args);
      if (!patch) return ctx.fail(`Ada kata yang tidak dikenal.\nContoh: ${P}setmenu loc+offer+doc+list+footer\nAtau pilih dari daftar: ${P}setmenu rakit`);
      const value = setRakit(patch);
      return ctx.ok(`Menu dirakit.\n\n${rakitText(value)}\n\nCek: ${P}menu`);
    }
    if (a in custom.MENU_VARIANTS) {
      custom.setMenu({ ...cur, variant: a });
      return ctx.ok(`Gaya menu: *${custom.MENU_VARIANTS[a]}*\nCoba ketik ${P}menu`);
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
    if (a === "header" && b in custom.MENU_HEADERS) return save({ header: b, showBanner: b !== "none" });
    if (a === "sub" && b in custom.SUB_STYLES) return save({ sub: { ...cur.sub, style: b, ...(Number(c) ? { perSection: Number(c) } : {}) } });
    if (a === "subnav" && ["on", "off"].includes(b)) return save({ sub: { ...cur.sub, nav: b === "on" } });
    if (a === "section" && Number.isFinite(Number(b)))
      return save({ layout: { ...cur.layout, enabled: true, list: { ...cur.layout.list, perSection: Number(b) } } });

    /* ═════════════ layar utama: DUA pintu ═════════════ */
    const active = activePack();
    const card = getGameCard();
    return ctx.pickList(
      "Tampilan bot",
      [],
      {
        sections: [
          {
            title: "Template menu",
            rows: [
              { title: "Pilih template", description: `${Object.keys(allPacks()).length} tampilan siap pakai, semua beda`, id: `${P}setmenu template` },
              { title: "Template saya", description: `${Object.keys(customPacks()).length} tersimpan · simpan tampilan ini`, id: `${P}setmenu paket saya` }
            ]
          },
          {
            title: "Rakit menu",
            rows: [
              { title: "Tema & bingkai", description: `sekarang: ${active ? active.label : "kustom"}`, id: `${P}setmenu rakit Tampilan` },
              { title: "Pesan & tombol", description: "header, jenis tombol, panel, susunan", id: `${P}setmenu rakit Pesan` },
              { title: "Daftar & offer", description: "gaya daftar, sub-daftar, label offer", id: `${P}setmenu rakit Daftar` },
              { title: "Kartu game/RPG", description: gameCardSummary(card).slice(0, 60), id: `${P}setmenu kartu` },
              { title: "Teks menu", description: "tulis sendiri, placeholder {user} {bot}", id: `${P}setmenu teks` }
            ]
          }
        ],
        body: `*Tampilan bot*\n\nTemplate aktif: *${active ? resolvePack(active)?.label ?? active : "kombinasi sendiri"}*\nKartu game: *${CARD_THEMES[card.theme].label}* · *${CARD_FRAMES[card.frame].split(":")[0]}*\n\nPilih *Template menu* untuk satu ketuk, atau *Rakit menu* untuk mengatur sendiri sampai detail.`,
        button: "Pilih"
      }
    );
  }
};

/** desain baru (inspirasi SUKUNA_MD) — dikelompokkan sendiri di daftar template */
const DESIGN_IDS = new Set(["crimson", "oracle", "glitch", "runic", "obsidian", "vapor", "mirage", "eclipse", "phantom", "monolith", "void", "titanium", "inferno", "codex", "onyx", "kord", "arcade", "matrix", "samurai", "ghost", "classy", "freeway"]);

/** "tema=cyber bingkai=crimson kartuTema=kawai" → objek bagian rakit. */
const RAKIT_ALIAS = {
  theme: "tema", bingkai: "bingkai", frame: "bingkai", huruf: "huruf", font: "huruf", gaya: "gaya", style: "gaya",
  header: "header", mode: "mode", tombol: "mode", set: "set", isi: "set", sheet: "sheet", panel: "sheet",
  scope: "scope", cakupan: "scope", teks: "textIn", textin: "textIn", susunan: "susunan", layout: "susunan",
  ikon: "ikon", label: "ikon", format: "format", list: "listStyle", liststyle: "listStyle", daftar: "listStyle",
  sub: "sub", subnav: "subnav", section: "perSection", persection: "perSection", max: "maxButtons",
  maxbuttons: "maxButtons", badge: "badge", offer: "offer", offergaya: "offerGaya",
  kartutema: "kartuTema", kartubingkai: "kartuBingkai", kartugaya: "kartuGaya", kartuhuruf: "kartuHuruf",
  kartulingkup: "kartuLingkup", kartu: "kartuTema"
};

function parseRakitArgs(args = []) {
  const words = [args].flat().join(" ").replace(/--/g, " ").replace(/[+,|&]/g, " ").split(/\s+/).filter(Boolean);
  const out = {};
  for (const w of words) {
    const [rawK, v] = w.split("=");
    if (v === undefined) continue;
    const k = rawK.toLowerCase();
    // nama bagian langsung (kartuTema, listStyle, …) atau singkatan sehari-hari (tema, bingkai, huruf)
    const key = Object.hasOwn(RAKIT_PARTS, rawK) ? rawK : RAKIT_ALIAS[k] || (Object.hasOwn(RAKIT_PARTS, k) ? k : "");
    if (!key || !RAKIT_PARTS[key]) continue;
    if (Object.hasOwn(RAKIT_PARTS[key].options, v)) out[key] = v;
  }
  return Object.keys(out).length ? out : null;
}
