// .kartu — ubah teks jadi kartu gambar (PNG/JPEG) bertema. Tanpa sharp: jimp + ffmpeg.
//   .kartu                      → pilih tema lewat tombol
//   .kartu Judul | isi kartu    → kartu tema bawaan
//   .kartu sky Judul | isi      → tema tertentu (emerald, sky, sunset, violet, mono, gold)
//   .kartu Judul (balas teks)   → isi diambil dari pesan yang dikutip
import { THEMES } from "@/ui/card-image.js";
import { sendCardImage } from "@/ui/rich-info.js";

const THEME_LABEL = {
  emerald: ["Emerald", "Hijau zamrud dengan garis emas"],
  sky: ["Sky", "Biru malam dengan garis biru muda"],
  sunset: ["Sunset", "Jingga hangat"],
  violet: ["Violet", "Ungu lembut"],
  mono: ["Mono", "Abu netral, cocok untuk teks panjang"],
  gold: ["Gold", "Hitam keemasan"]
};

function themeRows(P) {
  return Object.entries(THEME_LABEL).map(([id, [title, description]]) => ({
    title,
    description,
    id: `${P}kartu ${id}`
  }));
}

/** Pisahkan "judul | isi" jadi bagian-bagian yang sudah dirapikan. */
function parseParts(raw) {
  return String(raw ?? "")
    .split("|")
    .map(x => x.trim())
    .filter(Boolean);
}

export default {
  name: "kartu",
  aliases: ["card", "kartu", "krt"],
  description: "Buat kartu gambar bertema dari teks (judul | isi), hasil PNG/JPEG siap dibagikan",
  category: "Tools",
  select: true,
  example: ".kartu  |  .kartu Judul | isi kartu  |  .kartu sky Judul | isi",
  async execute({ ctx, app }) {
    const P = ctx.prefix || ".";
    const quoted = ctx.quoted?.text?.trim() || "";
    const words = String(ctx.query || "").trim();
    const first = words.split(/\s+/)[0]?.toLowerCase() || "";
    const theme = THEMES[first] ? first : "";
    const rest = (theme ? words.slice(first.length).trim() : words).trim();

    // tanpa teks & tanpa kutipan → pilih tema
    if (!rest && !quoted) {
      if (typeof ctx.pickList === "function")
        return ctx.pickList("Kartu gambar", [], {
          body: "*Kartu gambar*\n\nPilih tema, lalu kirim judul dan isi kartu.",
          button: "Pilih tema",
          sections: [{ title: "Tema", rows: themeRows(P) }]
        });
      return ctx.reply(
        `*Kartu gambar*\n\n▸ ${P}kartu Judul | isi kartu\n▸ ${P}kartu sky Judul | isi kartu\n\nTema: ${Object.keys(THEMES).join(", ")}`,
        { noButtons: true }
      );
    }

    const parts = parseParts(rest);
    let title = parts[0] || "";
    let body = parts.slice(1).join("\n") || "";
    if (!body && quoted) {
      // isi dari pesan yang dikutip; judul dari argumen (bila ada)
      body = quoted;
    } else if (body && quoted && !title) {
      title = quoted;
    }
    if (!body) {
      return ctx.fail(
        `Isi kartu belum ada.\n\n_Contoh:_\n▸ ${P}kartu Judul | isi kartu\n▸ ${P}kartu ${theme || "sky"} Judul | isi\n▸ balas teks lalu ketik ${P}kartu Judul`
      );
    }
    if (!title) title = app.config?.name || "Kartu";

    const ok = await sendCardImage(
      ctx,
      {
        title,
        text: body,
        footer: app.config?.footer || "",
        theme: theme || "emerald"
      },
      {
        quoted: ctx.msg,
        caption: `*${title}*`,
        selectTitle: "Tema lain",
        buttonBody: "Mau tema berbeda? Pilih di bawah.",
        sections: [{ title: "Tema", rows: themeRows(P) }]
      }
    );
    if (!ok)
      return ctx.fail("Kartu gagal dibuat. Coba teks yang lebih pendek atau ulangi perintahnya.");
  }
};
