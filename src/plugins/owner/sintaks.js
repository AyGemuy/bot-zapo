import * as custom from "@/core/custom.js";
import { standardize, kvBlock, bullets, section, note, dots } from "@/ui/text-standard.js";
import { polish } from "@/ui/tidy-text.js";

// Satu tempat untuk melihat & mengatur standar penulisan teks bot:
//   spasi  : satu spasi setelah tanda baca, tanpa spasi berlebih
//   tab    : kolom "Label : nilai" rata dalam satu blok
//   titik  : pemisah " · " seragam, butir "▸" / sub-butir "◦"
//   backtick: perintah `.cmd` dan nilai teknis (angka, versi, tautan repo) otomatis
//   tebal  : label *tebal*, judul "–  *J U D U L*" · miring: keterangan _miring_
export default {
  name: "sintaks",
  aliases: ["syntax", "standartext", "textstyle", "gayatext"],
  description: "Standar penulisan semua plugin: spasi, tab, titik, backtick, tebal, miring",
  category: "Owner",
  select: true,
  owner: true,
  example: ".sintaks | .sintaks uji | .sintaks mati | .sintaks hidup",
  async execute({ ctx, app }) {
    const P = ctx.prefix || ".";
    const sub = String(ctx.args?.[0] || "").toLowerCase();
    const cur = custom.getStyle();
    const aktif = cur.textStandard !== false;

    if (["hidup", "on", "aktif", "nyala"].includes(sub)) {
      custom.setStyle({ textStandard: true });
      return ctx.ok(
        "Standar penulisan *aktif*. Semua balasan plugin memakai spasi, tab, titik, backtick, tebal, dan miring yang sama."
      );
    }
    if (["mati", "off", "nonaktif"].includes(sub)) {
      custom.setStyle({ textStandard: false });
      return ctx.ok(
        "Standar penulisan *dimatikan*. Teks plugin dikirim apa adanya (perapian dasar tetap jalan)."
      );
    }

    if (["uji", "test", "contoh", "demo"].includes(sub)) {
      const sample = [
        section("contoh kolom"),
        kvBlock([
          ["Nama bot", app.config?.name || "bot-zapo"],
          ["Versi", "2.1.0"],
          ["Node.js", process.version],
          ["Perintah", String(app.runtime?.loader?.commandMap?.size ?? 0)],
          ["Prefix", P]
        ]),
        "",
        section("contoh butir"),
        bullets([
          "Perintah otomatis jadi backtick: .menu, .sc, .apisync status",
          "Pemisah titik seragam"
        ]),
        bullets(["Sub-butir menjorok dua spasi"], { sub: true, indent: "  " }),
        "",
        note("Keterangan pendek selalu miring seperti ini."),
        "",
        dots(["Spasi", "Tab", "Titik", "Backtick", "Tebal", "Miring"])
      ].join("\n");
      return ctx.reply(polish(sample));
    }

    const rows = [
      ["Standar", aktif ? "aktif" : "mati"],
      ["Perapian teks", cur.tidyText ? "aktif" : "mati"],
      ["Tema per plugin", cur.themeOnPlugins ? "aktif" : "mati"],
      ["Huruf", cur.font],
      ["Struktur pesan", app.config?.structureText !== false ? "aktif" : "mati"]
    ];
    return ctx.pickList(
      "Standar penulisan",
      [
        {
          title: aktif ? "Matikan standar" : "Hidupkan standar",
          description: "Berlaku untuk semua plugin",
          id: `${P}gaya ${aktif ? "mati" : "hidup"}`
        },
        {
          title: "Lihat contoh",
          description: "Contoh kolom, butir, dan backtick",
          id: `${P}gaya uji`
        },
        {
          title: "Rakit menu",
          description: "Atur tema, bingkai, huruf, tombol",
          id: `${P}setmenu rakit`
        },
        {
          title: "Template menu",
          description: "Ganti semua gaya sekaligus",
          id: `${P}setmenu template`
        }
      ],
      {
        body: [
          section("standar penulisan"),
          kvBlock(rows),
          "",
          note(
            "Backtick dipasang otomatis pada perintah dan nilai teknis. Matikan bila ingin teks apa adanya."
          )
        ].join("\n")
      }
    );
  }
};
