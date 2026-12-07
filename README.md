<p align="center">
  <img src="docs/banner.svg" alt="Wudysoft" width="100%" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/zapo--js-1.12-b86bff?style=flat-square" alt="zapo-js" />
  <img src="https://img.shields.io/badge/node-%E2%89%A520-2fe7ff?style=flat-square" alt="node" />
  <img src="https://img.shields.io/badge/plugins-405-ff3dd8?style=flat-square" alt="plugins" />
  <img src="https://img.shields.io/badge/kategori-19-b86bff?style=flat-square" alt="kategori" />
  <img src="https://img.shields.io/badge/license-private-555?style=flat-square" alt="license" />
</p>

<p align="center">
  Bot WhatsApp <b>native zapo-js</b> (tanpa Baileys) dengan dashboard web bawaan, 405 plugin siap pakai,<br/>
  dan tooling developer modern — rapi, cepat, dan mudah dikembangkan.
</p>

---

## Struktur folder

```
index.js                 titik masuk tipis → src/app.js
src/
  app.js                 bootstrap: sesi, koneksi, event, dashboard
  core/                  state, config (SATU config: domain API, log, react, menu), handler, loader, tools, custom
  client/                klien WhatsApp: wa/ (terjemah zapo-js), serialize, msg-builder, jadibot, voip-ui
  render/                html2img adaptif (index.js), api-base.js, templates/ (HTML brat/quote/typo/dadu)
  media/                 audio, video, exif, sticker pack, upload, quoted, fake-thumb
  db/                    database (SQLite/Turso)
  game/                  minigames/ (HTML) + index.js
  ui/                    log konsol (ui, cards, logger, tema), menu, tombol, gaya teks, reaksi, loading
  server/                dashboard web (api, auth)
plugins/                 perintah per kategori
web/  scripts/  docs/
```

Log diatur di `src/core/config.js` → `log`: `banner` (enabled/style/text/info; tanpa logo tertanam),
`layout` (`table` | `tab` | `flat`), `indent`, `process` (log mulai/selesai + durasi tiap perintah).
Fungsi bernama memakai `function` biasa (bukan arrow); arrow hanya untuk callback.

## ✨ Fitur utama

|                                     |                                                                                                                      |
| ----------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| 🧩 **405 plugin · 19 kategori**     | AI, downloader, game, RPG, sticker, TTS, tools, admin grup, dan lainnya — auto terdeteksi kategorinya                |
| 🖥️ **Dashboard web bawaan**         | Tanpa framework, ringan: live log, kelola sesi/pairing, kustomisasi tema & menu, kelola user/grup, jadibot           |
| 🔐 **Native zapo-js**               | Langsung di atas protokol WhatsApp Web (`zapo-js`), tanpa dependensi Baileys sama sekali                             |
| 🎨 **Tema & menu yang bisa diatur** | Puluhan tema teks/konsol, gaya font, banner menu — semua bisa diubah lewat dashboard dengan pratinjau langsung       |
| 🎬 **Stiker & media lengkap**       | Stiker gambar/video/audio tanpa batas durasi (kompresi adaptif), konversi media, downloader, TTS                     |
| 📞 **VoIP berbasis tombol**         | Panggilan WhatsApp lewat panel tombol (join/mute/react/end)                                                          |
| 🗂️ **Database hybrid**              | Turso (cloud) + SQLite lokal sebagai fallback otomatis, sinkron dua arah                                             |
| 🛠️ **Developer-friendly**           | `npm run beautify` (Prettier), log proses penuh per perintah, perintah `.getscript` untuk ekspor source siap-install |

Riwayat perubahan & detail teknis lengkap ada di **[docs/CHANGELOG.md](docs/CHANGELOG.md)**.

## 🚀 Instalasi cepat

```bash
npm install
```

Isi nomor bot di `src/core/config.js` → `pairing.number` (format bebas, mis. `"628123456789"`), lalu:

```bash
npm start
```

Kode pairing otomatis tampil di console **dan** di halaman dashboard `/start` — tidak ada pertanyaan interaktif di terminal. Sesi tersimpan di `session/zapo.sqlite` (jangan dihapus atau dibagikan — berisi kunci perangkat).

Sudah punya data lama (`data/database.json`)? Jalankan sekali:

```bash
npm run migrate
```

## 📁 Struktur proyek

```
bot-zapo/
├─ src/app.js            # entrypoint: koneksi, pairing, siklus hidup bot
├─ core/                # state, handler perintah, lapisan zapo-js, tema, UI konsol
│  └─ wa/               # facade bergaya Baileys di atas WaClient (zapo-js)
├─ lib/                 # util: media, exif/stiker, upload, quoted, dll.
├─ plugins/             # 405 plugin, dikelompokkan per kategori (ai/, game/, rpg/, sticker/, …)
├─ server/ + web/        # dashboard web (tanpa framework)
├─ data/                 # database lokal (SQLite) + source `db.js`
└─ docs/                 # changelog & aset dokumentasi
```

## 🧪 Script `npm`

| Perintah                 | Kegunaan                                                                                  |
| ------------------------ | ----------------------------------------------------------------------------------------- |
| `npm start`              | Jalankan bot                                                                              |
| `npm run dev`            | Jalankan dengan auto-restart saat `core/`/`server/` berubah                               |
| `npm run migrate`        | Migrasi `database.json` lama → SQLite                                                     |
| `npm run beautify`       | Rapikan seluruh kode `.js`/`.mjs`/`.cjs` (Prettier — komentar tetap, titik-koma otomatis) |
| `npm run beautify:check` | Cek file mana yang belum rapi, tanpa mengubah apa pun                                     |

## 📦 Ekspor source code (`.getscript`)

Perintah owner `.getscript` (alias `.getsc`) merapikan seluruh source lewat `npm run beautify`, lalu mengemasnya jadi `.zip` **tanpa `node_modules`** (otomatis `npm install` ulang di tempat baru) dan tanpa file sensitif (sesi, token, database) — dikirim langsung ke chat.

## 🌐 Dashboard web

Server HTTP bawaan (tanpa framework) otomatis aktif saat start di `http://localhost:3000` (atau port lain via env `PORT`). Login pakai nomor bot atau token yang tercetak di console.

| Halaman                                 | Fungsi                                                                                                |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `/`                                     | Status koneksi, statistik, kirim pesan cepat                                                          |
| `/start`                                | QR & pairing code, login/logout sesi                                                                  |
| `/logs`                                 | Live log (SSE), filter, cari, unduh                                                                   |
| `/jadibot`                              | Kelola sub-bot (multi akun)                                                                           |
| `/commands`                             | Daftar seluruh perintah per kategori                                                                  |
| `/groups` · `/users`                    | Kelola grup (edit nama/deskripsi/foto, anggota, kick) & user (info, inventory, ban / premium / owner) |
| `/appearance` · `/events` · `/features` | Kustomisasi tema, notifikasi, fitur on/off                                                            |
| `/settings`                             | Pengaturan runtime (anticall, autoRead, maintenance, dll.)                                            |

Detail lengkap tiap halaman & opsi konfigurasi: lihat [docs/CHANGELOG.md](docs/CHANGELOG.md).

## 🔒 Keamanan

`src/core/config.js` menyimpan kredensial (token Turso, dll.) dan folder `session/` menyimpan kunci perangkat WhatsApp — **jangan pernah dibagikan atau diunggah publik**. Letakkan dashboard di belakang HTTPS (reverse proxy) bila diakses lewat internet.

---

<p align="center"><sub>Dibangun di atas <a href="https://www.npmjs.com/package/zapo-js">zapo-js</a> — tanpa dependensi Baileys.</sub></p>

## Pesan rich

`ctx.send.card({ title, text, fields: [["Kunci","Nilai"]], table, code: {lang, code}, images, tip, suggest, links: [{text,url}], sources, footer })` dan `ctx.send.answer(teksMarkdown, { suggest, links })` mengirim pesan AI Rich (teks, judul, kode, tabel, saran, tombol tautan, sumber, gambar/video, produk, post, task, latex). `ctx.sendCta` memakai rich otomatis jika tombolnya didukung. Nonaktifkan lewat `rich: false` di `src/core/config.js`.

## Flag perintah

`import { parseFlags } from "@/core/flags.js";` lalu `const { flags, rest } = parseFlags(ctx.query, { alias: { url: ["link", "u"] }, raw: false });` — `rest` = teks tanpa flag; `raw: true` menjaga nilai tetap string.

## Template bot

- **Balasan standar** — pakai `ctx.ok(...)`, `ctx.fail(...)`, `ctx.warn(...)`, `ctx.info(...)`, `ctx.usage(...)`, `ctx.wait(...)` di plugin. Gaya (`plain` / `modern` / `card`) diatur owner dengan `.settemplate <gaya>`; menu dengan `.setmenu <gaya>`.
- **Plugin baru** — `.newplugin <nama> [kategori]` membuat file dari `docs/plugin-template.js` (format terbaru, langsung aktif).

## ffmpeg

Otomatis memakai ffmpeg sistem, atau paket `ffmpeg-static` bila belum ada. Opsional (env): `FFMPEG_PATH`, `FFPROBE_PATH`, `FFMPEG_HW=off` (matikan GPU), `FFMPEG_JOBS` (proses paralel), `FFMPEG_THREADS`, `FFMPEG_TIMEOUT_MS`.
