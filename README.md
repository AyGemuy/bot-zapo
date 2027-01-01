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
- Template **siap pakai** (76): `.setmenu template` → kelompok → template, atau langsung `.setmenu siap` → pilih jenis pesan → pilih cara memilih. Tiap jenis pesan (produk, gambar, video/GIF, dokumen, lokasi, legacy, offer, A2UI, tanpa header) punya 8 varian: daftar/tombol × isi di footer/body × mendatar/menurun × offer aktif/mati. Poll, teks, carousel, dan rich punya paket sendiri. Total 160 template, tidak ada yang kembar.
- Perintah mentah tetap jalan: `.setmenu paket siap-gambar-daftar`, `.setmenu template siap dokumen`, `.setmenu template modern`.
- Status modul modern: `.modul` (similarity, chokidar, driver SQLite, Turso) — sama dengan kartu *Modul modern* di dashboard › Tampilan.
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

## Satu setelan untuk semua proteksi (`.setgroup` + `.setbot proteksi`)

Tidak ada plugin proteksi terpisah. Semua anti ada di dua pintu yang sudah ada:

```text
.setgroup            panel grup: 12 anti + 9 otomasi, satu tombol untuk semuanya
.setgroup antivirtex on        nyalakan anti untuk grup ini
.setgroup max 8                ambang tagall (jumlah tag)
.setgroup ratio 0.4            ambang tagall (bagian member, 0.1–1)
.setgroup level longgar        mode virtex: ketat | longgar
.setgroup uji ৭৭৭৭৭৭৭৭         coba deteksi tanpa menghapus apa pun
.setgroup antilink add|del|list  daftar domain/kata kunci tambahan

.setbot proteksi               panel bawaan untuk SEMUA grup (owner)
.setbot proteksi antivirtex on nyalakan bawaan global
.setbot proteksi antivirtex hapus   kembalikan ke nilai bawaan kode
.setbot antivirtex on          dari chat pribadi = bawaan global; di grup = grup itu
```

Urutan yang dipakai handler: setelan grup → bawaan global (`app.db.bot.protect`) → nilai kode.
Grup yang sudah punya setelan sendiri selalu menang. Daftar 12 anti ada di `ANTI` pada
`src/core/protect.js` dan dipakai bersama oleh `.setgroup`, `.setbot`, handler, plugin auto
(stiker/video/audio/gambar/NSFW/view-once), dan dashboard.

```text
antilink  antiviewonce  antitoxic  antibot  antisticker  antivideo
antiaudio antiimage     antinsfw   antitagall  antitagstory  antivirtex
```

Mesin deteksinya juga di `src/core/protect.js`: `virtex()` (skrip asing Bengali/Thai/Lao/Myanmar/
Khmer, pengulangan ekstrem, penanda bertumpuk, karakter tak terlihat, private use; mode ketat/longgar),
`tagallOf()` (jumlah tag, rasio peserta, @all/@everyone), `tagstory()` (groupStatusMentionMessage,
termasuk di dalam pembungkus ephemeral/view once/device sent). Admin dan owner tidak terkena; bot
menghapus pesan bila sudah admin, kalau belum hanya memberi peringatan dengan jeda 60 detik.

`.protect` masih bisa dipakai sebagai nama lain `.setgroup`, jadi kebiasaan lama tidak patah.

## Sider dan list online

```text
.getsider             sider grup ini: peserta, admin, pembuat, mode kirim, pesan sementara, tanggal dibuat
.getsider <link>      sider grup dari link undangan, tanpa harus ikut bergabung
.getsider --admin     hanya daftar admin        .getsider --json   metadata asli (untuk disalin)
.listonline           presence realtime: berlangganan, tunggu sebentar, keluar lebih awal bila semua menjawab
.listonline --semua   tampilkan juga yang offline     .listonline --tunggu 6   batas tunggu (detik)
```

Gerbang akses plugin (khusus grup / khusus admin / khusus owner) bisa diaudit ulang:

```text
npm run audit:gate            laporan plugin yang memeriksa sendiri tapi belum punya flag
npm run audit:gate -- --write pasang flag group/admin/botAdmin/owner
```

### Penamaan template

Blok HTML pertama memakai nama polos (`rpg/quest.html`), blok kedua dan seterusnya memakai akhiran
`-2`, `-3`, … (`game/bingo-2.html`, `info/cuaca-3.html`). Nama lama berakhiran `-1` masih dilayani lewat
`resolve()` di `data/html/index.js`, jadi template buatan sendiri tidak perlu diganti. Bila
`npm run html:extract` melaporkan "Nama berakhiran -1", berarti ada berkas yang perlu dinamai ulang.

## Tampilan HTML di data/html/ (bisa diedit)

Semua HTML yang dulu tertanam di dalam plugin sekarang jadi berkas sendiri di `data/html/`, dan
`data/html/index.js` adalah pemuatnya. Daftar berkas dibaca otomatis (rekursif), jadi menambah atau
menghapus `.html` langsung terpakai — tidak ada daftar manual yang perlu diperbarui.

```text
data/html/
  index.js            pemuat: list · has · read · render · save · remove · reload · info
  rich/card.html      kartu rich (dipakai .sc html, .airich html, htmlCard)
  game/*.html         papan game (bingo, monopoli, werewolf, …)
  rpg/*.html          kartu RPG (fish, pet, tower, quest, …)
  info/ search/ tools/ owner/ render/ lain/   sisa tampilan lain
```

Dua gaya template didukung dan dipilih otomatis dari isi berkas:

```text
{{judul}}  {{#if judul}}…{{/if}}   mustache ringan, nilai otomatis di-escape (aman untuk teks pengguna)
${judul}   ${daftar.map(x => …)}   template JS, dipakai papan game & kartu RPG
```

Contoh pakai di plugin:

```js
import { render as htmlFile } from "@data/html/index.js";
const html = htmlFile("rich/card", { title: "Halo", text: "isi kartu" });
```

Alat bantunya:

```text
.html                     ringkasan per folder + tombol
.html list rpg            daftar berkas satu folder
.html lihat rich/card     isi berkas (blok kode siap salin)
.html simpan rich/card    balas kode HTML-nya → tersimpan, langsung dipakai
.html uji game/bingo-1    cek render dengan nilai contoh
.html cari gradient       cari kata di semua berkas
.html hapus <nama>        hapus berkas
.html muat                baca ulang semua berkas dari disk
```

Dashboard: kartu **Tampilan HTML** di halaman Tampilan (daftar, pencarian, editor + simpan),
API `GET /api/html`, `GET /api/html/:name`, `POST /api/html`. Menarik ulang HTML dari plugin:
`npm run html:extract -- --write --uji`.

## Standar penulisan teks (berlaku untuk semua plugin)

`src/ui/text-standard.js` menegakkan satu aturan penulisan pada **setiap** teks keluar — balasan plugin,
caption, pesan sistem, dan teks cadangan kartu rich. Dipasang otomatis lewat `polish()` di
`src/ui/tidy-text.js`, jadi tidak perlu menyunting plugin satu per satu.

```text
spasi    satu spasi setelah tanda baca, tanpa spasi sebelum , ; ! ? , tanpa spasi berlebih
tab      kolom "Label : nilai" rata dalam satu blok (padding spasi, bukan tab asli)
titik    pemisah " · " seragam; butir "▸", sub-butir "◦" menjorok dua spasi
backtick perintah `.menu` dan nilai teknis (2.1.0, 42 ms, repo/x, 12) jadi `monospace`
tebal    label kolom *tebal*; baris tebal sendiri jadi judul "–  *J U D U L*"
miring   keterangan pendek _miring_
```

Bantuannya untuk plugin: `kvBlock(rows)` (kolom rata), `bullets(items)`, `section(title)`, `dots(parts)`,
`note(text)`, `mono(value)`, dan `standardize(text)` untuk teks bebas.

```text
.sintaks              status + tombol hidup/mati
.sintaks uji          contoh kolom, butir, dan backtick
.sintaks mati         kirim teks apa adanya (perapian dasar tetap jalan)
```

Judul tabel pada cadangan teks kartu rich (`specToText`) kini jadi judul bagian, kolomnya disejajarkan,
blok kode berpagar benar (```` ```bash ````), dan tautan memakai butir — jadi `.sc`, `.ping`, `.runtime`,
`.modul`, dan semua plugin rich tampil dengan spasi/tab yang sama. Matikan global: `config.textStandard=false`.

## Sinkron API otomatis (tanpa data manual)

Tidak ada lagi `api-spec.json` atau `chat-specs.json` yang harus dibuat ulang. Bot mengambil sendiri
spesifikasi API dari server saat berjalan:

1. `GET /api/routes` → seluruh rute beserta parameter dan mana yang wajib (satu permintaan, ±400 KB).
2. `GET /api/openapi?index=1` → kategori dan nama tiap keluarga endpoint (untuk menu & label).
3. Hasilnya di-cache di `src/storage/data/api-spec-auto.json` dan disegarkan tiap 12 jam di latar belakang.
4. `src/api/api-learn.js` mencatat hasil panggilan sungguhan: versi yang menjawab, versi 404/410 yang
   tidak dicoba lagi, nama parameter yang diminta server, dan keluarga yang ternyata obrolan AI.
   Disimpan di `src/storage/data/api-learned.json`, jadi pengetahuan bertahan setelah restart.

Artinya: endpoint baru di server langsung bisa dipakai tanpa generate ulang, versi yang mati berhenti
dicoba sendiri, dan AI obrolan dikenali dari plugin (bukan dari daftar manual).

Perintah di chat:

```text
.apisync status                 kondisi sinkron + hasil belajar
.apisync cari spotify           cari endpoint (tombol pilih)
.apisync segarkan               ambil ulang dari server sekarang
.apisync uji download/spotify   versi mana yang hidup
.apisync lupa [keluarga]        hapus hasil belajar
.apisync <keluarga> <argumen>   jalankan endpoint mana pun
```

Keluarga endpoint yang belum punya berkas plugin otomatis terdaftar sebagai perintah (mis. `.ythub`,
`.realy2mate`, `.ai-bg`) lewat `src/plugins/auto/api-auto.js` + `dynamic()` pada `src/core/loader.js`.
Kategori yang padat (ai/gpt/nsfw) tidak dicantumkan di menu, tapi tetap bisa dipanggil.

Di luar bot:

```bash
npm run sync:api              # isi cache tanpa menyalakan bot
npm run sync:api -- --uji     # sekalian uji keluarga yang punya contoh tautan
npm run tes:downloader        # uji tiap versi downloader hidup-hidup (--write simpan hasilnya)
```

Generator offline (`scripts/gen-api-spec.mjs`, `gen-api-catalog.mjs`, `gen-api-plugins.mjs`) masih ada
untuk membuat berkas plugin dari kode API (`glass-next`), tapi itu opsional: runtime tidak bergantung
pada berkas hasil generate mana pun.

## Builder pesan

Semua pembangun pesan ada di `src/client/builders/` dan bisa diimpor lewat satu pintu:

```js
import { MB } from "@/client/builders/index.js";

await MB.sendRich(sock, jid, { title: "Halo", markdown: "# Tes", suggestions: ["ping"] });
await MB.sendA2UI(sock, jid, MB.a2uiSurface([MB.a2uiCard(MB.a2uiColumn([MB.a2uiText("Hai")]))]));
const v3 = new MB.ButtonV3(sock).addReply("Menu", ".menu");
```

| Builder | Berkas | Kegunaan |
| --- | --- | --- |
| `Button`, `ButtonV2` | `client/msg-builder.js` | tombol nativeFlow + media header |
| `ButtonV3` | `builders/ButtonV3.js` | templateMessage generasi 1 (maks 3 tombol) |
| `Carousel`, `Poll` | `client/msg-builder.js` | kartu geser & poll |
| `AIRich` / `Rich` | `client/msg-builder.js`, `builders/rich.js` | rich card; `jap()` satu baris |
| `A2UI` | `ui/a2ui.js` | widget Bloks `im_a2ui` (semua komponen katalog) |
| `LiveMessage` | `builders/LiveMessage.js` | satu pesan yang mengedit dirinya (progres) |
| `Quorum` | `builders/Quorum.js` | voting grup dengan ambang & veto |
| `Digest` | `builders/Digest.js` | ringkasan kejadian per jam/hari |
| `airich-plain` | `builders/airich-plain.js` | jatuhkan rich card ke teks/interaktif |

`MB.version` = versi builder bot, `MB.parity` = versi `lib/Builders` acuan (involvex/baileys). Uji semuanya dari chat dengan `.builder` (owner), mis. `.builder a2ui`, `.builder live`, `.builder quorum`.

A2UI mendukung `Text, Image, Video, CheckBox, TextField, Button, Card, Modal, Column, Row, Divider, Slider, Switch, List, ProgressBar, Avatar, Badge, Spacer, Tabs, ChoicePicker, raw()`, plus `listCard()` untuk daftar produk. `build()` memvalidasi semua rujukan id, jadi salah wiring ditolak sebelum terkirim (`validate()`, `findOrphans()`, `assertValid()`).

## Jadibot (sub-bot)

Kelola dari chat atau dashboard web (`/jadibot`):

1. `.jadibot kelola` — pilih sub-bot, lihat rincian, tombol aksi.
2. `.jadibot status` — ringkasan total/online/offline/dijeda + batas.
3. `.jadibot jeda <nomor>` — hentikan tanpa menghapus sesi; tidak dipulihkan otomatis.
4. `.jadibot lajut <nomor>` — hidupkan lagi tanpa pairing ulang.
5. `.jadibot restart <nomor>` — mulai ulang sesi yang sama.
6. `.jadibot label <nomor> <teks>` — beri nama sub-bot.
7. `.jadibot log <nomor>` — riwayat sambung/putus/error terakhir.

Setelan di `src/core/config.js`:

```js
jadibot: {
  max: 10,             // batas jumlah sub-bot (0 = tanpa batas)
  autoRestore: true,   // pulihkan sesi yang tidak dijeda saat bot utama mulai
  restoreDelayMs: 3000 // jeda antar pemulihan
}
```

Status disimpan di `session/jadibot/registry.json` (`registeredAt`, `paused`, `label`), jadi sub-bot yang dijeda tetap dijeda setelah bot utama restart. Halaman web menampilkan angka ringkas, tabel (nomor, label, status, uptime, mode, platform), tombol mulai/stop/jeda/lanjut/restart/label/log/hapus, pencarian, dan log per sub-bot.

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

Status penyimpanan: `await db.status()` → `{ driver, sqlitePath, rows, dirty, turso: { configured, ok, latencyMs, replica, error } }` (dipakai `.modul` dan `/api/modules`).

### Modul modern

| Modul | Dipakai untuk | Tanpa modul |
| --- | --- | --- |
| `similarity` | skor Dice bigram untuk saran perintah `.dym` | Damerau-Levenshtein bawaan `src/helper/similarity.js` |
| `chokidar` | memuat ulang plugin saat berkas berubah | `fs.watch` bawaan Node (rekursif) |
| `better-sqlite3` | driver SQLite tercepat | `node:sqlite` bawaan Node ≥ 22.13 |
| `@libsql/client` | Turso (remote/replica) | SQLite lokal saja |

Semua modul opsional: bot tetap jalan bila salah satunya tidak terpasang, dan `.modul` menunjukkan mana yang aktif.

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
