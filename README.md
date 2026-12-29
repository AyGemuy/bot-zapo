<p align="center"><img src="public/src/img/banner.svg" alt="bot-zapo" width="100%" /></p>

<p align="center">
  <img src="https://img.shields.io/badge/zapo--js-1.12-b86bff?style=flat-square" alt="zapo-js" />
  <img src="https://img.shields.io/badge/node-%E2%89%A520-2fe7ff?style=flat-square" alt="node" />
  <img src="https://img.shields.io/badge/plugin-434-ff3dd8?style=flat-square" alt="plugin" />
  <img src="https://img.shields.io/badge/kategori-19-b86bff?style=flat-square" alt="kategori" />
</p>

<p align="center">Bot WhatsApp <b>native zapo-js</b> (tanpa Baileys) · 434 plugin · dashboard web · ffmpeg-first · View Once vault.</p>

---

## Koneksi & template menu

- Auth/koneksi (`src/core/connection.js`, `src/client/wa/socket.js`) mengikuti github.com/v1slvffy/zabun dan github.com/FionyBot/JH-Zapo: versi WA Web terbaru, history sync penuh, kode pairing custom, reconnect exponential backoff tanpa batas. Nomor bot: env `PHONE_NUMBER` atau `pairing.number`; kosong = QR.
- Bila sesi di-logout dari HP, login lama dibersihkan otomatis; jalankan ulang bot untuk pairing.
- Jalankan satu instance saja per nomor, dan jangan menyalin folder `session/` ke server lain.
- Tema seluruh bot: `.tema` (satu daftar: paket siap pakai, bentuk pesan, garis, menu, huruf). Semua pesan sistem dan balasan plugin yang diawali judul `–  *...*` atau emoji status mengikuti bentuk pesan aktif.
- Label offer: `.tema offer on|off|menu|semua`, isi diubah dengan `.tema offer teks|kode|url|hari <isi>`. Bawaan off.
- Tipe tombol: `.tema tombol auto|cta|legacy` (atau per perintah `.btntype <list|type|legacy|cta> <perintah>`). Legacy hanya memuat tombol balasan (maks 3) dan daftar; tombol URL/salin tetap dikirim sebagai CTA, dan label offer tidak tampil.
- API: bila `wudysoft.my.id` rusak, bot otomatis memakai cadangan `API_FALLBACK` di `src/core/config.js` (`wudysoft.dpdns.org`).
- Database: bila Turso diisi di `config.turso`, data bot disimpan di Turso tanpa database lokal. Hanya saat Turso error, data ditulis ke cadangan better-sqlite3 `storage/data/database.sqlite`, lalu didorong ke Turso dan dihapus setelah tersambung lagi. `turso.replica: true` membuat berkas replica lokal (bawaan mati). Tanpa Turso dipakai SQLite lokal. Sesi WhatsApp tetap disimpan lokal.
- Kartu welcome/goodbye/event/level: API wudysoft → ffmpeg (spawn) → fluent-ffmpeg.
- AIRich penuh: `.tema rich on|off` — balasan teks tanpa mention/tombol/media dikirim sebagai pesan AIRich (cek tampilan PC dengan `.setrich tes`).
- Pesan sistem (`ctx.msg("admin")` dll.) langsung terkirim dengan tombol in-app; diubah lewat `config.msg`.
- Gaya menu: `.setmenu` (daftar pilihan) atau dashboard web › Tampilan › Gaya menu; keduanya menulis pengaturan yang sama. Template lanjutan berlaku pada gaya `custom`.
- Rich: `.setrich` (format umum/unified/lama, mode edit susulan, salinan teks untuk WhatsApp Web/Desktop, tes tiap mode).
- Fitur: `.chattheme`, `.swmusik` (reply audio), `.steps`.

## Mulai

Butuh Node.js 22.13 ke atas.

```bash
npm install
npm run check   # opsional: cek semua plugin bisa dimuat & tak ada perintah bentrok
# isi nomor bot di src/core/config.js → pairing.number  (mis. "628123456789")
npm start
```

Kode pairing tampil di konsol **dan** di dashboard (`/start`). Sesi ada di `session/` — jangan dibagikan.
Data lama (`src/storage/data/database.json`)? `npm run migrate` sekali.

## Fitur

|                                 |                                                                                                                             |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| 🧩 **434 plugin · 19 kategori** | AI, downloader, game, RPG, stiker, TTS, tools, admin grup — kategori terdeteksi otomatis                                    |
| 🖥️ **Dashboard**                | Live log, pairing, jadibot, grup/user, tema & menu, **Vault View Once**, **Kompres Media**                                  |
| 🗄️ **Vault & store pesan**      | View Once ditangkap otomatis (`.rvo`, `.vault`); pesan disimpan di disk agar quote bertingkat tahan restart                 |
| 🎬 **Media**                    | ffmpeg otomatis (sistem; cadangan opsional `npm run ffmpeg:static`), gagal → fallback API; kompres tanpa turun kualitas; tanpa library gambar native |
| 🎨 **Tampilan bot**             | Template balasan (`.settemplate`), menu (`.setmenu`), tema & font dari dashboard                                            |
| 📞 **VoIP**                     | Panggilan WhatsApp lewat panel tombol                                                                                       |
| 🛠️ **Developer**                | Alias `@/`, `app` global, plugin deklaratif, helper `ctx` pintar                                                            |

## Struktur

```
index.js            titik masuk → src/app.js
session/            sesi WhatsApp (kunci perangkat, jangan dibagikan); sesi jadibot di session/jadibot/
public/             dashboard web (HTML; aset di public/src/{css,js,img,vendor})
scripts/            skrip bantu (migrate, generator API, plugin-template.js)
src/
  alias.js          alias "@/" → src/, "@plugins/" → src/plugins/  (satu berkas)
  app.js            bootstrap: sesi, koneksi, event, dashboard
  core/             state, config, handler, loader, magic (helper ctx), custom
  helper/utils/     util (parseFlags, saveDB, …), tools, wa (utilitas jid/pesan WhatsApp)
  client/           wa/ (lapisan zapo-js), serialize, msg-builder, jadibot, voip
  media/            ffmpeg, media, audio, video, compress, exif, pack, quoted, upload
  db/               index (SQLite/Turso), vault (store pesan + View Once)
  render/ ui/       html2img · konsol, menu, tombol, rich, gaya teks, status
  plugins/<kategori>/ satu perintah per berkas
  storage/          data runtime: data/, tmp/, temporary/ (jangan dibagikan)
  core/paths.js     lokasi semua folder di atas
```

Dashboard web dipisah dari bot di `web/`:
```
web/server/         api, auth, site, paste, og   (alias "@web/server/…")
web/public/         halaman *.html
web/public/src/     css/ js/ vendor/ img/        (URL tetap /src/css/…)
```

## Menulis plugin

`.newplugin <nama> [kategori]` membuat berkas dari [`scripts/plugin-template.js`](scripts/plugin-template.js). Contoh:

```js
export default {
  name: "demo",
  aliases: ["d"],
  description: "Contoh",
  category: "Tools",
  needs: "text", // dicek otomatis sebelum execute
  cooldown: 5,
  timeout: 60,
  async execute({ ctx }) {
    const n = ctx.num(0, { min: 1, max: 10, def: 3 });
    return ctx.ok(`Halo ${ctx.input()} ×${n}`);
  }
};
```

**Opsi deklaratif:** `owner` `admin` `botAdmin` `group` `private` `premium` `limit` `register` `nsfw` `cooldown` `needs` `args` `timeout` `retry`
**`needs`:** `text` `quoted` `mention` `target` `url` `media` `image` `video` `audio` `sticker`

**Helper `ctx`:** `target()` · `num()` · `arg()` · `flag()` · `input()` · `url()` · `getMedia(kind)` · `http()` · `retry()` · `cooldown()` · `pick()`
**Balasan:** `ctx.ok/fail/warn/info/usage/wait` · `ctx.card({...})` · `ctx.send.{cta,list,poll,carousel,doc,music,…}`
**Flag perintah:** `parseFlags` dari `@/helper/utils/util.js`.

## Database (`db`, global seperti `app`)

Koleksi berisi dokumen per `id`; semua penulisan terjadwal otomatis (debounce) dan tersimpan ke SQLite/Turso.

```js
db.create({ col: "game", id: chat, data: { turn: 1 } });          // buat bila belum ada
db.save({ col: "game", id: chat, data: { turn: 2 } });            // gabung (replace: true = timpa)
db.update({ col: "user", id: jid, data: u => { u.exp += 10; } }); // atau objek patch
db.inc({ col: "user", id: jid, key: "exp", by: 10 });
db.get({ col: "game", id: chat });  db.has({ … });  db.delete({ col: "game", id: chat });
db.find({ col: "user", where: { banned: true } });                // → { id, doc } | null
db.filter({ col: "user", where: u => u.exp > 100, sort: "exp", limit: 10 });
db.count({ col }) · db.all({ col }) · db.clear({ col }) · db.flush()
db.col("game").save({ id: chat, data: {} });                      // handle per koleksi
db.user(jid, name) · db.group(jid)                                // dokumen yang pasti ada
```

Data mentah tetap di `app.db` (`app.db.user[jid]`), jadi kode lama tetap jalan.

## Skrip

| Perintah           | Fungsi                           |
| ------------------ | -------------------------------- |
| `npm start`        | Jalankan bot                     |
| `npm run dev`      | Auto-restart saat `src/` berubah |
| `npm run migrate`  | Migrasi `database.json` → SQLite |
| `npm run beautify` | Rapikan kode (Prettier)          |

Skrip lain yang memakai alias: `node --import ./src/alias.js <file>`.

## Dashboard

Aktif otomatis di `http://localhost:3000` (env `PORT`). Login dengan nomor bot atau token di konsol.

| Halaman                                 | Isi                                                            |
| --------------------------------------- | -------------------------------------------------------------- |
| `/` · `/stats` · `/logs`                | Ringkasan, statistik, log langsung                             |
| `/start` · `/jadibot` · `/profile`      | Pairing, sub-bot, profil & privasi                             |
| `/vault` · `/media`                     | Arsip View Once & cari pesan per ID · pengaturan & uji kompres |
| `/commands` · `/features`               | Daftar perintah (filter akses) · fitur on/off                  |
| `/groups` · `/users`                    | Kelola grup & user                                             |
| `/appearance` · `/events` · `/settings` | Tema & menu, event grup, pengaturan runtime                    |

## Konfigurasi singkat

Semua di `src/core/config.js`:

- `vault` — `{ enabled, store, maxMessages, maxItems, maxMB, ttlDays, maxFileMB }`
- `compress` — `{ image, video, audio, minBytes }` (juga lewat `/media`)
- `commandTimeout` — batas waktu perintah (detik), `rich`, `log`, `repo` (untuk `.sc`)
- ffmpeg (env): `FFMPEG_PATH` `FFPROBE_PATH` `FFMPEG_HW=off` `FFMPEG_JOBS` `FFMPEG_THREADS` `FFMPEG_TIMEOUT_MS`

## Keamanan

`src/core/config.js` (kredensial) dan `session/` (kunci perangkat) **jangan dibagikan**. Pasang dashboard di belakang HTTPS bila terbuka ke internet. `.getscript` (owner) mengekspor source tanpa `node_modules`, sesi, token, dan database.

Riwayat perubahan: [CHANGELOG.md](CHANGELOG.md).

## Struktur `ctx` & `app`

```js
ctx.meta.chat      // { id, isGroup, isPrivate, isChannel, isStatus, participants }
ctx.meta.sender    // { jid, number, phoneJid, name, isOwner, isRealOwner, isPremium, isAdmin, isBot }
ctx.meta.bot       // { jid, lid, number, isAdmin }
ctx.meta.message   // { key, id, type, text, timestamp, isEdited, isFromMe, isMedia, mediaType, mimetype, isViewOnce, quoted, mentions }
ctx.meta.command   // { prefix, name, args, text }

app.config · app.db · app.runtime · app.jadibot · app.caches · app.stores · app.sessions · app.events
```

## Fitur dari API wudysoft

Tiap endpoint `pages/api` yang belum punya plugin dibuatkan **satu berkas plugin sendiri** (`src/plugins/<kategori>/<nama>.js`, bertanda `@generated wudysoft-api`) — bisa diedit seperti plugin lain:

```
.nano-banana kucing lucu --v 56 --style anime     # versi API lewat --v
.nano-banana --v list                             # daftar versi + param
.dracinema search --query cinta                   # action pertama = kata awal
```

Perbarui setelah API berubah: `npm i && npm run gen:api <folder pages/api> && npm run gen:api-plugins`. Di plugin sendiri: `const f = ctx.flags({ v: 65, hd: false })`.

## Situs publik (docs, playground, paste)

| Alamat                       | Fungsi                                                    |
| ---------------------------- | --------------------------------------------------------- |
| `/docs`, `/docs/<path>`      | Katalog API seperti folder/file (grid/daftar, pagination) |
| `/playground?path=ai/acepal` | Coba endpoint (jalankan butuh login)                      |
| `/paste`, `/p/<kode>`        | Berbagi kode (buat butuh login, lihat publik)             |
| `/og/*.png`                  | Gambar pratinjau tautan per halaman                       |
