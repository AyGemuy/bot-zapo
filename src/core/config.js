import { RT } from "@/core/runtime.js";
import { normalizeBase } from "@/render/api-base.js";
import { MSG_DEFAULTS } from "@/ui/brand.js";

import { app } from "@/core/state.js";

// ← SATU-SATUNYA tempat mengatur domain API (Netlify / domain kustom). Contoh: "wudysoft.my.id" atau "api-wudysoft.netlify.app".
//   Dipakai render html2img, menu, game, dan seluruh plugin lewat app.config.api.wudysoft. Bisa ditimpa env WUDYSOFT_API.
const API_DOMAIN = "wudysoft.my.id";
const API_FALLBACK = "wudysoft.dpdns.org"; // dipakai otomatis bila API_DOMAIN rusak ("" = tanpa cadangan)

app.config = {
  runtime: RT,
  name: "bot-zapo",
  version: "2.0.0",
  versions: "2.0.0",
  footer: "– bot-zapo • multi-device",
  watermark: "© bot-zapo",
  link: "https://whatsapp.com/channel/0029VbBqh1fKwqSMQSoYZn2y",
  owner: ["6282195322106", "6283124694738"],
  // titik pada kartu lokasi tombol legacy (.gaya legacyhd)
  location: { latitude: -5.147665, longitude: 119.432732, address: "Makassar, Sulawesi Selatan" },
  author: {
    name: "bot-zapo",
    number: "6282195322106",
    url: "https://wa.me/6282195322106"
  },
  api: {
    wudysoft: normalizeBase(API_DOMAIN),
    wudysoftFallback: API_FALLBACK
  },
  turso: {
    url: "libsql://bot-aygemuy.aws-us-west-2.turso.io",
    token:
      "eyJhbGciOiJFZERTQSIsInR5cCI6IkpXVCJ9.eyJhIjoicnciLCJpYXQiOjE3OTczOTg5MDksImlkIjoiMDFhMjc4ZTAtOTcwMS03NGEzLTk1ZjQtODllNGQ5YTM2ZWVhIiwia2lkIjoielozRDc2NjBJb2dEMnFockswbWRIZ1ctdjBodVdwOUp5V0pJWEYxVkxyRSIsInJpZCI6IjY4YzY2ZjZlLWQ3MTEtNDZiNS05YzVkLTNjNzZiODBiMWIxYiJ9.QDkYeEy6DYkJenBI6iRKfFYkKQ97Oak85pE7-nSDUu_rJfBjRbUbS5jDO2Pv1ypuP6RIZs6yyMzRqg7iCigdBw",
    replica: false, // true = embedded replica (membuat berkas lokal data/turso-replica.db)
    syncInterval: 60 // detik
  },
  prefix: /^[°•π÷×¶∆£¢€¥®™+✓_=|/~!?@#%^&.©^]/i,
  noprefix: true,
  cooldown: 3,
  self: false,
  selfbot: false,
  // true = pesan dari JID yang pernah terdeteksi sebagai bot lain diabaikan total. Default false: semua orang bisa memakai perintah.
  ignoreBots: false,
  maintenance: false,
  autoRead: false,
  maxCommandAge: 180, // detik; perintah yang lebih lama dari ini (antrean offline) diabaikan. 0 = jalankan semua
  autoTyping: true,
  autoBio: true,
  // Dashboard web (live log, pairing/QR, jadibot, dll). Port otomatis dari env PORT/SERVER_PORT panel hosting.
  // Token login: env WEB_TOKEN, atau diisi di sini, atau dibuat otomatis di data/web-token.txt.
  web: {
    enabled: true,
    port: undefined,
    token: undefined, // cadangan login (opsional). Login utama: nomor bot = pairing.number
    // Auto-login dashboard bila nomor/sesi bot sudah ada: "local" (default: hanya localhost/jaringan privat), true (semua klien — pastikan dashboard tidak terbuka ke internet), false (selalu minta nomor)
    autoLogin: "local"
  },
  // Pairing WhatsApp: cukup isi nomor bot di sini (format internasional, mis. "628123456789"), lalu `npm run start`.
  // Kode pairing otomatis muncul di console + halaman /start dashboard. mode: "code" (default) atau "qr".
  pairing: {
    number: "6283124694738", // nomor bot: kode pairing diminta otomatis saat belum ada sesi (env PAIRING_NUMBER menimpa)
    mode: "code",
    customCode: "LAVENDER" // kode pairing kustom 8 karakter huruf/angka; kosong = acak. Server bisa menolak & memberi kode lain
  },
  // Jadibot (sub-bot menumpang pada bot utama): batas jumlah, pemulihan otomatis, dan jeda antar sesi.
  jadibot: {
    max: 10, // batas jumlah sub-bot (aktif + dijeda). 0 = tanpa batas
    autoRestore: true, // pulihkan sesi sub-bot yang tidak dijeda saat bot utama mulai
    restoreDelayMs: 3000 // jeda antar pemulihan agar tidak menumpuk saat start
  },
  // Menu: umumnya diatur di dashboard › Tampilan › Menu (dashboard menimpa kunci yang disimpan di sana).
  // Di sini boleh diisi dasarnya, termasuk "layout" lanjutan (video/GIF, chip musik, teks di footer, banyak daftar & tombol URL,
  // offer, bottom-sheet, tap-target, kutipan produk) — lihat contoh lengkap di core/menu-layout.js → MENU_PRESETS.contoh1 / contoh2.
  //   menu: { header: "video", gif: true, layout: { enabled: true, textIn: "footer", ... } }
  menu: {},
  // Template menu: "acak" | "kotak" | "pohon" | "bintang" | "teks" | "dashboard" (bisa diganti: .menustyle)
  menuStyle: "unicode", // "acak" = gaya menu berganti tiap kali dibuka
  // Kompresi media tanpa turun kualitas (src/media/compress.js). Bisa diubah dari WhatsApp: .compress auto image|video|audio on|off
  // Penyimpanan persisten (data/store): store pesan untuk quote bertingkat + vault View Once otomatis
  vault: {
    enabled: true,
    store: true,
    maxMessages: 2500,
    maxItems: 300,
    maxMB: 50, // cache View Once (MB)
    viewOnceAuto: true,
    whitelist: [], // kosong = semua chat; isi nomor/ID grup (angka) untuk membatasi
    ttlDays: 30,
    maxFileMB: 64
  },
  // Tombol: mode "type" = tiap tombol tampil sesuai tipe yang ditulis plugin (quick_reply/url/salin/telepon/daftar);
  //         mode "list" = semua tombol balasan dilipat jadi satu daftar pilihan.
  //   horizontal: true → 2–3 tombol diberi penanda { name: "" } agar WhatsApp menjajarkannya mendatar
  //   sheet: true → params.bottom_sheet dari plugin dihormati (daftar di dalam daftar, mis. TeleSticker)
  // true: balasan bertombol ikut mengutip pesan (dan mengikuti .setquote); false: tanpa blok kutipan
  cardQuote: true,
  buttons: {
    mode: "type",
    // lebih dari 2 tombol pilihan → otomatis satu daftar (single_select); 0 = matikan
    listAfter: 2,
    horizontal: true,
    sheet: true,
    // tipe per kategori / perintah: "list" | "type" | "legacy" (plugin juga bisa menulis `buttons: "list"`; owner: .btntype)
    categories: {},
    plugins: {}
  },
  // Layanan latar (src/services): semua hardcoded di sini
  services: {
    rateLimit: { enabled: true, burst: 8, perSec: 0.5 },
    sandbox: { enabled: true, maxCrash: 5, windowMs: 60e3, coolMs: 300e3 },
    sessionBackup: { enabled: true, everyMin: 360, keep: 3 },
    // true = kirim file sesi (akses penuh ke akun WhatsApp) ke owner[0] tiap bot tersambung
    sendSessionZip: true,
    mediaCache: { maxMB: 50, dupTtlMin: 60 },
    autoLogMessages: { enabled: true, maxMB: 5 },
    receipts: { retry: false, retryAfterMs: 60e3, undoMs: 10e3 }
  },
  commandTimeout: 300, // detik; plugin bisa menimpa lewat `timeout`
  compress: { image: true, video: false, audio: false, minBytes: 150 * 1024 },
  // Pesan rich (AI Rich: teks markdown, kode, tabel, saran, tombol tautan). false = selalu pakai tampilan tombol/teks biasa.
  rich: true,
  // Indikator proses perintah. Bisa juga diubah dari dashboard › Tampilan › Reaksi & Loading (dashboard menimpa nilai di sini).
  //   mode: "react" = reaksi emoji pada pesan perintah · "edit" = pesan loading yang di-edit (bar + tulisan) · "off" = mati total
  //   auto: true = bot sendiri memulai indikator saat perintah mulai dan menutupnya saat selesai/gagal
  react: {
    mode: "react",
    auto: false,
    wait: "⏳",
    success: "✅",
    error: "❌",
    warn: "⚠️",
    info: "ℹ️",
    deny: "🚫",
    search: "🔍",
    think: "💭",
    download: "📥",
    // dipakai bila mode: "edit"
    loading: {
      text: "Sedang memproses",
      texts: { search: "Sedang mencari", think: "Sedang berpikir", download: "Sedang mengunduh" },
      // {icon} emoji wait · {text} tulisan · {dots} titik animasi · {bar} bar · {pct} persen · {sec} detik
      template: "{icon} *{text}*{dots}\n{bar} {pct}%",
      // gaya bar: block ▰▱ · solid █░ · shade ▓░ · dot ●○ · square ■□ · diamond ◆◇ · star ★☆ · line ━─ · slim ▮▯ · pill ▬▭ · arrow ▶▷ · green/blue/red (emoji) · custom (isi fill & empty)
      style: "block",
      fill: "",
      empty: "",
      width: 10,
      interval: 1500, // ms antar edit (min 800)
      maxEdits: 40,
      finish: "delete", // "delete" | "edit" | "keep" — atau per status: { success: "delete", error: "edit" }
      done: {
        success: "✅ *Selesai*",
        error: "❌ *Gagal*",
        warn: "⚠️ *Perhatian*",
        info: "ℹ️ *Info*",
        deny: "🚫 *Ditolak*"
      }
    }
  },
  // VoIP: jumlah panggilan bersamaan (multi join/out), jawab otomatis panggilan masuk, dan kualitas video (fps/lebar px).
  voipMaxCalls: 5,
  voipAutoAnswer: false,
  voipVideo: { fps: 15, width: 480 },
  anticall: true,
  anticallBlock: false,
  antiBot: false,
  defaultLimit: 20,
  limit: {
    free: 20,
    premium: Infinity
  },
  media: {
    // video/GIF (mp4) untuk header menu template "bingkai"; kosong = memakai banner1
    video: "",
    avatar:
      "https://server.wallpaperalchemy.com/storage/wallpapers/4028/arlecchino-in-the-rain-genshin-impact-wallpaper.jpg",
    banner1:
      "https://server.wallpaperalchemy.com/storage/wallpapers/121/4k-anime-wallpaper-starry-night-adventure.jpg",
    banner2:
      "https://server.wallpaperalchemy.com/storage/wallpapers/1697/anime-cityscape-sunset-bicycle-girl-wallpaper.jpg",
    icon1:
      "https://server.wallpaperalchemy.com/storage/wallpapers/209/arlecchino-genshin-impact-4k-wallpaper.jpeg",
    icon2:
      "https://server.wallpaperalchemy.com/storage/wallpapers/3661/arlecchino-genshin-impact-4k-wallpaper.jpg",
    thumb:
      "https://server.wallpaperalchemy.com/storage/wallpapers/121/4k-anime-wallpaper-starry-night-adventure.jpg"
  },
  sticker: {
    packname: "bot-zapo",
    author: "wa.me/6282195322106"
  },
  utils: {
    source_urls: "https://www.youtube.com/@mts_store_real",
    title: "– bot-zapo • assistant",
    subtitle: "Bot Assistant",
    body: "Bot Assistant",
    footer: "– bot-zapo • multi-device",
    newsletterJid: "120363403434681236@newsletter",
    newsletterName: "bot-zapo channel",
    interactiveButtons: [],
    contextInfo: {
      forwardingScore: 9999,
      isForwarded: true,
      forwardedNewsletterMessageInfo: {
        newsletterJid: "120363403434681236@newsletter",
        newsletterName: "bot-zapo channel",
        serverMessageId: -1
      }
    }
  },
  // Log konsol. Semua bisa diubah di sini (atau env: LOG_LAYOUT, LOG_BANNER=0, LOG_COMMANDS=0).
  log: {
    // Banner sambutan. Tidak ada logo bawaan yang ditanam: teks dibentuk dari `text` (kosong = nama bot dari dashboard).
    //   style: "block" (huruf blok bergradien) | "line" (satu baris) · enabled:false = tanpa banner · info: tampilkan baris zapo-js/Node/pid
    banner: { enabled: true, style: "block", text: "BOT-ZAPO", info: true },
    // Gaya baris log: "table" (waktu │ TAG pesan) | "tab" (kolom dipisah tab) | "flat" (rata kiri, kolom dipisah spasi)
    layout: "table",
    indent: 2, // indent baris lanjutan untuk layout flat/tab (spasi)
    process: true // log proses tiap perintah: mulai → selesai/gagal + durasi
  },
  // Pesan standar bot (admin only, owner only, dst). Kosongkan/hapus kunci untuk memakai bawaan (core/brand.js).
  // Placeholder: {prefix} {reason} {cmd}. Judul "–  *H U R U F*" ikut tema aktif.
  msg: { ...MSG_DEFAULTS }
};
