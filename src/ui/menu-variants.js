// Template menu bervariasi (gaya kotak "INFO BOT / INFO USER / CATATAN" + tombol menu & saluran).
// Pilih lewat `.setmenu` atau dashboard web › Tampilan › Gaya menu.
import * as custom from "@/core/custom.js";
import { app } from "@/core/state.js";

const SMALL = "ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ";
const sc = t => String(t).toLowerCase().replaceAll(/[a-z]/g, c => SMALL[c.charCodeAt(0) - 97]);

const VARIANTS = {
  kotak: {
    header: "image",
    block: (title, rows) =>
      [`╭┈┈⬡「 ${sc(title)} 」`, ...rows.map(r => `┃ ✧ ${r}`), "╰┈┈┈┈┈┈┈┈┈⬡"].join("\n")
  },
  pohon: {
    header: "location",
    block: (title, rows) =>
      [
        `┌─❖ *${sc(title)}*`,
        ...rows.map((r, i) => `${i === rows.length - 1 ? "└" : "├"}─ ◦ ${r}`)
      ].join("\n")
  },
  bintang: {
    header: "document",
    block: (title, rows) => [`✦━━『 *${sc(title)}* 』━━✦`, ...rows.map(r => `  ➤ ${r}`)].join("\n")
  },
  teks: {
    header: "none",
    block: (title, rows) => [`*${title.toUpperCase()}*`, ...rows.map(r => `• ${r}`)].join("\n")
  }
};


const DESCRIPTIONS = {
  main: "Info & status bot",
  group: "Kelola grup",
  downloader: "Unduh media",
  ai: "Kecerdasan buatan",
  sticker: "Buat stiker",
  tools: "Alat bantu",
  game: "Permainan",
  owner: "Khusus owner",
  search: "Pencarian",
  maker: "Buat gambar",
  rpg: "Petualangan",
  fun: "Hiburan"
};

// gaya tersimpan di pengaturan menu (satu sumber untuk .setmenu dan dashboard web); null = kustom
function pickVariant(cfg = custom.getMenu(), { preview = false } = {}) {
  const v = cfg.variant || "acak";
  if (v === "custom") return null;
  if (v !== "acak") return v;
  const pool = ["kotak", "pohon", "bintang"];
  return preview ? pool[0] : pool[Math.floor(Math.random() * pool.length)];
}

function uptime(sec) {
  const s = Math.floor(sec);
  return `${Math.floor(s / 86400)}h ${Math.floor((s % 86400) / 3600)}j ${Math.floor((s % 3600) / 60)}m ${s % 60}d`;
}

function variantText(name, { vars, user, bot, total, prefix }) {
  const { block } = VARIANTS[name];
  const row = (k, v) => `${sc(k)} : ${v}`;
  const now = new Date().toLocaleString("id-ID", {
    dateStyle: "full",
    timeStyle: "short",
    timeZone: app.config?.timezone || "Asia/Jakarta"
  });
  return [
    `⌥ Halo @${user.num}, ${vars.greeting.toLowerCase()} di *${bot.name}*, asisten pintar WhatsApp kamu. Siap membantu kapan saja dengan fitur yang cepat, simpel & lengkap.`,
    block("info bot", [
      row("nama", bot.name),
      row("versi", `v${bot.version}`),
      row("fitur", total),
      row("mode", sc(app.config?.self ? "self" : "public")),
      row("prefix", `[ ${prefix} ]`),
      row("runtime", uptime(process.uptime()))
    ]),
    block("info user", [
      row("nama", user.name),
      row("akses", sc(user.status)),
      row("waktu", `${now} ${sc("wib")}`)
    ]),
    block("catatan", [
      `Ⓟ = ${sc("khusus premium")}`,
      `Ⓛ = ${sc("pakai limit")}`,
      `Ⓞ = ${sc("khusus owner")}`
    ])
  ].join("\n\n");
}

/** Daftar perintah (allmenu / per kategori) dengan bingkai yang sama. */
function variantList(name, { cats, cat, prefix }) {
  const { block } = VARIANTS[name];
  const entries = cat
    ? [[cat, cats[cat] ?? []]]
    : Object.entries(cats).filter(([, c]) => c?.length).sort(([a], [b]) => a.localeCompare(b));
  return entries
    .map(([title, cmds]) =>
      block(
        title,
        [...cmds].sort((a, b) => String(a.name ?? a).localeCompare(String(b.name ?? b))).map(c => {
          const badge = [c.limit && "Ⓛ", c.owner && "Ⓞ", c.premium && "Ⓟ"].filter(Boolean).join("");
          return `${prefix}${c.name ?? c}${badge ? ` ${badge}` : ""}`;
        })
      )
    )
    .join("\n\n");
}

function variantButtons({ cats, shown, total, prefix }) {
  const row = (title, description, id) => ({ title, description, id });
  const sections = [
    {
      title: "Menu Utama",
      highlight_label: "Rekomendasi",
      rows: [row(sc("semua fitur"), `⌥ ${total} fitur`, `${prefix}allmenu`)]
    },
    {
      title: "Khusus",
      rows: [
        row(sc("menu owner"), "⌥ khusus owner", `${prefix}allmenu Owner`),
        // disembunyikan bila belum ada satu pun perintah premium
        ...(Object.values(cats).flat().some(c => c?.premium)
          ? [row(sc("menu premium"), "⌥ khusus premium", `${prefix}allmenu Premium`)]
          : [])
      ]
    },
    {
      title: sc("kategori menu"),
      rows: shown.map(c =>
        row(
          sc(`${c} menu`),
          `⌥ ${cats[c]?.length ?? 0} fitur • ${DESCRIPTIONS[c.toLowerCase()] || `Fitur ${c}`}`,
          `${prefix}allmenu ${c}`
        )
      )
    }
  ];
  const out = [
    { name: "", params: {} }, // membuat dua tombol tampil berjajar
    { name: "single_select", params: { title: "Pilih Menu", sections, icon: "DEFAULT" } }
  ];
  const link = app.config?.link;
  if (link) out.push({ name: "cta_url", params: { display_text: "⌕ saluran", url: link, merchant_url: link } });
  return out;
}

export { VARIANTS, pickVariant, variantText, variantList, variantButtons };
