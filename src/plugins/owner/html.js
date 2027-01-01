import * as store from "@data/html/index.js";

// Semua tampilan HTML bot (kartu rich, papan game, kartu RPG, maker) kini tinggal di data/html/.
// Daftar berkasnya dibaca otomatis oleh data/html/index.js, jadi tidak ada registri manual:
// menambah atau menghapus .html langsung terpakai pada pemuatan berikutnya.
export default {
  name: "html",
  aliases: ["tampilanhtml", "htmlbot", "htmledit"],
  description:
    "Kelola tampilan HTML bot di data/html/: daftar, lihat, simpan, uji, hapus, muat ulang",
  category: "Owner",
  select: true,
  owner: true,
  example:
    ".html | .html list rpg | .html lihat rich/card | .html simpan rich/card | .html uji game/bingo-1",
  async execute({ ctx }) {
    const P = ctx.prefix || ".";
    const [sub = "list", ...rest] = (ctx.args || []).map(x => String(x));
    const s = sub.toLowerCase();
    const arg = rest.join(" ").trim();

    /* ---------- daftar ---------- */
    if (["", "list", "daftar", "semua"].includes(s) || s === "list") {
      const all = store.list(true);
      const folder = (arg || "").toLowerCase();
      const pick = folder ? all.filter(n => n.startsWith(`${folder}/`)) : all;
      if (!pick.length)
        return ctx.fail(
          folder ? `Tidak ada HTML di folder *${folder}*.` : "Belum ada berkas HTML di data/html/."
        );
      const groups = {};
      for (const n of pick) {
        const [dir] = n.includes("/") ? n.split("/") : ["lain"];
        (groups[dir] ??= []).push(n);
      }
      const rows = Object.entries(groups).map(([dir, names]) => {
        const bytes = names.reduce((a, n) => a + (store.info(n)?.bytes ?? 0), 0);
        return [dir, `${names.length} berkas · ${(bytes / 1024).toFixed(1)} KB`];
      });
      const total = pick.reduce((a, n) => a + (store.info(n)?.bytes ?? 0), 0);
      return ctx.pickList(
        "Tampilan HTML",
        Object.entries(groups)
          .slice(0, 9)
          .map(([dir]) => ({
            title: `Folder ${dir}`,
            description: `${groups[dir].length} berkas`,
            id: `${P}html list ${dir}`
          }))
          .concat([
            {
              title: "Muat ulang semua",
              description: "Baca ulang berkas dari disk",
              id: `${P}html muat`
            }
          ]),
        {
          body: [
            `–  *T A M P I L A N  H T M L*`,
            "",
            ...rows.map(([dir, val]) => `▸ *${dir}* : ${val}`),
            "",
            `_Total ${pick.length} berkas · ${(total / 1024).toFixed(1)} KB · folder data/html/_`,
            "",
            `_${P}html lihat <nama> · ${P}html simpan <nama> (balas kode HTML) · ${P}html uji <nama>_`
          ].join("\n")
        }
      );
    }

    /* ---------- lihat isi ---------- */
    if (["lihat", "view", "isi", "buka"].includes(s)) {
      if (!arg) return ctx.fail(`Sebutkan namanya. Contoh: ${P}html lihat rich/card`);
      const info = store.info(arg);
      if (!info) return ctx.fail(`Template *${arg}* tidak ada. Cek daftar: ${P}html list`);
      const body = store.read(arg);
      const head = `–  *${info.name.toUpperCase()}*\n\n▸ *Ukuran* : ${(info.bytes / 1024).toFixed(1)} KB\n▸ *Baris* : ${info.lines}\n▸ *Gaya* : ${info.mode === "js" ? "template JS (${…})" : "mustache ({{…}})"}\n▸ *Variabel* : ${info.vars.length ? info.vars.join(", ") : "-"}`;
      if (body.length > 3200)
        return ctx.ok(
          `${head}\n\n_Terlalu panjang untuk dikirim sebagai teks (${body.length} karakter). Buka berkasnya langsung: data/html/${info.name}.html_`
        );
      return ctx.ok(`${head}\n\n\`\`\`html\n${body}\n\`\`\``);
    }

    /* ---------- simpan / ubah ---------- */
    if (["simpan", "save", "edit", "set", "ubah"].includes(s)) {
      if (!arg) return ctx.fail(`Sebutkan nama template. Contoh: ${P}html simpan rich/card`);
      const quoted = ctx.quoted?.text || ctx.quoted?.caption || "";
      const raw = (quoted || ctx.query.replace(/^\S+\s+\S+\s*/, "")).trim();
      const body = raw.replace(/^```[a-z]*\n?/i, "").replace(/```$/, "");
      if (!body)
        return ctx.fail(
          `Balas berkas HTML-nya, atau tulis isinya setelah nama.\n\n_Contoh: ${P}html simpan rich/card lalu balas kode HTML-nya._`
        );
      const saved = store.save(arg, body);
      return ctx.ok(
        `Tersimpan.\n\n▸ *Nama* : ${saved.name}\n▸ *Ukuran* : ${(saved.bytes / 1024).toFixed(1)} KB\n\n_Perubahan langsung dipakai pada render berikutnya._`
      );
    }

    /* ---------- hapus ---------- */
    if (["hapus", "remove", "delete"].includes(s)) {
      if (!arg) return ctx.fail(`Sebutkan nama template. Contoh: ${P}html hapus rich/card`);
      if (!store.has(arg)) return ctx.fail(`Template *${arg}* tidak ada.`);
      store.remove(arg);
      return ctx.ok(
        `Template *${arg}* dihapus. Plugin yang memakainya akan memakai cadangan teks.`
      );
    }

    /* ---------- muat ulang ---------- */
    if (["muat", "reload", "refresh", "segarkan"].includes(s)) {
      store.reload();
      return ctx.ok(
        `Daftar dan isi HTML dibaca ulang dari data/html/. Sekarang ada ${store.list(true).length} berkas.`
      );
    }

    /* ---------- uji render ---------- */
    if (["uji", "test", "cek"].includes(s)) {
      if (!arg) return ctx.fail(`Sebutkan nama template. Contoh: ${P}html uji game/bingo-1`);
      if (!store.has(arg)) return ctx.fail(`Template *${arg}* tidak ada.`);
      const info = store.info(arg);
      const dummy = new Proxy(function () {}, {
        get: (t, k) =>
          k === Symbol.toPrimitive ? () => "" : k === Symbol.iterator ? function* () {} : dummy,
        apply: () => dummy,
        construct: () => dummy
      });
      try {
        const vars = {};
        for (const k of info.vars) vars[k] = dummy;
        if (info.vars.includes("this")) vars.__this = dummy;
        const out = store.render(arg, vars);
        const rows = [
          `▸ *Ukuran hasil* : ${(out.length / 1024).toFixed(1)} KB`,
          `▸ *Gaya* : ${info.mode}`,
          `▸ *Variabel* : ${info.vars.length}`,
          `▸ *Awal* : ${out.trim().slice(0, 40).replaceAll("\n", " ")}`
        ];
        return ctx.ok(
          `–  *U J I  ${info.name.toUpperCase()}*\n\n${rows.join("\n")}\n\n_Render berhasil dengan nilai contoh._`
        );
      } catch (e) {
        return ctx.fail(`Render gagal: ${e.message}`);
      }
    }

    /* ---------- cari ---------- */
    if (["cari", "find", "search"].includes(s)) {
      if (!arg) return ctx.fail(`Contoh: ${P}html cari gradient`);
      const hits = [];
      for (const n of store.list()) {
        const body = store.read(n);
        if (body.toLowerCase().includes(arg.toLowerCase())) {
          const at = body.toLowerCase().indexOf(arg.toLowerCase());
          hits.push([
            n,
            body.slice(Math.max(0, at - 30), at + arg.length + 30).replaceAll("\n", " ")
          ]);
        }
      }
      if (!hits.length) return ctx.fail(`Tidak ada template yang memuat *${arg}*.`);
      return ctx.ok(
        `–  *C A R I  H T M L*\n\n` +
          hits
            .slice(0, 10)
            .map(([n, snip]) => `▸ *${n}*\n  ◦  …${snip.trim()}…`)
            .join("\n")
      );
    }

    return ctx.fail(`Perintah: ${P}html list · lihat · simpan · uji · hapus · muat · cari`);
  }
};
