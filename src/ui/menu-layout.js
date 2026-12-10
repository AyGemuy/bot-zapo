const ICONS = ["DEFAULT", "REVIEW", "PROMOTION", "DOCUMENT", "PRODUCT", "LIST"];

const MENU_QUOTE_KINDS = {
  default: "Bawaan bot (kontak)",
  product: "Produk (kartu produk palsu)",
  none: "Tanpa kutipan"
};

const BUTTON_TYPES = {
  quick_reply: "Balas cepat (kirim perintah)",
  cta_url: "Buka URL",
  cta_copy: "Salin kode"
};

/** Preset siap pakai (menu + layout) — dari dashboard › Menu › Preset, atau salin ke app.config.menu. */
const MENU_PRESETS = {
  // Gaya cepat: kombinasi header × mode tombol (modul zapo-js: button / location / video gif / image).
  button: {
    label: "Tombol — tanpa header, tombol cepat",
    menu: { mode: "button", header: "none" }
  },
  "location.button": {
    label: "Lokasi + tombol — header lokasi dengan thumbnail",
    menu: { mode: "button", header: "location" }
  },
  "gif.button": {
    label: "GIF + tombol — header video GIF",
    menu: { mode: "button", header: "video", gif: true }
  },
  "image.button": {
    label: "Gambar + tombol — header gambar",
    menu: { mode: "button", header: "image" }
  },
  "image.list": {
    label: "Gambar + daftar — single select",
    menu: { mode: "list", header: "image" }
  },
  contoh1: {
    label: "Contoh 1 — Video GIF + daftar kategori + teks di footer",
    menu: {
      mode: "list",
      header: "video",
      gif: true,
      layout: {
        enabled: true,
        textIn: "footer",
        emptyButton: true,
        quote: {
          kind: "product",
          title: "{bot}",
          body: "Menu Bot",
          url: "https://wa.me/628000000000"
        },
        forward: { score: 99, forwarded: true, expiration: 7776000 },
        offer: {
          enabled: true,
          text: "{bot} Support",
          url: "https://wa.me/628000000000",
          code: "avosky this bot",
          days: 7
        },
        list: {
          button: "",
          section: "{bot}-F",
          highlight: "MENU CATEGORIES",
          icon: "DEFAULT",
          rowTitle: "⌁  {Name}",
          rowDesc: "» Buka menu {name}",
          rowHeader: ""
        },
        selects: [
          {
            title: "",
            section: "{bot}-F",
            highlight: "MENU UTAMA",
            icon: "REVIEW",
            rows: [
              { title: "⌁  All Menu", description: "» Buka semua command", id: "{prefix}menu all" },
              { title: "⌁  Information", description: "» Informasi bot", id: "{prefix}menu" }
            ]
          }
        ],
        buttons: [
          {
            type: "cta_url",
            text: "",
            url: "https://wa.me/628000000000"
          }
        ]
      }
    }
  },
  contoh2: {
    label: "Contoh 2 — Gambar + chip musik + dashboard di footer + tombol URL",
    menu: {
      mode: "list",
      header: "image",
      layout: {
        enabled: true,
        textIn: "footer",
        emptyButton: false,
        music: { title: "{bot}", author: "{bot} Official", url: "" },
        quote: { kind: "default" },
        offer: {
          enabled: true,
          text: "{bot} >_<",
          url: "https://wa.me/628000000000",
          code: "Haii {name}, apa kabar :3",
          days: 0
        },
        sheet: {
          enabled: true,
          inThread: 0,
          dividers: [1, 2, 3],
          listTitle: "Menu",
          buttonTitle: "Menu"
        },
        tap: {
          enabled: true,
          title: "{bot} >_<",
          description: "Haii {name}, apa kabar :3",
          url: "https://wa.me/628000000000",
          index: 0
        },
        list: {
          button: "ᴘɪʟɪʜ ᴍᴇɴᴜ",
          section: "✦ {categories} ᴋᴀᴛᴇɢᴏʀɪ ✦",
          highlight: "",
          icon: "DEFAULT",
          rowTitle: "{name}",
          rowDesc: "{count} ꜰɪᴛᴜʀ",
          rowHeader: "◈",
          icons: {
            ai: "🤖",
            anime: "🎴",
            downloader: "🛰️",
            fun: "🎯",
            game: "🕹️",
            group: "🛡️",
            image: "🖼️",
            info: "📡",
            main: "🧿",
            maker: "🪄",
            owner: "♛",
            quotes: "💭",
            rpg: "⚔️",
            search: "🔍",
            stalk: "🕵️",
            sticker: "🎨",
            tools: "🔩",
            xp: "💫"
          }
        },
        selects: [],
        buttons: [
          { type: "quick_reply", text: "ᴀʟʟ ᴍᴇɴᴜ", id: "{prefix}menu all" },
          { type: "cta_url", text: "ꜱᴀʟᴜʀᴀɴ", url: "https://whatsapp.com/channel/0000000000" },
          { type: "cta_url", text: "ᴄʜᴀᴛ ᴏᴡɴᴇʀ", url: "https://wa.me/628000000000" }
        ]
      }
    }
  }
};

// Layout menu lanjutan: meniru pesan menu interaktif "kaya" (header video/GIF, chip musik, teks di footer,
// beberapa daftar pilihan + tombol URL / balas-cepat / salin, offer, bottom-sheet, tap-target, kutipan produk, dll.)
// tanpa menulis relayMessage manual. Semuanya DATA (JSON) → bisa diisi di app.config.menu.layout, di dashboard
// (Tampilan › Menu › Layout lanjutan) atau dipilih dari preset. `layout.enabled = false/kosong` = perilaku lama.
//
// Placeholder (teks, judul, baris): {bot} {user} {name} {prefix} {greeting} {runtime} {categories} {commands} {limit} {level}
// {status} {version} {footer} {date} {time}; khusus baris kategori: {icon} {name} {Name} {NAME} {count}.
function s(v, max = 200) {
  return typeof v === "string" ? v.slice(0, max) : "";
}

function n(v, lo, hi, d) {
  const x = Number(v);
  return Number.isFinite(x) ? Math.max(lo, Math.min(hi, Math.round(x))) : d;
}

function oneOf(v, list, d) {
  return list.includes(v) ? v : d;
}

function cleanRows(rows) {
  return (Array.isArray(rows) ? rows : []).slice(0, 50).map(r => ({
    header: s(r?.header, 20),
    title: s(r?.title, 60),
    description: s(r?.description, 100),
    id: s(r?.id, 100)
  }));
}

function cleanLayout(l = {}) {
  l = l && typeof l === "object" ? l : {};
  const L = l.list ?? {};
  const out = {
    enabled: l.enabled === true,
    textIn: oneOf(l.textIn, ["body", "footer"], "body"), // footer = isi menu di footer, body kosong (seperti contoh)
    music: {
      title: s(l.music?.title, 80),
      author: s(l.music?.author, 80),
      url: s(l.music?.url, 300)
    },
    quote: {
      kind: oneOf(l.quote?.kind, Object.keys(MENU_QUOTE_KINDS), "default"),
      title: s(l.quote?.title, 80),
      body: s(l.quote?.body, 120),
      url: s(l.quote?.url, 300)
    },
    forward: {
      score: n(l.forward?.score, 0, 999, 0),
      forwarded: l.forward?.forwarded === true,
      expiration: n(l.forward?.expiration, 0, 31536000, 0) // detik; 0 = tidak diset
    },
    offer: {
      enabled: l.offer?.enabled === true,
      text: s(l.offer?.text, 60),
      url: s(l.offer?.url, 300),
      code: s(l.offer?.code, 60),
      days: n(l.offer?.days, 0, 365, 7) // 0 = tanpa kedaluwarsa
    },
    sheet: {
      enabled: l.sheet?.enabled === true,
      inThread: n(l.sheet?.inThread, 0, 10, 1),
      dividers: (Array.isArray(l.sheet?.dividers) ? l.sheet.dividers : [])
        .map(Number)
        .filter(Number.isInteger)
        .slice(0, 10),
      listTitle: s(l.sheet?.listTitle, 40),
      buttonTitle: s(l.sheet?.buttonTitle, 40)
    },
    tap: {
      enabled: l.tap?.enabled === true,
      title: s(l.tap?.title, 60),
      description: s(l.tap?.description, 120),
      url: s(l.tap?.url, 300),
      index: n(l.tap?.index, 0, 9, 0)
    },
    list: {
      button: s(L.button, 40), // judul tombol daftar ("" = ikon bawaan WhatsApp)
      section: s(L.section, 60),
      highlight: s(L.highlight, 40),
      icon: oneOf(L.icon, ICONS, "DEFAULT"),
      rowTitle: s(L.rowTitle, 60) || "{icon} {NAME}",
      rowDesc: s(L.rowDesc, 100) || "Koleksi {count} menu perintah",
      rowHeader: s(L.rowHeader, 20),
      icons: Object.fromEntries(
        Object.entries(L.icons && typeof L.icons === "object" ? L.icons : {})
          .slice(0, 80)
          .map(([k, v]) => [s(k, 30).toLowerCase(), s(v, 20)])
          .filter(([k, v]) => k && v)
      )
    },
    emptyButton: l.emptyButton !== false,
    selects: (Array.isArray(l.selects) ? l.selects : []).slice(0, 4).map(x => ({
      title: s(x?.title, 40),
      section: s(x?.section, 60),
      highlight: s(x?.highlight, 40),
      icon: oneOf(x?.icon, ICONS, "DEFAULT"),
      rows: cleanRows(x?.rows)
    })),
    buttons: (Array.isArray(l.buttons) ? l.buttons : []).slice(0, 10).map(b => ({
      type: oneOf(b?.type, Object.keys(BUTTON_TYPES), "quick_reply"),
      text: s(b?.text, 40),
      id: s(b?.id, 100),
      url: s(b?.url, 300),
      code: s(b?.code, 100)
    })),
    raw: l.raw !== false // true = tombol dikirim apa adanya (tanpa dilipat/digabung oleh perapi tombol)
  };
  return out;
}

export { MENU_QUOTE_KINDS, BUTTON_TYPES, cleanLayout, MENU_PRESETS };
