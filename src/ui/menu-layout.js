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
    group: "Dasar",
    desc: "Tombol balas-cepat tanpa header — paling ringan.",
    label: "Tombol — tanpa header, tombol cepat",
    menu: { mode: "button", header: "none" }
  },
  "location.button": {
    group: "Lokasi",
    desc: "Header lokasi dengan thumbnail 150×150 + tombol balas-cepat.",
    label: "Lokasi + tombol — header lokasi dengan thumbnail",
    menu: { mode: "button", header: "location" }
  },
  "gif.button": {
    group: "Media",
    desc: "Header video/GIF + tombol balas-cepat.",
    label: "GIF + tombol — header video GIF",
    menu: { mode: "button", header: "video", gif: true }
  },
  "image.button": {
    group: "Media",
    desc: "Header gambar + tombol balas-cepat.",
    label: "Gambar + tombol — header gambar",
    menu: { mode: "button", header: "image" }
  },
  "image.list": {
    group: "Media",
    desc: "Header gambar + daftar single-select.",
    label: "Gambar + daftar — single select",
    menu: { mode: "list", header: "image" }
  },

  "gif.icon": {
    group: "Media",
    desc: "Video/GIF di header, seluruh isi menu di footer, dua daftar ikon tanpa teks, tombol CTA ikon + label offer.",
    label: "GIF + ikon — isi di footer, daftar ikon",
    menu: {
      mode: "list",
      header: "video",
      gif: true,
      textIn: "footer",
      layout: {
        enabled: true,
        textIn: "footer",
        emptyButton: true,
        raw: true,
        forward: { score: 99, forwarded: true },
        offer: { enabled: true, text: "", url: "", code: "", days: 7 },
        list: {
          button: "",
          section: "{bot} • MENU CATEGORIES",
          highlight: "MENU CATEGORIES",
          icon: "DEFAULT",
          rowTitle: "⌁  {Name}",
          rowDesc: "» ʙᴜᴋᴀ ᴍᴇɴᴜ {name}",
          rowHeader: "",
          perSection: 0,
          font: "sansitalic"
        },
        selects: [
          {
            title: "",
            section: "MENU UTAMA",
            highlight: "",
            icon: "REVIEW",
            rows: [
              { title: "⌁  All Menu", description: "» ʙᴜᴋᴀ ꜱᴇᴍᴜᴀ ᴄᴏᴍᴍᴀɴᴅ", id: "{prefix}allmenu" },
              { title: "⌁  Information", description: "» ɪɴꜰᴏʀᴍᴀꜱɪ ʙᴏᴛ", id: "{prefix}menu" }
            ]
          }
        ],
        buttons: [{ type: "cta_url", text: "", url: "", icon: "PROMOTION" }]
      }
    }
  },

  // ===== Template modern (gelombang 2): lokasi, dokumen, A2UI, select/daftar bertingkat, tombol klik =====
  "loc.list": {
    group: "Lokasi",
    desc: "Header lokasi (thumbnail 150×150) + daftar kategori single-select.",
    label: "Lokasi + daftar kategori",
    menu: { mode: "list", header: "location" }
  },
  "loc.doc": {
    group: "Lokasi",
    desc: "Header lokasi + dokumen menu dikirim dulu sebagai media pendamping, lalu tombol.",
    label: "Lokasi + dokumen + tombol",
    menu: {
      mode: "button",
      header: "location"
    }
  },
  "loc.image": {
    group: "Lokasi",
    desc: "Header lokasi + gambar banner pendamping + daftar kategori.",
    label: "Lokasi + gambar + daftar",
    menu: {
      mode: "list",
      header: "location"
    }
  },
  "doc.button": {
    group: "Dokumen",
    desc: "Header dokumen (PDF palsu dengan thumbnail) + tombol balas-cepat.",
    label: "Dokumen + tombol",
    menu: { mode: "button", header: "document" }
  },
  "doc.list": {
    group: "Dokumen",
    desc: "Header dokumen + daftar kategori single-select.",
    label: "Dokumen + daftar",
    menu: { mode: "list", header: "document" }
  },
  "a2ui.button": {
    group: "A2UI",
    desc: "Kartu A2UI (gambar dalam kartu) + tombol balas-cepat.",
    label: "A2UI + tombol",
    menu: { mode: "button", header: "a2ui" }
  },
  "a2ui.list": {
    group: "A2UI",
    desc: "Kartu A2UI + daftar kategori.",
    label: "A2UI + daftar",
    menu: { mode: "list", header: "a2ui" }
  },
  "select.multi": {
    group: "Daftar",
    desc: "Beberapa daftar pilihan (selected): Kategori, Menu Utama, Bantuan — tiap daftar tombol sendiri.",
    label: "Select ganda — kategori + utama + bantuan",
    menu: {
      mode: "list",
      header: "image",
      layout: {
        enabled: true,
        textIn: "body",
        emptyButton: true,
        list: {
          button: "Kategori",
          section: "{categories} Kategori",
          highlight: "POPULER",
          icon: "DEFAULT",
          rowTitle: "{icon} {Name}",
          rowDesc: "{count} fitur",
          rowHeader: ""
        },
        selects: [
          {
            title: "Menu Utama",
            section: "Navigasi",
            highlight: "",
            icon: "REVIEW",
            rows: [
              { title: "All Menu", description: "Semua perintah", id: "{prefix}allmenu" },
              { title: "Speed Test", description: "Cek respon bot", id: "{prefix}ping" },
              { title: "Owner", description: "Hubungi pemilik", id: "{prefix}owner" }
            ]
          },
          {
            title: "Bantuan",
            section: "Butuh bantuan?",
            highlight: "",
            icon: "LIST",
            rows: [
              { title: "Cara pakai", description: "Panduan singkat", id: "{prefix}help" },
              {
                title: "Lapor masalah",
                description: "Kirim laporan ke owner",
                id: "{prefix}report"
              }
            ]
          }
        ],
        buttons: []
      }
    }
  },
  "select.grouped": {
    group: "Daftar",
    desc: "Satu daftar dengan kategori dibagi per kelompok (section) agar mudah dicari.",
    label: "Select berkelompok — section per 6 kategori",
    menu: {
      mode: "list",
      header: "image",
      layout: {
        enabled: true,
        emptyButton: true,
        list: {
          button: "Pilih kategori",
          section: "Kelompok {n}",
          highlight: "",
          icon: "DEFAULT",
          rowTitle: "{icon} {Name}",
          rowDesc: "{count} fitur",
          perSection: 6
        },
        selects: [],
        buttons: []
      }
    }
  },
  "nested.list": {
    group: "Bertingkat",
    desc: "List dalam list: pilih kategori → muncul daftar perintah (dikelompokkan per 8) → ketuk untuk menjalankan.",
    label: "Daftar bertingkat (kategori → perintah)",
    menu: {
      mode: "list",
      header: "image",
      sub: {
        style: "grouped",
        perSection: 8,
        rowTitle: "{prefix}{cmd} {badges}",
        rowDesc: "{desc}",
        nav: true
      }
    }
  },
  "nested.loc": {
    group: "Bertingkat",
    desc: "Header lokasi + daftar bertingkat; submenu tanpa tombol navigasi (lebih ringkas).",
    label: "Bertingkat + lokasi",
    menu: {
      mode: "list",
      header: "location",
      sub: { style: "grouped", perSection: 10, rowTitle: "{cmd}", rowDesc: "{desc}", nav: false }
    }
  },
  "click.cta": {
    group: "Tombol",
    desc: "Tombol klik: All Menu (balas-cepat), Saluran (URL), Chat Owner (URL), Salin kode.",
    label: "Tombol klik — URL + salin kode",
    menu: {
      mode: "list",
      header: "image",
      layout: {
        enabled: true,
        emptyButton: false,
        list: {
          button: "Menu",
          section: "{categories} Kategori",
          icon: "DEFAULT",
          rowTitle: "{icon} {Name}",
          rowDesc: "{count} fitur"
        },
        selects: [],
        buttons: [
          { type: "quick_reply", text: "All Menu", id: "{prefix}allmenu" },
          { type: "cta_url", text: "Saluran", url: "https://whatsapp.com/channel/0000000000" },
          { type: "cta_url", text: "Chat Owner", url: "https://wa.me/628000000000" },
          { type: "cta_copy", text: "Salin Kode", code: "{bot}-{prefix}menu" }
        ]
      }
    }
  },
  // ===== Variasi tampilan: lokasi legacy, daftar-sheet teks, dokumen/gambar palsu di konten =====
  "legacy.loc": {
    group: "Tampilan",
    desc: "Header lokasi (nama + tanggal) + 2 tombol balasan asli horizontal, diteruskan — seperti contoh bot lain.",
    label: "Legacy lokasi + 2 tombol (allmenu / script)",
    menu: {
      mode: "button",
      header: "legacy",
      locName: "{bot}",
      locAddress: "{date}",
      locBlank: true,
      legacyButtons: ["allmenu|{prefix}allmenu", "script|{prefix}sc"],
      layout: { enabled: true, forward: { score: 999, forwarded: true } }
    }
  },
  "sheet.text": {
    group: "Tampilan",
    desc: "Teks saja + satu tombol \"Menu\" yang membuka lembar daftar: PILIH MENU, All Menu, Saluran, Chat Owner.",
    label: "Teks + tombol Menu (lembar daftar)",
    menu: {
      mode: "list",
      header: "none",
      layout: {
        enabled: true,
        emptyButton: false,
        sheet: { enabled: true, inThread: 0, dividers: [1], listTitle: "Menu", buttonTitle: "Menu" },
        list: { button: "PILIH MENU", section: "PILIH MENU", icon: "LIST", rowTitle: "{icon} {Name}", rowDesc: "{count} fitur" },
        selects: [],
        buttons: [
          { type: "quick_reply", text: "All Menu", id: "{prefix}allmenu" },
          { type: "cta_url", text: "Saluran", url: "https://whatsapp.com/channel/0000000000" },
          { type: "cta_url", text: "Chat Owner", url: "https://wa.me/628000000000" }
        ]
      }
    }
  },
  "doc.pdf": {
    group: "Tampilan",
    desc: "Header dokumen PDF palsu (24 halaman, 2,4 MB) dengan pratinjau gambar.",
    label: "Dokumen PDF palsu",
    menu: { mode: "button", header: "document", docName: "{bot} Menu.pdf", docPages: 24, docSize: 2.4 }
  },
  "doc.docx": {
    group: "Tampilan",
    desc: "Header dokumen Word palsu.",
    label: "Dokumen DOCX palsu",
    menu: { mode: "button", header: "document", docName: "{bot} Panduan.docx", docPages: 12, docSize: 1.1 }
  },
  "doc.xlsx": {
    group: "Tampilan",
    desc: "Header lembar kerja Excel palsu.",
    label: "Dokumen XLSX palsu",
    menu: { mode: "list", header: "document", docName: "{bot} Data.xlsx", docSize: 0.8 }
  },
  "doc.pptx": {
    group: "Tampilan",
    desc: "Header presentasi PowerPoint palsu.",
    label: "Dokumen PPTX palsu",
    menu: { mode: "button", header: "document", docName: "{bot} Presentasi.pptx", docPages: 30, docSize: 5.6 }
  },
  "doc.png": {
    group: "Tampilan",
    desc: "Berkas gambar PNG palsu (dikirim sebagai dokumen bergambar) di header.",
    label: "PNG palsu (berkas gambar)",
    menu: { mode: "button", header: "document", docName: "{bot}.png", docSize: 1.8 }
  },
  "doc.zip": {
    group: "Tampilan",
    desc: "Berkas ZIP palsu di header.",
    label: "ZIP palsu",
    menu: { mode: "list", header: "document", docName: "{bot} Pack.zip", docSize: 12.4 }
  },
  contoh1: {
    group: "Lengkap",
    desc: "Video GIF, daftar kategori, daftar tambahan, teks di footer.",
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
    group: "Lengkap",
    desc: "Gambar, chip musik, bottom-sheet, tap-target, banyak tombol URL.",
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

/** Media pendamping: dikirim sebagai pesan terpisah tepat sebelum menu (mis. lokasi + dokumen / gambar). */

/** Sub-daftar (kategori → perintah): gaya baris, pengelompokan, tombol navigasi. Placeholder: {prefix} {cmd} {desc} {badges} {category} {n}. */
const SUB_STYLES = { commands: "Satu daftar perintah", grouped: "Dikelompokkan (section)" };
function cleanSub(c = {}) {
  c = c && typeof c === "object" ? c : {};
  return {
    style: oneOf(c.style, Object.keys(SUB_STYLES), "commands"),
    perSection: n(c.perSection, 0, 50, 8),
    rowTitle: s(c.rowTitle, 60) || "{prefix}{cmd} {badges}",
    rowDesc: s(c.rowDesc, 100) || "{desc}",
    sectionTitle: s(c.sectionTitle, 60) || "{category} {n}",
    nav: c.nav !== false
  };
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
      font: s(L.font, 16), // font khusus baris daftar (mis. "sansitalic" = 𝘈𝘥𝘮𝘪𝘯); "" = ikut font menu
      perSection: n(L.perSection, 0, 50, 0), // 0 = satu section; >0 = kategori dibagi per N baris (section.title memakai {n})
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
    buttons: (Array.isArray(l.buttons) ? l.buttons : []).slice(0, 60).map(b => ({
      type: oneOf(b?.type, Object.keys(BUTTON_TYPES), "quick_reply"),
      text: s(b?.text, 40), // "" = tanpa teks (tombol ikon bawaan WhatsApp)
      id: s(b?.id, 100),
      url: s(b?.url, 300),
      code: s(b?.code, 100),
      icon: oneOf(b?.icon, ICONS, "") // DEFAULT | REVIEW | PROMOTION | DOCUMENT | PRODUCT | LIST
    })),
    raw: l.raw !== false // true = tombol dikirim apa adanya (tanpa dilipat/digabung oleh perapi tombol)
  };
  return out;
}

export {
  MENU_QUOTE_KINDS,
  BUTTON_TYPES,
  SUB_STYLES,
  cleanLayout,
  cleanSub,
  MENU_PRESETS
};
