import { renderHtml } from "@/render/index.js";
import { CARD_THEMES, CARD_FRAMES, CARD_STYLES, getGameCard, setGameCard, gameCardSummary } from "@/ui/game-card.js";
import { render as htmlFile } from "@data/html/index.js";

// Atur kartu gambar Game/RPG (hasil API wudysoft: tebak-lagu, slot, trivia, rank, level, event):
// tema warna, bingkai, gaya huruf, dan lingkup. Sama dengan .setmenu kartu & dashboard › Tampilan.
//   .kartugame                      → ringkasan + tombol pengaturan
//   .kartugame tema <id>            → ganti tema kartu
//   .kartugame reset                → kembali ke kartu modern bawaan
//   .kartugame bingkai <id>         → ganti bingkai
//   .kartugame gaya <id>            → ganti gaya huruf/isi
//   .kartugame huruf <id>           → ganti font kartu
//   .kartugame lingkup <game|all>   → hanya Game/RPG, atau semua gambar HTML
//   .kartugame uji                  → kirim contoh kartu dengan setelan sekarang
export default {
  name: "kartugame",
  aliases: ["kartugame", "setkartu", "karturpg", "gamecard"],
  description: "Atur tema, bingkai, dan gaya kartu gambar Game/RPG",
  category: "Owner",
  select: true,
  owner: true,
  example: ".kartugame | .kartugame tema kawai | .kartugame bingkai neon | .kartugame gaya komik | .kartugame uji",
  async execute({ ctx }) {
    const args = (ctx.args || []).map(x => String(x));
    const [a, b] = args.map(x => x.toLowerCase());
    const P = ctx.prefix || ".";
    const card = getGameCard();
    const done = c =>
      ctx.ok(`Kartu game/RPG diperbarui.\n${gameCardSummary(c)}\n\nLihat contohnya: ${P}kartugame uji`);

    if (!a) {
      return ctx.pickList(
        "Kartu Game/RPG",
        [
          { title: "Tema kartu", description: CARD_THEMES[card.theme].label, id: `${P}kartugame tema` },
          { title: "Bingkai kartu", description: CARD_FRAMES[card.frame], id: `${P}kartugame bingkai` },
          { title: "Gaya kartu", description: CARD_STYLES[card.style], id: `${P}kartugame gaya` },
          { title: "Huruf kartu", description: card.font, id: `${P}kartugame huruf` },
          { title: "Lingkup", description: card.scope === "all" ? "Semua gambar HTML" : "Game & RPG saja", id: `${P}kartugame lingkup` },
          { title: "Uji kartu", description: "kirim contoh kartu", id: `${P}kartugame uji` }
        ],
        {
          body: `*Kartu Game/RPG*\n\n${gameCardSummary(card)}\n\nBerlaku untuk semua kartu hasil API game/RPG: tebak-lagu, slot, trivia, rank, level, dan event.`,
          button: "Atur kartu"
        }
      );
    }

    const map = {
      tema: ["theme", CARD_THEMES],
      theme: ["theme", CARD_THEMES],
      bingkai: ["frame", CARD_FRAMES],
      frame: ["frame", CARD_FRAMES],
      gaya: ["style", CARD_STYLES],
      style: ["style", CARD_STYLES],
      huruf: ["font", { normal: "Normal", bold: "Tebal", mono: "Monospace", serif: "Serif", rounded: "Bulat" }],
      font: ["font", { normal: "Normal", bold: "Tebal", mono: "Monospace", serif: "Serif", rounded: "Bulat" }],
      lingkup: ["scope", { game: "Game & RPG saja", all: "Semua gambar HTML" }],
      scope: ["scope", { game: "Game & RPG saja", all: "Semua gambar HTML" }]
    };

    if (a === "reset") return done(setGameCard({ theme: "modern", frame: "kartu", style: "modern", font: "normal" }));

    if (a === "uji" || a === "test" || a === "contoh") {
      await ctx.react?.("⏳");
      const { buffer, url } = await renderHtml(sampleCard(card), { card, timeout: 25e3 });
      const caption = `*Contoh kartu game/RPG*\n\n${gameCardSummary(card)}\n\nUbah: ${P}kartugame`;
      if (buffer || url) {
        await ctx.send.to(ctx.chat || ctx.id, { image: buffer || { url }, caption }, { quoted: ctx.msg });
        return ctx.react?.("✅");
      }
      await ctx.react?.("⚠️");
      return ctx.reply(`${caption}\n\n_Layanan gambar sedang tidak merespons. Setelan tetap tersimpan._`);
    }

    const target = map[a];
    if (!target) return ctx.fail(`Bagian tidak dikenal.\n\n_Contoh:_ ${P}kartugame tema kawai` + `\n_Daftar:_ ${P}kartugame`);
    const [key, labels] = target;
    const now = card[key];
    const nameOf = v => (typeof labels[v] === "string" ? labels[v] : v);

    if (!b) {
      return ctx.pickList(
        `Kartu: ${key}`,
        Object.entries(labels).map(([v, label]) => ({
          title: `${v === now ? "✓ " : ""}${nameOf(v)}`.slice(0, 24),
          description: "ketuk untuk pakai",
          id: `${P}kartugame ${a} ${v}`
        })),
        { body: `*Kartu Game/RPG — ${key}*\n\nSekarang: *${now}*\n\n${Object.keys(labels).length} pilihan.` }
      );
    }
    if (!Object.hasOwn(labels, b)) return ctx.fail(`Pilihan *${b}* tidak ada.\n\n_Contoh:_ ${P}kartugame ${a} ${Object.keys(labels)[0]}`);
    return done(setGameCard({ [key]: b }));
  }
};

/** Contoh kartu bergaya sama seperti kartu game asli (judul + status + baris info). */
function sampleCard(card) {
  const bot = app.config?.name || "bot-zapo";
  return htmlFile("owner/kartugame", { bot });
}
