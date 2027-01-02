// Template menu bervariasi (gaya kotak "INFO BOT / INFO USER / CATATAN" + tombol menu & saluran).
// Pilih lewat `.setmenu` atau dashboard web › Tampilan › Gaya menu.
import * as custom from "@/core/custom.js";
import { app } from "@/core/state.js";
import { iconOf } from "@/ui/pro.js";
import { box, getUnicode, BULLETS } from "@/ui/unicode.js";

const SMALL = "ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ";
const sc = t => String(t).toLowerCase().replaceAll(/[a-z]/g, c => SMALL[c.charCodeAt(0) - 97]);

// huruf hias hanya untuk judul; nama perintah tetap huruf biasa agar bisa disalin & diketik
const fancy = (upper, lower, digit) => t =>
  Array.from(String(t), c => {
    const n = c.charCodeAt(0);
    if (n >= 65 && n <= 90) return String.fromCodePoint(upper + n - 65);
    if (n >= 97 && n <= 122) return String.fromCodePoint(lower + n - 97);
    if (digit && n >= 48 && n <= 57) return String.fromCodePoint(digit + n - 48);
    return c;
  }).join("");
const bold = fancy(0x1d5d4, 0x1d5ee, 0x1d7ec); // 𝗕𝗼𝗹𝗱
const mono = fancy(0x1d670, 0x1d68a, 0x1d7f6); // 𝙼𝚘𝚗𝚘
const wide = t => sc(t).split("").join(" ");

const spacedUp = t => String(t).toUpperCase().split("").join(" ");

const italic = fancy(0x1d608, 0x1d622); // 𝘈𝘪
const frameBox = (title, lines) => [`╭─〔 ⟡ ${title} 〕`, ...lines, "╰────────────────────────"].join("\n");
const frameLegend = () => frameBox(sc("information"), [["premium", "Ⓟ"], ["limit", "Ⓛ"], ["owner", "Ⓞ"], ["admin", "Ⓐ"]].map(([k, v]) => `│  » ${sc(k).padEnd(8)} ${v}`));

const VARIANTS = {
  // bingkai / butir / judul mengikuti pilihan .gaya uni
  unicode: {
    short: true,
    kv: (k, v) => `${BULLETS[getUnicode().bullet]} ${k[0].toUpperCase()}${k.slice(1)} : ${v}`,
    block: (title, rows) =>
      box(title.toUpperCase(), rows.map(r => (r.startsWith(BULLETS[getUnicode().bullet]) || r.startsWith("Ⓛ") ? r : `${BULLETS[getUnicode().bullet]} ${r}`)))
  },
  // seragam dengan gaya pesan "pro"
  pro: {
    short: true,
    kv: (k, v) => `  ▸ *${k[0].toUpperCase()}${k.slice(1)}* : ${v}`,
    block: (title, rows) =>
      [
        `${iconOf(title, title)} *${title.toUpperCase()}*`.trim(),
        "",
        ...rows.map(r => (r.startsWith("  ▸") || r.startsWith("Ⓛ") ? r : `  ◦ ${r.replace(/^(\S+)/, "`$1`")}`))
      ].join("\n")
  },
  // video/gambar + seluruh daftar di footer, tombol daftar tanpa judul (lihat sendFrameMenu di ui/menu.js)
  bingkai: {
    frame: true,
    bolt: true,
    block: (title, rows) =>
      frameBox(italic(title.replace(/^\w/, c => c.toUpperCase())), [
        "│",
        `│  ◇ ${sc("available commands")}`,
        "│",
        ...rows.map((r, i) => {
          const [cmd, ...rest] = r.split(" ");
          return `│  ${i === rows.length - 1 ? "╰" : "├"}─ ◇ ${cmd[0]}${italic(cmd.slice(1))}${rest.length ? "  " + rest.join(" ") : ""}`;
        }),
        "│"
      ]),
    join: blocks => `${blocks.join("\n\n")}\n\n${frameLegend()}`
  },
  // gaya neoxr-bot: sapaan, info sistem ringkas, judul 乂 dengan kotak ┌ │ └
  neoxr: {
    neoxr: true,
    block: (title, rows) =>
      [`乂  *${spacedUp(title)}*`, "", ...rows.map((r, i) => `${i === rows.length - 1 ? "└" : i ? "│" : "┌"}  ◦  ${r}`)].join("\n")
  },
  // tanpa bingkai samping & baris pendek: tidak berantakan saat teks turun baris di HP
  rapi: {
    short: true,
    kv: (k, v) => `▸ ${k[0].toUpperCase()}${k.slice(1)} : ${v}`,
    block: (title, rows) => [`*${title.toUpperCase()}*`, ...rows].join("\n")
  },
  ringkas: {
    short: true,
    kv: (k, v) => `${k[0].toUpperCase()}${k.slice(1)}: *${v}*`,
    block: (title, rows) => [`── ${title.toUpperCase()} ──`, ...rows].join("\n")
  },
  welcome: {
    bolt: true,
    kv: (k, v) => `${k[0].toUpperCase()}${k.slice(1)}  › ${v}`,
    block: (title, rows, i) =>
      [`${i ? "├" : "╭"}─〔 ✧ *${title.toUpperCase()}* 〕`, "┊", ...rows.map(r => `┊  ◆ ${r}`), "┊"].join("\n"),
    join: blocks => blocks.join("\n") + "\n╰──────────────"
  },
  sirkuit: {
    block: (title, rows) =>
      [
        `乂  *${spacedUp(title)}*`,
        "",
        ...rows.map((r, i) => `${rows.length === 1 || i === rows.length - 1 ? "╰┈" : i ? "┊ " : "╭┈"}  › ${r}`)
      ].join("\n")
  },
  daftar: {
    desc: true,
    block: (title, rows) => [`━━ *${title.toUpperCase()}* ━━`, ...rows].join("\n")
  },
  cabang: {
    bolt: true,
    block: (title, rows) =>
      [`┊ 〔 ✦ *${title.toUpperCase()}* 〕`, "┊", ...rows.map(r => `┊  ├─ ◇ ${r}`), "┊"].join("\n")
  },
  nexray: {
    caps: true,
    block: (title, rows) => [`*${sc(title)}*`, ...rows].join("\n")
  },
  elegan: {
    block: (title, rows) =>
      [`╔═══ ≪ ${bold(title.toUpperCase())} ≫`, ...rows.map(r => `║ ◈ ${r}`), "╚═════════════"].join("\n")
  },
  neon: {
    block: (title, rows) =>
      [`▛▀▀ ⚡ ${mono(title.toUpperCase())}`, ...rows.map(r => `▌ ▸ ${r}`), "▙▄▄▄▄▄▄▄▄▄▄"].join("\n")
  },
  sakura: {
    block: (title, rows) =>
      [`❀ ───── *${sc(title)}* ───── ❀`, ...rows.map(r => `  ✿ ${r}`), "❀ ─────────────── ❀"].join("\n")
  },
  bulat: {
    block: (title, rows) =>
      [`╭─❍ *${bold(title.toUpperCase())}*`, ...rows.map(r => `│ ○ ${r}`), "╰────────────❍"].join("\n")
  },
  minimal: {
    block: (title, rows) => [`▍ ${wide(title)}`, "", ...rows.map(r => `   ${r}`)].join("\n")
  },
  kutip: {
    block: (title, rows) => [`*${bold(title.toUpperCase())}*`, ...rows.map(r => `> ${r}`)].join("\n")
  },
  terminal: {
    mono: true,
    block: (title, rows) => ["```", `$ ${title.toLowerCase()}`, ...rows.map(r => `  ${r}`), "```"].join("\n")
  },
  kotak: {
    block: (title, rows) =>
      [`╭┈┈⬡「 ${sc(title)} 」`, ...rows.map(r => `┃ ✧ ${r}`), "╰┈┈┈┈┈┈┈┈┈⬡"].join("\n")
  },
  pohon: {
    block: (title, rows) =>
      [
        `┌─❖ *${sc(title)}*`,
        ...rows.map((r, i) => `${i === rows.length - 1 ? "└" : "├"}─ ◦ ${r}`)
      ].join("\n")
  },
  bintang: {
    block: (title, rows) => [`✦━━『 *${sc(title)}* 』━━✦`, ...rows.map(r => `  ➤ ${r}`)].join("\n")
  },
  // gaya + bingkai balasan bernama sama ada di ui/frame.js, jadi satu pilihan mengubah menu DAN semua balasan
  kapsul: {
    block: (title, rows) => [`◖ *${title.toUpperCase()}* ◗`, ...rows.map(r => `  ⬤ ${r}`)].join("\n")
  },
  istana: {
    block: (title, rows) => [`┏━━━ ♔ *${title.toUpperCase()}*`, ...rows.map(r => `┃ ♢ ${r}`), "┗━━━━━━━━━━━"].join("\n")
  },
  gelombang: {
    block: (title, rows) => [`﹏﹏ *${sc(title)}* ﹏﹏`, ...rows.map(r => `〰 ${r}`), "﹏﹏﹏﹏﹏﹏﹏﹏"].join("\n")
  },
  panah: {
    block: (title, rows) => [`➠ *${title.toUpperCase()}*`, ...rows.map(r => `  ↳ ${r}`)].join("\n")
  },
  monokrom: {
    block: (title, rows) => [`▮ *${mono(title.toUpperCase())}*`, ...rows.map(r => `▯ ${r}`)].join("\n")
  },
  klasik: {
    block: (title, rows) => [`┌─「 *${title.toUpperCase()}* 」`, ...rows.map(r => `│ • ${r}`), "└────"].join("\n")
  },
  ninja: {
    block: (title, rows) => [`⫷ *${sc(title)}* ⫸`, ...rows.map(r => `⌁ ${r}`)].join("\n")
  },
  awan: {
    block: (title, rows) => [`☁︎ *${title.toUpperCase()}*`, ...rows.map(r => `  ◌ ${r}`), "☁︎ ☁︎ ☁︎"].join("\n")
  },
  petir: {
    block: (title, rows) => [`⚡━━ *${bold(title.toUpperCase())}* ━━⚡`, ...rows.map(r => `ϟ ${r}`)].join("\n")
  },
  permata: {
    block: (title, rows) => [`◆━━━ *${sc(title)}* ━━━◆`, ...rows.map(r => `◇ ${r}`), "◆━━━━━━━━━━◆"].join("\n")
  },
  // paragraf sapaan huruf kecil-kapital; daftar kategori ada di tombol
  sapaan: {
    para: true,
    block: (title, rows) => [`*${sc(title)}*`, ...rows.map(r => `  ◦ ${r}`)].join("\n")
  },
  teks: {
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
  const pool = Object.keys(VARIANTS).filter(k => k !== "teks");
  return preview ? pool[0] : pool[Math.floor(Math.random() * pool.length)];
}

function uptime(sec) {
  const s = Math.floor(sec);
  return `${Math.floor(s / 86400)}h ${Math.floor((s % 86400) / 3600)}j ${Math.floor((s % 3600) / 60)}m ${s % 60}d`;
}

function variantText(name, { vars, user, bot, total, prefix }) {
  const { block, mono: isMono, kv, caps, short, para, neoxr, join = b => b.join("\n\n") } = VARIANTS[name];
  if (para) {
    const say = t => t.split(/(@\d+)/).map((x, i) => (i % 2 ? x : sc(x))).join("");
    const site = app.config?.link;
    return say(`Halo @${user.num} 🫟,\nSaya ${bot.name}, asisten WhatsApp yang siap membantu kamu. Untuk melihat semua menu, kirim ${prefix}allmenu. Saat ini versi ${bot.version} dengan ${total} fitur. Jangan lupa hubungi owner untuk sewa atau donasi.`) + (site ? `\n\n*${sc("website")}* : ${site}` : "");
  }
  if (VARIANTS[name].frame) {
    const box = (title, rows) => frameBox(sc(title), ["│", ...rows.map(([k, v]) => `│  ◇ ${sc(k)} : ${v}`), "│"]);
    return [
      box("information bot", [["nama", bot.name], ["versi", bot.version], ["fitur", total], ["prefix", prefix], ["runtime", uptime(process.uptime())]]),
      box("information user", [["nama", user.name], ["akses", user.status], ["limit", user.limit], ["level", user.level]]),
      frameLegend()
    ].join("\n\n");
  }
  if (neoxr) {
    const up = uptime(process.uptime()).replace(/^0h /, "").replace(/^0j /, "");
    const info = [["Database", "Turso"], ["Library", "zapo-js"], ["Versi", bot.version], ["Fitur", total], ["Prefix", prefix], ["Runtime", up]];
    const me = [["Status", user.status], ["Limit", user.limit], ["Level", user.level]];
    const list = rows => rows.map(([k, v]) => `◦  *${k}* : ${v}`).join("\n");
    return `Hi @${user.num} 🪸\nSaya sistem otomatis (WhatsApp Bot) yang bisa membantu kamu mencari, mengunduh, dan mengolah data langsung lewat WhatsApp.\n\n${list(info)}\n\n${list(me)}\n\nKalau menemukan error atau mau upgrade premium, hubungi owner.`;
  }
  // gaya terminal memakai blok monospace sehingga titik dua bisa sejajar
  const row = (k, v) => (kv ? kv(k, v) : isMono ? `${k.padEnd(8)}: ${v}` : `${sc(k)} : ${v}`);
  const now = new Date().toLocaleString("id-ID", {
    dateStyle: "full",
    timeStyle: "short",
    timeZone: app.config?.timezone || "Asia/Jakarta"
  });
  const hello = `⌥ Halo @${user.num}, ${vars.greeting.toLowerCase()} di *${bot.name}*, asisten pintar WhatsApp kamu. Siap membantu kapan saja dengan fitur yang cepat, simpel & lengkap.`;
  if (short) {
    const up = uptime(process.uptime()).replace(/^0h /, "").replace(/^0j /, "");
    const info = [row("nama", bot.name), row("versi", `v${bot.version}`), row("fitur", total), row("prefix", prefix), row("aktif", up)];
    const me = [row("nama", user.name), row("akses", user.status), row("limit", user.limit), row("level", user.level)];
    return [`Halo @${user.num} 👋\n${vars.greeting.replace(/^\w/, c => c.toUpperCase())}!`, block("Bot", info), block("Kamu", me), `Ⓛ limit · Ⓟ premium · Ⓞ owner`].join("\n\n");
  }
  const blocks = [
    [
      "info bot",
      [
        row("nama", bot.name),
        row("versi", `v${bot.version}`),
        row("fitur", total),
        row("mode", isMono ? (app.config?.self ? "self" : "public") : sc(app.config?.self ? "self" : "public")),
        row("prefix", `[ ${prefix} ]`),
        row("runtime", uptime(process.uptime()))
      ]
    ],
    [
      "info user",
      [row("nama", user.name), row("akses", isMono ? user.status : sc(user.status)), row("waktu", `${now} WIB`)]
    ],
    ["catatan", ["Ⓟ = khusus premium", "Ⓛ = pakai limit", "Ⓞ = khusus owner"].map(x => (isMono ? x : sc(x)))]
  ].map(([title, rows], i) => block(title, rows, i));
  // nexray: sapaan ikut huruf kecil-kapital (mention @nomor tetap utuh)
  const intro = caps ? hello.split(/(@\d+)/).map((x, i) => (i % 2 ? x : sc(x))).join("") : hello;
  return `${intro}\n\n${join(blocks)}`;
}

/** Daftar perintah (allmenu / per kategori) dengan bingkai yang sama. */
function variantList(name, { cats, cat, prefix }) {
  const { block, desc, join = b => b.join("\n\n") } = VARIANTS[name];
  const entries = cat
    ? [[cat, cats[cat] ?? []]]
    : Object.entries(cats).filter(([, c]) => c?.length);
  return join(
    entries.map(([title, cmds], i) =>
      block(
        title,
        [...cmds]
          .sort((a, b) => String(a.name ?? a).localeCompare(String(b.name ?? b)))
          .map(c => {
            const badge = [c.limit && "Ⓛ", c.owner && "Ⓞ", c.premium && "Ⓟ"].filter(Boolean).join("");
            const about = desc && c.description ? ` - ${String(c.description).split("\n")[0].slice(0, 48)}` : "";
            return `${prefix}${c.name ?? c}${badge ? ` ${badge}` : ""}${about}`;
          }),
        i
      )
    )
  );
}

function variantButtons({ cats, shown, total, prefix, variant }) {
  const bolt = Boolean(VARIANTS[variant]?.bolt);
  const cap = t => String(t)[0].toUpperCase() + String(t).slice(1);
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
      ...(bolt ? { highlight_label: "MENU CATEGORIES" } : {}),
      rows: shown.map(c =>
        row(
          bolt ? `⌁ ${cap(c)}` : sc(`${c} menu`),
          bolt ? `» ${sc("buka menu")} ${c.toLowerCase()}` : `⌥ ${cats[c]?.length ?? 0} fitur • ${DESCRIPTIONS[c.toLowerCase()] || `Fitur ${c}`}`,
          `${prefix}allmenu ${c}`
        )
      )
    }
  ];
  const out = [
    { name: "", params: {} }, // membuat dua tombol tampil berjajar
    { name: "single_select", params: { title: "Pilih Menu", sections, icon: "DEFAULT" } }
  ];
  out.push({ name: "quick_reply", params: { display_text: "↩ all menu", id: `${prefix}allmenu` } });
  const link = app.config?.link;
  if (link) out.push({ name: "cta_url", params: { display_text: "⌕ saluran", url: link, merchant_url: link } });
  const owner = String([app.config?.owner].flat()[0] ?? "").replace(/\D/g, "");
  if (owner) {
    const url = `https://wa.me/${owner}`;
    out.push({ name: "cta_url", params: { display_text: "☏ chat owner", url, merchant_url: url } });
  }
  return out;
}

/** Isi tombol menu utama. Daftar kategori selalu ada; sisanya mengikuti pilihan. */
const BUTTON_SETS = {
  lengkap: ["all", "channel", "owner"],
  saja: [],
  cepat: ["all", "ownerCmd", "ping"],
  tautan: ["channel", "owner"],
  salin: ["copy", "channel"],
  telepon: ["call", "channel"],
  halaman: ["multi", "callPermission", "site", "chat", "pages"]
};

function setButtons(set, { select, prefix, copyCode }) {
  const link = app.config?.link || "";
  const owner = String([app.config?.owner].flat()[0] ?? "").replace(/\D/g, "");
  const reply = (display_text, id) => ({ name: "quick_reply", params: { display_text, id } });
  const open = (display_text, url) => ({ name: "cta_url", params: { display_text, url, merchant_url: url } });
  const make = {
    all: () => reply("↩ all menu", `${prefix}allmenu`),
    ownerCmd: () => reply("☏ owner", `${prefix}owner`),
    ping: () => reply("⚡ ping", `${prefix}ping`),
    channel: () => link && open("⌕ saluran", link),
    owner: () => owner && open("☏ chat owner", `https://wa.me/${owner}`),
    copy: () => (copyCode || link) && { name: "cta_copy", params: { display_text: "⧉ salin kode", copy_code: copyCode || link } },
    multi: () => ({ name: "single_select", params: { has_multiple_buttons: true } }),
    callPermission: () => ({ name: "call_permission_request", params: { has_multiple_buttons: true } }),
    site: () => link && { name: "cta_url", params: { display_text: "website", url: link, merchant_url: link, has_multiple_buttons: true } },
    chat: () => owner && { name: "cta_url", params: { display_text: "chat owner", url: `https://wa.me/${owner}`, merchant_url: `https://wa.me/${owner}`, has_multiple_buttons: true } },
    // tiap kategori jadi bagian sendiri, seperti daftar "next page"
    pages: () => ({ name: "single_select", params: { title: "next page", sections: (select?.params?.sections ?? []).flatMap(x => x.rows).map(r => ({ rows: [r] })), has_multiple_buttons: true } }),
    call: () => owner && { name: "cta_call", params: { display_text: "✆ telepon owner", phone_number: owner, id: owner } }
  };
  const rest = (BUTTON_SETS[set] ?? BUTTON_SETS.lengkap).map(k => make[k]()).filter(Boolean);
  return set === "halaman" ? rest : [{ name: "", params: {} }, select, ...rest];
}

export { VARIANTS, pickVariant, variantText, variantList, variantButtons, BUTTON_SETS, setButtons };
