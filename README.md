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

## ✨ Fitur utama

| | |
|---|---|
| 🧩 **405 plugin · 19 kategori** | AI, downloader, game, RPG, sticker, TTS, tools, admin grup, dan lainnya — auto terdeteksi kategorinya |
| 🖥️ **Dashboard web bawaan** | Tanpa framework, ringan: live log, kelola sesi/pairing, kustomisasi tema & menu, kelola user/grup, jadibot |
| 🔐 **Native zapo-js** | Langsung di atas protokol WhatsApp Web (`zapo-js`), tanpa dependensi Baileys sama sekali |
| 🎨 **Tema & menu yang bisa diatur** | Puluhan tema teks/konsol, gaya font, banner menu — semua bisa diubah lewat dashboard dengan pratinjau langsung |
| 🎬 **Stiker & media lengkap** | Stiker gambar/video/audio tanpa batas durasi (kompresi adaptif), konversi media, downloader, TTS |
| 📞 **VoIP berbasis tombol** | Panggilan WhatsApp lewat panel tombol (join/mute/react/end) |
| 🗂️ **Database hybrid** | Turso (cloud) + SQLite lokal sebagai fallback otomatis, sinkron dua arah |
| 🛠️ **Developer-friendly** | `npm run beautify` (Prettier), log proses penuh per perintah, perintah `.getscript` untuk ekspor source siap-install |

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
├─ src/                  # seluruh kode sumber
│  ├─ index.js           # entrypoint: koneksi, pairing, siklus hidup bot
│  ├─ core/              # state, handler perintah, lapisan zapo-js, tema, UI konsol
│  │  └─ wa/             # facade bergaya Baileys di atas WaClient (zapo-js)
│  ├─ lib/               # util: media, exif/stiker, upload, quoted, dll.
│  ├─ plugins/           # 405 plugin, dikelompokkan per kategori (ai/, game/, rpg/, sticker/, …)
│  └─ server/            # backend dashboard web (tanpa framework)
├─ public/               # frontend dashboard web (html + assets)
├─ data/                 # database lokal (SQLite) + source `db.js`
├─ session/              # kunci perangkat WhatsApp (jangan dibagikan)
├─ scripts/              # migrate/codemod/audit
├─ test/                 # test otomatis (unit + e2e tanpa WhatsApp sungguhan)
└─ docs/                 # changelog & aset dokumentasi
```

## 🧪 Script `npm`

| Perintah | Kegunaan |
|---|---|
| `npm start` | Jalankan bot |
| `npm run dev` | Jalankan dengan auto-restart saat `src/core/`/`src/server/` berubah |
| `npm run migrate` | Migrasi `database.json` lama → SQLite |
| `npm test` | Jalankan seluruh test (unit + e2e, tanpa perlu WhatsApp asli) |
| `npm run beautify` | Rapikan seluruh kode `.js`/`.mjs`/`.cjs` (Prettier — komentar tetap, titik-koma otomatis) |
| `npm run beautify:check` | Cek file mana yang belum rapi, tanpa mengubah apa pun |

## 📦 Ekspor source code (`.getscript`)

Perintah owner `.getscript` (alias `.getsc`) merapikan seluruh source lewat `npm run beautify`, lalu mengemasnya jadi `.zip` **tanpa `node_modules`** (otomatis `npm install` ulang di tempat baru) dan tanpa file sensitif (sesi, token, database) — dikirim langsung ke chat.

## 🌐 Dashboard web

Server HTTP bawaan (tanpa framework) otomatis aktif saat start di `http://localhost:3000` (atau port lain via env `PORT`). Login pakai nomor bot atau token yang tercetak di console.

| Halaman | Fungsi |
|---|---|
| `/` | Status koneksi, statistik, kirim pesan cepat |
| `/start` | QR & pairing code, login/logout sesi |
| `/logs` | Live log (SSE), filter, cari, unduh |
| `/jadibot` | Kelola sub-bot (multi akun) |
| `/commands` | Daftar seluruh perintah per kategori |
| `/groups` · `/users` | Kelola grup & user |
| `/appearance` · `/events` · `/features` | Kustomisasi tema, notifikasi, fitur on/off |
| `/settings` | Pengaturan runtime (anticall, autoRead, maintenance, dll.) |

Detail lengkap tiap halaman & opsi konfigurasi: lihat [docs/CHANGELOG.md](docs/CHANGELOG.md).

## 🔒 Keamanan

`src/core/config.js` menyimpan kredensial (token Turso, dll.) dan folder `session/` menyimpan kunci perangkat WhatsApp — **jangan pernah dibagikan atau diunggah publik**. Letakkan dashboard di belakang HTTPS (reverse proxy) bila diakses lewat internet.

---

<p align="center"><sub>Dibangun di atas <a href="https://www.npmjs.com/package/zapo-js">zapo-js</a> — tanpa dependensi Baileys.</sub></p>
