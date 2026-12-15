# 📜 Catatan Teknis & Changelog

> Dokumen ini berisi detail teknis & riwayat perubahan lengkap. Untuk pengantar singkat, instalasi, dan fitur utama, lihat [README.md](../README.md) di root proyek.

Bot berjalan sepenuhnya di atas **zapo-js** (WhatsApp Web protocol, store SQLite). Paket Baileys dan fitur migrasi sesi sudah dihapus.
**Perintah, plugin, template `execute(sock, ctx, msg)`, dan objek `ctx` tidak berubah** — 405 plugin dimuat apa adanya.

## Cara pakai
```bash
npm install
# (opsional) bawa sesi lama TANPA scan ulang — jalankan saat bot mati:
npm start
```
Sesi baru disimpan di `session/zapo.sqlite` (jangan dihapus/dibagikan: berisi kunci perangkat).

## Bagaimana "template tetap sama" dicapai
`core/wa/` adalah lapisan yang menggantikan Baileys; semua `import ... from "@whiskeysockets/baileys"` kini menunjuk ke `core/wa/index.js`.

| File | Peran |
|---|---|
| `socket.js` | Objek `sock` bergaya Baileys di atas `WaClient` (±150 method: `sendMessage`, `relayMessage`, `groupMetadata`, `groupParticipantsUpdate`, `chatModify`, `profilePictureUrl`, privasi, newsletter, username, …) + store SQLite |
| `send.js` | Penerjemah konten Baileys → zapo (teks, media, react, delete, edit, forward, poll, kontak, lokasi, groupStatus, album, raw proto) |
| `events.js` | Event zapo → event Baileys (`messages.upsert/update/reaction`, `group-participants.update`, `groups.update`, `group.join-request`, `presence.update`, `call`, `connection.update`, …) |
| `messages.js` | `prepareWAMessageMedia`, `generateWAMessageFromContent`, `downloadContentFromMessage`, dll. |
| `proto.js` | Menambal `proto.*.fromObject/create/toObject` (tidak ada di proto zapo) |
| `jid.js`, `utils.js` | `jidDecode`, `jidNormalizedUser`, `generateMessageIDV2`, `getAggregateVotesInPollMessage`, … |

File inti yang disesuaikan: `index.js` (siklus koneksi/pairing/reconnect), `core/jadibot.js` (sesi `jadibot_<nomor>` di store yang sama + `session_jadibot/registry.json`),
`plugins/general/poll-res.js` (vote sudah didekripsi zapo), `plugins/general/edit-res.js` (edit didekripsi zapo), pembersih sesi (`zapo.sqlite` dilindungi dari penghapusan).

Hal yang perlu diketahui:
- zapo menyambung ulang **sendiri** setelah `515`; `index.js` tidak reconnect ganda (hanya jaring pengaman 9 detik).
- Tidak ada `creds.update`/`saveCreds` — kredensial otomatis tersimpan.
- Teks biasa terkirim sebagai `extendedTextMessage`, poll sebagai `pollCreationMessageV3`, view-once sebagai flag `viewOnce` pada media (cara zapo).
- Retry/`getMessage` ditangani zapo sendiri.

## Pembaruan: quote, poll, edit, API asli zapo, VoIP
- **Quote/reply**: dua penyebab diperbaiki — quote palsu (`metaQuoted/simpleQuoted`) tanpa `key.id` dulu dibuang, dan di grup participant LID yang dihapus `cleanQuotedForTarget` membuat quote asli tidak tampil. Kini `core/wa/send.js#buildQuote` melengkapi `id` & `participant` (dari `participantAlt/participantJid/participantLid`). Kegagalan kirim-dengan-quote kini dicatat di log (`[reply] kirim dengan quote gagal…`) alih-alih diam-diam.
- **Poll**: zapo hanya memberi nama opsi bila archive pesan aktif, jadi fasad menyimpan opsi poll sendiri (`session/poll-options.json`) dan mengubah hash vote → nama. Bug kedua: upsert mentah dan upsert sintetis memakai id sama sehingga ditolak lock anti-duplikat bot; upsert mentah vote terenkripsi kini ditahan.
- **Edit**: `messages.update` memakai `fromMe`/`participant` pengirim edit; edit pesan jadi perintah dieksekusi ulang dengan quote asli.
- **API asli zapo tetap bisa dipakai** (tanpa fasad): `sock.client.message.send(...)`, `sock.message.send(...)`, `sock.group.*`, `sock.chat.*`, `sock.profile.*`, `sock.privacy.*`, `sock.newsletter.*`, `sock.voip.*`, …; alias `sock.conn` / `sock.zapo` / `sock.wa` / `sock.client`; `sock.on('message', fn)` = event zapo asli (event Baileys tetap lewat `sock.ev`). Di plugin: `ctx.client`, `ctx.zapo`, `ctx.conn`; global `global.conn`, `global.zapoClient`.
- **VoIP berbasis tombol** (`@zapo-js/voip`; peer dep `libmlow-wasm-fork` + `@roamhq/wrtc`; ffmpeg untuk memutar file):
  - `.call` → panel dengan tombol **📞 Join Call** (bot menelepon penekan tombol) dan **❓ Bantuan**. Alias: `.joincall`.
  - `.call me` / `.call 628xxx` / `.call @tag`; balas audio/video + `.call me` untuk memutar audionya; opsi `auto`, `loop`, atau URL audio (video diputar sebagai audio saja).
  - Panel otomatis saat call: *Memanggil* [📴 Batalkan] → *Terhubung* [🔇 Mute/Unmute · 👍 React · 📴 Akhiri] → *Berakhir* [📞 Join Call Lagi].
  - Panggilan **masuk** (jika `global.bot.anticall` mati): owner menerima panel **✅ Jawab / ❌ Tolak** (+ **🔗 Join Call** untuk panggilan grup, juga saat panggilan grup terlewat). `global.bot.voipAutoAnswer = true` menjawab panggilan 1:1 otomatis. Perintah `.voipanswer/.voipreject/.voipjoin` khusus owner.
  - Kontrol teks tetap ada: `.voipend [force]`, `.voipsilent`, `.voipreact <emoji>`, `.voiplist`.

## Dashboard web (server live listen port)
Bot kini menjalankan server HTTP bawaan (tanpa framework) saat start: `Dashboard aktif di http://localhost:<port>`.
- **Port**: env `PORT` / `SERVER_PORT` (otomatis di panel hosting) → `config.web.port` → 3000. Host `0.0.0.0` (ubah dengan env `HOST`). Matikan dengan `WEB_ENABLED=false` atau `config.web.enabled=false`.
- **Login**: token dicetak di konsol saat boot (`Token login: …`) dan disimpan di `data/web-token.txt`; bisa ditetapkan lewat env `WEB_TOKEN`. Cookie `HttpOnly`+`SameSite=Strict`, pembatasan 8 percobaan/10 menit/IP, header CSP/X-Frame-Options, aksi tulis wajib header `X-Requested-With`. Letakkan di belakang HTTPS (reverse proxy) bila diakses lewat internet.
- `/health` (publik, tanpa data sensitif) untuk monitor uptime.

| Halaman | Fungsi |
|---|---|
| `/` Dashboard | status koneksi, akun, uptime, RAM, jumlah user/grup/perintah/jadibot, kirim pesan cepat, log terbaru |
| `/logs` Live Log | stream real-time (SSE), filter level, cari, jeda, unduh, bersihkan; warna ANSI; token/rahasia otomatis disamarkan |
| `/pairing` Sesi & Pairing | **QR login & pairing code dari browser**, reconnect, *logout & pairing ulang* (sesi dipindah ke cadangan) & cadangan |
| `/jadibot` | tambah (pairing code / QR), pantau, restart, stop, hapus sub-bot |
| `/commands` | semua perintah per kategori + pencarian |
| `/groups` | grup (live dari WhatsApp atau dari database) |
| `/users` | cari user, premium/banned, ban/unban |
| `/settings` | saklar runtime (anticall, voipAutoAnswer, autoRead, self, maintenance, …) disimpan di `data/runtime-settings.json` |

## Struktur state: `global.*` → `app.*`
`core/state.js` adalah sumber kebenaran tunggal: `app.config`, `app.db`, `app.runtime.*`, `app.jadibot.*`, `app.caches.*`, `app.stores.*`, `app.sessions.*`. Seluruh core, lib, server **dan 381 plugin (4.385 referensi)** sudah diganti ke `app.*` memakai `scripts/codemod-globals.mjs` (tervalidasi: sintaks, 405 plugin termuat, e2e edit/poll lulus). Nama `global.db`, `global.bot`, dst. tetap hidup sebagai alias getter/setter ke `app`, jadi plugin baru yang masih menulis `global.db` tidak patah. Untuk plugin baru: `import { app } from "../../core/state.js"`.

## Perbaikan: sesi hilang setelah call selesai
Penyebab yang ditemukan (bukan satu, tetapi rantai yang bisa menghapus sesi):
1. zapo bisa *logout sendiri* karena alasan internal (`syncd_failure`, `*_timeout`, `storage_quota_exceeded`, …) dan secara default **menghapus kredensial dari store**. Kini `logoutStoreClear` semua `false` — zapo tidak pernah menghapus store sendiri.
2. `index.js` menghapus seluruh folder `session/` untuk *setiap* kode 401. Kini hanya logout **permanen** (`stream_error_device_removed`, `force_logout`, `unknown_companion`, `primary_identity_key_change`, `invalid_adv_status`, `md_opt_out`, `account_locked`, `failure_not_authorized`) yang dianggap 401; logout internal → reconnect biasa. Itupun folder **dipindah** ke `session.removed-<waktu>` (bukan dihapus) sehingga bisa dipulihkan.
4. `cleanupSessionFiles` menghapus file berukuran 0 — termasuk `zapo.sqlite-wal/-shm` yang sah 0 byte. Kini dikecualikan, begitu juga di pembersih plugin `clear-session`/`jadibot` dan `autoFixGroupSession`.
Bukti: `npm run test:persist` (pairing → call → akhiri → logout internal → restart penuh → online lagi tanpa QR).

## Tidak didukung / sengaja dinonaktifkan
- **`spr` (Private Relay)**: memakai internal Signal Baileys yang tidak diekspos zapo.
- **`cfc`**: membangun riwayat grup berisi pesan buatan yang seolah dikirim anggota lain — tidak saya porting. Plugin tetap ada dan menjawab "tidak didukung".
- Tidak ada API zapo untuk: ubah foto **grup**, `sendImagePoll`, `reportSpam`, `createCallLink`, sebagian method newsletter langka (menghasilkan error jelas "belum didukung oleh zapo-js").
- `sock.airich()/poll()/payment()/order()/event()` (fitur opsional fork) tetap tidak ada; kode yang memakainya sudah dijaga `typeof`.

## Pengujian (tanpa WhatsApp sungguhan, memakai `@zapo-js/fake-server`)
- `npm run test:e2e` — menjalankan **`index.js` asli**: QR → pairing → online → perintah dari kontak palsu (`.ping`, `.menu`, `.owner`, `.userinfo` membalas; rich-response 12 KB & kutipan utuh).
- `E2E_EXTRA=1 npm run test:e2e .qtest` — termasuk edit-jadi-perintah dan vote poll (terenkripsi) yang memicu perintah.
- `npm test` — `api` (44), `persist` (8), `web` (30: auth/CSRF/SSE/QR/rate-limit/traversal), `web-ui` (33: tiap halaman di jsdom, tanpa error JS & anti-XSS).
- `node test/api.mjs` — 44 cek fasad (+ klasifikasi logout): semua bentuk `sendMessage`, event masuk, grup (metadata, promote, subject, pesan grup masuk).
- Sintaks 100% file lolos; seluruh 405 plugin termuat.

**Belum teruji** (batasan simulator / butuh akun nyata): koneksi ke server WhatsApp asli, penerimaan pesan oleh anggota grup, `groupFetchAllParticipating`, alur Jadibot end-to-end, newsletter, interactive/native-flow di aplikasi sungguhan, dan **audio VoIP sebenarnya** (di simulator panggilan hanya sampai terkirim; fake-server tidak menjawab/berdering — hanya wiring, mute, end, dan event masuk yang terverifikasi). Coba dulu dengan nomor cadangan.

## Keamanan — mohon tindak lanjuti
- `core/config.js` memuat **token Turso** dan zip yang Anda kirim memuat **`session/creds.json`** (kunci perangkat). Anggap keduanya bocor: rotasi token Turso dan, bila zip itu pernah dibagikan, logout perangkat dari WhatsApp lalu pair ulang.
- Fitur backup ke owner kini mengirim cadangan `zapo.sqlite` (isi kunci perangkat, setara `creds.json` dulu). Pertimbangkan mematikannya.

## Pembaruan: UI dashboard "Midnight Aurora · Liquid Glass" + login via pairing code
- **Tampilan** mengikuti sc Next.js (glass): header dock melayang, sidebar melengkung, bottom nav "beam" + tombol ⚡, kartu `.kc`, splash, pencarian `Ctrl/⌘+K`, panel tema (10 preset + saklar animasi/partikel/blob/gulir halus), bintang canvas.
- **Gerak**: Lenis (gulir halus) + GSAP/ScrollTrigger (kartu masuk bertahap, parallax blob, progres gulir, transisi halaman, magnetic/ripple). Library di `web/assets/vendor/` (tanpa CDN, patuh CSP). Hormati `prefers-reduced-motion`.
- **Halaman**: `/` Dashboard, `/stats` (grafik live memori/CPU/latensi/log), `/start` (= `/pairing`) Start & Pairing, `/logs`, `/jadibot`, `/commands`, `/groups`, `/users`, `/settings`.
- **Pairing code jadi prioritas** (QR hanya alternatif): tidak ada lagi pertanyaan yes/no. Nomor diambil dari `PAIRING_NUMBER` env → `config.pairing.number` → nomor tersimpan (`data/pairing-number.txt`, otomatis tersimpan saat pertama kali pairing) → tanya di konsol / isi di `/start`. Kode diperbarui otomatis tiap ±170 dtk (maks 5x). Paksa QR: `PAIRING_MODE=qr` atau `config.pairing.mode="qr"`.


## Pesan masuk & kirim semua jenis pesan
- **Log pesan masuk**: semua jenis pesan (teks, stiker, audio/voice note, gambar, video, dokumen, lokasi, kontak, poll, dll.) dicatat di Log dashboard dan konsol, bukan hanya perintah. Matikan lewat Pengaturan → `logMessages` atau `config.logMessages = false`.
- **Kirim tanpa filter**: kartu *Kirim pesan* di Dashboard & endpoint `POST /api/send` mendukung `auto | text | image | video | ptv | audio | voice | sticker | document | location | contact | poll | react | raw`. Media dari unggahan (`dataUrl`/`data` base64, maks ±34 MB) atau `url` http(s); `auto` mendeteksi tipe dari mimetype/ekstensi. Opsi: `viewOnce`, `gif`, `ptt`, `mentions`.
- **Login**: masukkan token dashboard, lalu pilih *Pairing code* (default) atau *QR* di halaman `/start`. `PAIRING_MODE=qr` memaksa QR.

## Cara pakai (3 perintah)
1. Isi nomor bot di `core/config.js` → `pairing.number` (mis. `"628123456789"`).
2. `npm install`
3. `npm run migrate` (sekali; memindahkan `data/database.json` lama ke SQLite — aman diulang, `--force` untuk menimpa)
4. `npm run start` — kode pairing otomatis tampil di console dan halaman `/start`; tidak ada pertanyaan di console.

## Database
- **Turso = sumber utama.** `app.db` (user, group, cmd, stats, …) disimpan per-baris di Turso (tabel `rows(col,id,value)`; hanya baris yang berubah yang dikirim). Kredensial: `config.turso {url, token}` (atau env `TURSO_URL`/`TURSO_TOKEN`; `turso.enabled=false` = lokal saja).
- **Fallback lokal:** setiap tulis juga masuk ke SQLite `data/database.sqlite`. Bila Turso tak terjangkau saat start, bot memakai data lokal; bila putus saat berjalan, tulis tetap aman di lokal dan dicoba ulang tiap 15 dtk. Perubahan offline ditandai (bertahan walau bot restart) dan otomatis disinkronkan ke Turso begitu tersambung (data lokal menang bila ada perubahan offline).
- Pertama kali Turso kosong, diisi dari snapshot Turso lama → SQLite lokal → `database.json`. `npm run migrate` mengimpor `database.json` ke SQLite lokal (`--force` untuk menimpa).
- Struktur `Map`/`Set`/fungsi/timer **tidak** disimpan di database — tetap di memori `app` (`app.caches`, `app.jadibot`, …).

## Sesi & pairing instan
- **Auto-deteksi sesi:** saat start bot membaca `session/zapo.sqlite`. Bila sesi ada → log `Sesi ditemukan (nomor)` dan langsung login tanpa pairing/QR. Bila belum ada → pairing otomatis memakai `pairing.number`.
- **Pairing langsung:** kode pairing diminta begitu koneksi tersambung (paralel dengan `connect()`), tidak menunggu QR/`pair-device` dari server. `auth_pairing_required` hanya jadi cadangan.

## Plugin `stickeraudio` (stiker bersuara) — `plugins/sticker/stickeraudio.js`
Versi zapo native: upload lewat `client.message.upload`, kirim lewat `client.message.send`. Proto zapo belum punya `StickerMessage.audioMessage`/FutureProof(134), jadi body ditulis sebagai byte mentah lewat satu hook `proto.Message.encode` yang hanya aktif untuk pesan bertanda `Symbol.for("wudysoft.saudio.builder")`. Alur: reply media visual dengan `.stickeraudio` (aktif 60 dtk) → reply VN/audio/video dengan `.stickeraudio` (atau `.stickeraudio auto` untuk suara asli video). Opsi: `Pack|Author`, `--crop`, `batal`. Butuh `ffmpeg`.

## Login dashboard (nomor bot) & auto-login
- Login memakai **nomor bot** (`core/config.js` → `pairing.number`, format bebas: `+62 812-…` boleh). Nomor yang sedang terhubung / tersimpan dari `/start` juga diterima. Token lama (`data/web-token.txt`) tetap berlaku sebagai cadangan.
- **Auto-login** bila sesi/nomor bot sudah dikenal: `web.autoLogin = "local"` (default; hanya localhost & jaringan privat), `true` (semua klien — hanya bila dashboard tidak terbuka ke internet), `false` (selalu minta nomor). Tombol *Keluar* membuka `/login?manual=1` supaya tidak langsung masuk lagi.

## Panggilan (call) tanpa logout
- Penolakan panggilan menunggu voip melacak panggilan sebelum `reject` (tanpa stanza mentah yang berisiko menutup stream); semua error ditelan.
- Disconnect 401 dalam 2 menit setelah aktivitas panggilan dianggap sementara: bot reconnect (maks. 4×) dan **sesi tidak dipindah/dihapus**.
- Plugin baru `.anticall on|off|block|unblock|status` (owner). `.voipend` kini aman terhadap error.

## Tampilan
- Sidebar & tombol ⚡ diperbaiki (sebelumnya hanya terlihat blur: panel tergeser oleh konflik transform CSS×GSAP, dan scrim menutupi dial). Stats punya kartu **Sistem** (database Turso/lokal, sesi, koneksi, anti-call, VoIP, login, runtime).

## Kustomisasi lewat dashboard

Menu **Kustomisasi** di sidebar (semua tersimpan di DB, key `custom`, berlaku tanpa restart):

- **Tampilan** (`/appearance`) — tambah/edit/hapus **tema** (gaya judul, kotak, bullet, kutipan, footer) dengan pratinjau; pilih tema aktif. Atur **menu**: mode `list` / `button` / `text`, template (`{greeting} {user} {name} {bot} {version} {prefix} {runtime} {categories} {commands} {limit} {level} {status} {footer} {date} {time}`), banner, kategori yang disembunyikan.
- **Event** (`/events`) — `welcome` / `leave` / `promote` / `demote`: aktif/mati, mode kartu+tombol atau teks, banyak varian (acak/pertama), kartu gambar, URL gambar, hingga 5 tombol. Placeholder: `{user} {name} {number} {group} {desc} {total} {admin} {date} {time} {bot}`. Pengaturan per-grup tetap berlaku.
- **Profil & privasi** (`/profile`) — nama WhatsApp, bio, foto profil, nama/footer bot, privasi (terakhir dilihat, foto, bio, online, centang biru, tambah grup, telepon, pesan) dan daftar blokir. Butuh bot terhubung (503 bila belum); nama/footer bot tidak.
- **Fitur** (`/features`) — saklar per kategori dan per perintah. Owner tetap bisa memakai fitur yang dimatikan.

## Struktur (zapo-native)

- `core/wa/` — lapisan zapo-native di atas `WaClient` (zapo-js): `sock.client` / `sock.zapo` memberi akses langsung ke API asli (`client.message.send`, `client.on("message")`, dst.); `sock.sendMessage`, `groupMetadata`, dll. dipertahankan agar ±405 plugin `execute(sock, ctx, msg)` tetap jalan. Tidak ada dependensi Baileys sama sekali.
- `core/group-notif.js` — template & pengiriman welcome/leave/promote/demote (dipakai `index.js`).
- `core/custom.js` — tema, event, menu, profil, fitur (dashboard).
- `data/db.js` — SQLite per-baris + mirror Turso. `server/` + `web/` — dashboard tanpa dependensi.
- Node ≥ 20 (`engines`); alias import `#core/*`, `#lib/*`, `#wa` tersedia di `package.json`. `npm run dev` memakai `node --watch-path` (tanpa nodemon).
- Di eval owner, variabel `Wa` (alias `zapo`) = modul `core/wa`; ctx memakai `isForeignBot` (sebelumnya `isBaileys`).

## Hemat RAM & disk

- Semua cache (`messages`, `avatar`, `group`, `presence`, `lidToPhone`, `phoneToLid`) memakai `BoundedMap` (batas jumlah + TTL, entri terlama dibuang otomatis); `jidPool` dibatasi 2000.
- File sementara `./tmp` dan `zapo-bot-media` lebih tua dari 30 menit dihapus tiap 5 menit.
- Log live dibatasi 1500 baris × 4000 karakter; SQLite: cache 4 MB, WAL dibatasi ±8 MB.
- `npm start` menjalankan Node dengan `--max-old-space-size=384 --expose-gc` (GC dipicu bila RSS > 300 MB). Naikkan angkanya di `package.json` bila bot dipakai di banyak grup.

## `ctx` modern (core/serialize.js)

- `ctx.quoted` dan `ctx.quoted.quoted` kini dibangun oleh **satu** builder (`describeQuoted` + `buildQuotedObj`), bukan dua blok kembar; alias lama (`fromMe/isFromMe`, `msgType/mtype/type`, `msg/media`, `text/body`, `fakeObj/vM`, `command/cmd`, `mentions/mentionedJid`) tetap ada.
- Helper baru: `ctx.replyImage/replyVideo/replyAudio/replyDocument/replySticker(src, …)` (URL, path, atau Buffer), `ctx.sendFile(src, fileName, caption)` (tipe ditebak dari ekstensi), `ctx.typing("composing"|"recording"|"paused")`, `ctx.markRead()`, `ctx.isPrivate`, `ctx.q` (= quoted atau pesan itu sendiri), dan `ctx.client` (WaClient zapo asli).
- Perbaikan: mengirim gambar/video biasa lewat `safeSendMessage` sebelumnya crash (anotasi musik dibuat dari `null`); kini anotasi hanya dibuat bila `music` diberikan.
- Tes: `npm run test:serialize`.

### stickeraudio — video otomatis
Reply/kirim **video atau PTV** dengan `.stickeraudio` → langsung jadi stiker bersuara memakai suara video itu sendiri (tanpa reply audio). Video tanpa track suara, atau dengan opsi `--mute`, memakai alur lama (simpan 60 detik, lalu reply audio). Foto/stiker tetap dua langkah. Tes: `npm run test:stickeraudio`.

## Reply / Quote: normal · fake · random

Dashboard › **Tampilan › Reply / Quote** (atau chat owner: `.setquote normal|fake|random`). Berlaku ke **semua** balasan bot yang mengutip pesan pengguna (`ctx.reply`, `sock.sendMessage(..., { quoted })`, plugin apa pun) lewat satu hook di lapisan kirim (`setQuoteResolver`).

- **normal** — mengutip pesan pengguna (perilaku lama). **fake** — mengutip pesan palsu dari salah satu preset aktif. **random** — acak antar preset (opsional ikut menyertakan reply normal).
- Preset fake: jenis `teks / kontak / lokasi / pesanan`, nama, nomor (kosong = nomor bot), isi. Placeholder `{name} {number} {text} {bot} {command} {date} {time}`. Bisa ditambah/diedit/dimatikan.
- Pesan milik bot sendiri dan kutipan lintas chat (forward) tidak diubah.

### Banner menu
Bawaan: menu dikirim sebagai **gambar header + tombol biasa** (`sendCta` dengan `image`), bukan kartu A2UI. Kartu A2UI tetap ada sebagai pilihan: Dashboard › Tampilan › Menu › *Gaya banner*. URL banner kustom, matikan banner, dan mode `list/button/text` tetap berlaku. Tes: `npm run test:menu`.

## Plugin `.versi`
`.versi` (tanpa input) menampilkan info zapo-js **yang sedang dipakai bot** (versi terpasang, lisensi, author, ukuran, waktu pasang, Node.js, dependensi/peer + versinya, paket `@zapo-js/*`, platform) plus status update dari npm. `.versi npm` = info lengkap registry npm: versi terpasang vs terbaru + status update, tanggal rilis, jumlah versi, dist-tags, lisensi, author/maintainer, ukuran & jumlah file, unduhan mingguan/bulanan, syarat Node.js (dicek terhadap Node bot), dependensi/peer deps beserta versi terpasang, rilis terbaru, tautan, dan paket `@zapo-js/*` yang terpasang. `.versi @zapo-js/voip` untuk paket lain, `--fresh` melewati cache 10 menit. Jika npm tak terjangkau, tampil versi terpasang saja. Tes: `npm run test:versi`.

## Tombol (button) yang mudah

**Di chat — plugin `.button`** (alias `.buatbutton`, `.btn`, `.cta`; ketik `.button` untuk bantuan). Satu tombol per baris, atau pisahkan dengan ` // `:
```
.button Mau lanjut? // footer: Wudysoft // Ya|.ya // Tidak|.tidak // url:Web|https://contoh.com
```
Jenis: `Teks|id` (balasan cepat), `url:Teks|https://…`, `copy:Teks|KODE`, `call:Teks|+62…`, `list:Judul|Seksi>Menu=.id~deskripsi,Menu2=.id2;Seksi2>…`. Opsi: `title:`, `footer:`, `image:` (URL), atau reply gambar/video/dokumen sebagai header. Maks 10 tombol; kesalahan format dijelaskan jelas.

**Di plugin — `ctx.buttons`**:
```js
await ctx.buttons("Pilih:", ["Ya|.ya", "Tidak|.tidak", "url:Web|https://x.id", "copy:Salin|KODE", "list:Menu|A>Satu=.a,Dua=.b"], { footer: "Wudysoft", image: url });
await ctx.buttons({ text: "Hai", buttons: [{ reply: "OK", id: ".ok" }, { url: "https://x.id", text: "Buka" }] });
```
`ctx.sendCta` / `ctx.sendButton` juga menerima string singkat tersebut. Bentuk lama (`[teks, param, tipe]`, `{name, buttonParamsJson}`) tetap berlaku. Kode: `core/buttons.js`. Tes: `npm run test:buttons`.

## Perbaikan data admin, metode kirim, tombol
- **Bot dianggap bukan admin** — penyebab: cache metadata grup basi (event promote/demote tidak membuang cache bila event dimatikan, cache disimpan ke disk, dan cek admin memakai cache). Kini cache dibuang pada setiap `group-participants.update`, dan sebelum menolak perintah `admin`/`botAdmin` bot mengambil metadata segar sekali (maks. 1×/5 dtk per grup) lalu menghitung ulang `ctx.isAdmin/isBotAdmin`.
- **sendMessage** kini memetakan semua tipe pesan native zapo-js: `pin/unpin` (durasi 24 jam bawaan), `keep/unkeep`, `event`, `pollVote`, `eventResponse`, `stickerPack` — selain teks/media/poll/reaksi/revoke/edit yang sudah ada. Helper: `ctx.pin()`, `ctx.unpin()`, `ctx.keep()`, `ctx.sendEvent()`.
- **Tombol kontekstual**: penolakan (owner/premium/belum daftar/grup/admin/bot bukan admin/limit/NSFW), fitur dimatikan, dan error perintah kini punya tombol sesuai konteks (Menu, Daftar, Cek Limit, Hubungi Owner, Cek Ulang, Coba Lagi). Balasan "cara pakai" dari plugin mana pun otomatis mendapat tombol **▶️ Coba Contoh** (dari `example` plugin) + Menu — kecuali plugin sudah punya tombol sendiri.
- **Ikon Wudysoft**: garis ring kini berjalan menyusuri kontur ikon (animasi `stroke-dashoffset`), bukan memutar kotak.

## Sapaan bot masuk grup, notifikasi tersambung, kestabilan sesi
- **Sapaan bot**: saat bot dimasukkan ke grup, terkirim satu sapaan (kartu + tombol Menu/Owner/Ping + pengingat jadikan admin). Template bisa diubah di dashboard → Events → "Sapaan bot (bot masuk grup)". Matikan per grup dengan `botjoin:false` di data grup; bot tidak lagi disapa sebagai "member baru".
- **Notifikasi tersambung ke owner**: kartu modern (status, nomor, uptime, RAM, Node, waktu) + tombol Menu/Ping/Versi, diikuti backup sesi .zip.
- **Sesi**: watchdog hanya bertindak bila bot pernah tersambung lalu putus ≥90 dtk (dulu bisa memicu reconnect beruntun saat pairing → "connect superseded"); reconnect tidak pernah berhenti bila `start()` gagal; log penutupan koneksi menyebut alasan jelas (kode 401/408/428/515, dst.); probe presence saat 10 menit sepi.

## Tema & font untuk semua plugin
- Dashboard › Tampilan › "Gaya Font & Sinkron Plugin": pilih font (bold, italic, mono, smallcaps, script, dll.) dan saklar sinkron tema. Tema baru: **Neoxr, Modern, Arrow, Royal, Tech** (plus Klasik/Minimal/Neon/Soft, bisa diduplikasi & diedit).
- Diterapkan terpusat di lapisan kirim (`core/style.js` + `setTextStyler`): pola `–  *JUDUL*` dan `┌│└  ◦` di 250+ plugin otomatis ikut tema; font tidak mengubah perintah, URL, mention, nomor panjang, blok kode. Lewati dengan `{ noStyle: true }`.
- Chat: `.setstyle tema neoxr` · `.setstyle font bold`. Fake/random quote: `.setquote` atau kartu Reply/Quote yang sama.

## Menu modern, log ringkas
- **Log**: `[ PLUGIN ] 411 berkas · 412 perintah · 34 kategori · 0.6s` (satu baris + progress bar; kegagalan dirinci di bawahnya, hot-reload satu baris pendek). Panel startup TTY punya spinner dan langkah Plugin; banner `[ BOOT ]` satu baris.
- **Menu/allmenu** memakai `core/menu.js` (satu mesin): header **gambar / dokumen / lokasi / offer / A2UI / tanpa**, mode daftar/tombol/teks, **tema & font khusus menu** (atau ikut global), gaya daftar perintah (pohon ┌│└ / ringkas / bullet), badge Ⓛ Ⓟ Ⓞ. Semua diatur di dashboard › Tampilan dengan **pratinjau langsung** (`POST /api/custom/menu/preview` memakai kode kirim yang sama, jadi WYSIWYG).

## Perintah dari edit, poll, dan media + caption
- **Edit pesan** → perintah dijalankan (teks maupun caption media). Edit yang teksnya sama tidak diulang; edit caption yang tak membawa kunci media meminjamnya dari pesan asli.
- **Poll**: `ctx.pollMenu("Judul", ["Label|.perintah", …])` — memilih opsi menjalankan perintah (opsi tanpa prefix yang berupa nama perintah ikut dieksekusi). Mode menu **Poll** di dashboard › Tampilan membuat `.menu` berupa poll kategori.
- **Media + caption** (`.s`, `.saudio`, dst., juga view-once & dokumen): `ctx.download()` kini mengutamakan media pada pesan itu sendiri (`ctx.hasOwnMedia`), baru media dari pesan yang di-reply.

## Game, render, kategori, memori, log kartu
- **Render HTML→gambar terpusat** `core/render.js` (59 plugin game/rpg/maker dulu menyalin fungsi yang sama): viewport + auto-fit (konten melebar otomatis diperkecil agar tidak keluar layar), maksimal 2 render serentak, satu keep-alive agent.
- **Respon game real** `core/game-feedback.js`: ✅ Benar · 🔥 *Dikit lagi* (typo/angka ±10%) · 🌡️ Hangat · ❌ Salah, ditambah bar kedekatan, arah petunjuk angka ("lebih besar/kecil"), nomor percobaan, dan hint huruf bertahap setelah 3x salah. Dipakai di tebakan, cak-lontong, lengkapi-kalimat, tebak-lagu, trivia, mathgame, family100.
- **Template tampilan plugin**: tema baru *Trending, Glass, Aurora, Cyber* (+ Neoxr/Modern/Arrow/Royal/Tech) dan **tema & font per kategori** (dashboard › Tampilan › Gaya Font). Konteks kategori dibawa lewat `AsyncLocalStorage` saat perintah dieksekusi.
- **Kategori auto-detect** `core/categories.js`: 34 nama kategori liar → 19 kanonik (alias, flag owner/group, folder, kata kunci). Audit: `node scripts/audit-categories.mjs`.
- **Memori**: modul berat dimuat malas (`core/lazy.js`): jimp, cheerio, yt-search, jszip, libsql; `moment-timezone` dibuang (Intl). RSS setelah memuat semua plugin 182 → 152 MB.
- **Log berkartu** `core/cards.js`: baris bertag jadi pill berwarna (dipangkas sesuai lebar terminal; warn/error dibungkus penuh), perintah masuk jadi kartu berbingkai yang lebar & panelnya mengikuti resize terminal; dashboard tetap mendapat satu baris ringkas.
- **Poll bergambar**: `ctx.sendPollImage(image, name, values, {commands, selectableCount, allowAddOption, hideParticipantName})` dan plugin `.pollimage Judul | opsi | Label>.perintah`. WhatsApp tidak punya header gambar pada poll, jadi gambar dikirim lalu poll di-reply ke gambar itu.

## Konsol modern berkartu (trending)
- **Startup**: banner logo bergradien → langkah *Init → Database → Plugin → Dashboard → Sesi → Pairing → Koneksi*, masing-masing dengan spinner, progress bar dan persen (Plugin memakai progres nyata `n/total`, lainnya perkiraan). Layar dibersihkan tiap langkah; setelah **tersambung** layar di-clear dan muncul kartu **READY** berisi bot, jumlah perintah/kategori, URL dashboard, runtime, RAM, waktu boot.
- **Log**: pill dengan *chip berlatar* (TAG, WARN/ERR) dan isi warn/error diberi latar tint; kartu perintah berbingkai; semuanya mengikuti lebar terminal (resize otomatis). Di pm2/docker (non-TTY) tetap teks polos.
- **Tema konsol**: Trending (default), Modern, Neon, Klasik, Monokrom — ganti di dashboard › Tampilan, `.setstyle console neon`, atau env `LOG_THEME`. `LOG_CLEAR=0` mematikan clear layar.

## Salin kode pairing di web, `.q` bertingkat, stiker durasi penuh
- **Kode pairing**: pil melayang di semua halaman dashboard (tombol salin + tautan ke `/start`), plus tombol "Salin kode" pada baris log `PAIRING CODE`.
- **`.q` bertingkat**: `serialize` kini membangun rantai `quoted.quoted.quoted…` (maks 6 level, fallback ke cache pesan via stanzaId). `.q` = level 1, `.q 2` = level 2, `.q all` = semua level.
- **Stiker / stikeraudio tanpa batas durasi**: tidak ada lagi `-t`/clamp; ukuran dijaga kompresi adaptif (fps → kualitas → resolusi) hingga ≤ ~900 KB, bukan pemotongan durasi. Video sangat panjang akan turun kualitas/ukurannya (batas WA ±1 MB untuk stiker animasi).

## CFC & sPR "full zapo", log konsol anti-"kelewat"
- **CFC (Custom Fake Chat)**: sekarang benar-benar jalan lewat API resmi zapo-js 1.12 `client.message.shareGroupHistory()` (sebelumnya nonaktif karena dikira butuh internal Signal yang tak diekspos — ternyata ada jalur resminya). `new CFC(sock).builder(groupJid)` → `.addText(text, {participant, timestamp, quoted})`, `.addImage(buffer, {...})` (upload media sungguhan ke CDN WA), `.addReaction(target, emoji, {...})` → `.send(groupJid, toJids)`. Batasan asli dari API-nya (bukan buatan kami): `toJids` harus anggota grup saat ini, dan akun pengirim perlu AB-prop `group_history_send` dari server WhatsApp — kalau tidak ada, server menolak.
- **sPR (Private Relay)**: dicek langsung di tipe zapo-js — tidak ada API publik untuk fanout grup yang hanya bisa didekripsi sebagian device (itu butuh reimplementasi internal Signal/sender-key yang tak bisa diuji di sini). Sebagai gantinya, `.spr` sekarang betulan mengirim pesan **privat 1:1 terenkripsi** ke target (`.spr @tag teks`/reply), plus notice tanpa isi ke grup. `.spr --exclude @tag teks` mengirim privat ke seluruh anggota grup KECUALI target yang disembunyikan.
- **Log konsol tidak lagi "kelewat"/terpotong di tengah kata**: akar masalahnya ketahuan — panel hosting (mis. NekoHost) sering melaporkan lebar kolom default (80) walau layar sungguhan jauh lebih sempit (HP), jadi baris log ditulis terlalu lebar lalu dipaksa wrap oleh panelnya sendiri di tengah kata/angka ("RAM 189 M" / "B"). Sekarang: lebar default dibuat konservatif bila kolom yang dilaporkan masih persis 80 (bisa dioverride lewat env `CONSOLE_WIDTH=<n>`), pembungkusan baris panjang (warn/error) memakai batas KATA bukan karakter, ANSI-aware clip menjaga warna tanpa pernah melebihi lebar, dan kartu "SIAP/READY" dipecah satu fakta per baris (bukan digabung "·") supaya tetap lengkap tanpa pernah terpotong.

## stickeraudio & sticker: video panjang + proses lebih cepat
- **Video panjang beneran didukung**: batas keras ffmpeg 60 detik yang lama (dipakai jalur `lib/exif.js` utk `.sticker`/`.s`) dulunya diam-diam MEMBUNUH proses untuk video yang butuh waktu decode lebih lama — sekarang jadi jaring pengaman longgar 10 menit (bisa diubah lewat env `FFMPEG_TIMEOUT_MS`), bukan batas durasi konten.
- **Lebih cepat utk video panjang**: sebelumnya tiap video (pendek atau panjang) selalu dicoba dari kualitas TERTINGGI dulu lalu turun bertahap kalau kebesaran — artinya video panjang bisa di-decode ulang sampai 7-8 kali penuh dari awal. Sekarang durasi video dicek lebih dulu (ffprobe) lalu konversi langsung mulai dari setelan fps/kualitas yang realistis untuk durasi itu, biasanya cukup 1-2 kali proses saja. Video pendek tetap dapat kualitas terbaik seperti biasa. Berlaku di `.stickeraudio`/`.saudio` maupun `.sticker`/`.s`.

## Log proses penuh per perintah + npm run beautify
- **Log proses lengkap (bukan cuma error)**: setiap perintah sekarang mencatat `[CMD] <nama> mulai · dari <nomor> di grup/pribadi`, lalu `[CMD] <nama> selesai · <durasi>ms` kalau sukses, atau `[CMD] <nama> gagal · <durasi>ms` + detail error kalau gagal (error detail lama tetap ada, cuma ditambah ringkasan ini). Matikan kalau terlalu ramai di grup sibuk: set `logCommands: false` di config atau env `LOG_COMMANDS=0`.
- **`npm run beautify`**: merapikan SEMUA file `.js`/`.mjs`/`.cjs` di proyek pakai Prettier (`.prettierrc.json`) — komentar tidak dihapus, titik-koma otomatis ditambahkan di akhir statement yang belum ada. `npm run beautify:check` kalau cuma mau lihat file mana yang belum rapi tanpa mengubahnya. `node_modules`, `session*`, `tmp`, `data`, `database` dikecualikan lewat `.prettierignore`.

## `.getscript`: ekspor source code siap-install + README dirombak
- **`.getscript`** (owner, alias `.getsc`): menjalankan `npm run beautify` lebih dulu, lalu mengemas seluruh source jadi `.zip` **tanpa** `node_modules`, sesi WhatsApp, atau file privat/runtime (`data/*.json`, `data/*.sqlite*`, `data/*.txt`) — tapi source asli di `data/` (mis. `db.js`) tetap ikut. Caption berisi cara pakai (`npm install` lalu `npm start`).
- **README dirombak**: `README.md` sekarang ringkas & modern (banner SVG, badge, daftar fitur, struktur proyek, tabel script/dashboard). Seluruh detail teknis & riwayat perubahan lama dipindah ke `docs/CHANGELOG.md` (file ini) — tidak ada yang dihapus, cuma dirapikan strukturnya.

## `eval` akses `app` langsung, fix lag stiker (ffmpeg), gabung stickeraudio ke `sticker` via `--audio`, auto-inject `app`/`db`/`simpleQuoted` ke `ctx`
- **`.eval`**: sudah lebih dulu mem-pass `app` (state aplikasi), `db` (= `app.db`), `Wa`/`zapo` (modul `core/wa`), `sock`/`ctx`/`msg` langsung sebagai variabel yang bisa dipakai di dalam kode yang dieval — dikonfirmasi & diverifikasi ulang pada pembaruan ini (lihat juga poin auto-inject `ctx` di bawah, yang kini jadi jalur akses tambahan yang sama untuk *seluruh* plugin, bukan cuma `.eval`).
- **Fix lag pembuatan stiker (root cause, bukan cuma gejala)**: `lib/exif.js#buildVideoFilters` dulu menjalankan filter mahal per-piksel (`geq` untuk mode `--circle`, `gblur` untuk `--blur`) **sebelum** downscale ke ukuran kanvas stiker (≤512px) — artinya filter itu jalan di resolusi sumber asli (mis. 1920×1080) dan diulang di setiap percobaan tangga kompresi video (sampai 8×). Urutan filter sekarang dibalik: geometri (fps/speed/rotate/flip) → **scale ke ukuran target dulu** → baru filter kosmetik/mask (gray/invert/sepia/blur/pixel/vignette/colorkey/circle) jalan di kanvas kecil yang sama dipakai tiap tangga kompresi. Ekspresi `geq` untuk mode `--circle` juga dioptimasi: pakai jarak kuadrat (tanpa `sqrt`/`hypot`) yang lebih murah per piksel. Hasilnya stiker (gambar maupun video, termasuk kombinasi `--circle --blur`) jauh lebih cepat dibuat tanpa mengurangi durasi (tidak ada pemotongan durasi, kompresi tetap adaptif lewat tangga seperti sebelumnya).
- **`.sticker`/`.s` + flag `--audio`**: gabungan fitur `stickeraudio` ke `sticker`, sesuai permintaan — tinggal tambah `--audio` (alias `--suara`/`--saudio`) di `.sticker`/`.s` untuk bikin stiker bersuara, tanpa perlu command terpisah. Video dengan suara → otomatis langsung jadi stiker bersuara (pakai suara videonya sendiri); foto/stiker/GIF → disimpan ke sesi 60 detik lalu reply audio/VN-nya (boleh cukup pakai `.sticker` biasa tanpa ulang flag selama sesi masih aktif — dideteksi otomatis). Semua logika aslinya (upload zapo native, hook encode FutureProof, dll.) tidak diduplikasi — `sticker.js` cuma delegasi ke `stickeraudio.js` yang sudah ada. Command `.stickeraudio`/`.saudio` lama **tetap ada & tetap berfungsi** (tidak dihapus), supaya tidak ada yang rusak buat yang sudah terbiasa pakai command lama.
- **Auto-inject `ctx.app` / `ctx.dbModule` / `ctx.saveDb()` / `ctx.simpleQuoted()`**: `core/handler.js` sekarang menyuntik 4 helper ini ke `ctx` (dan ke argumen ke-4 `extra`) tepat sebelum `execute()` plugin dipanggil — jadi plugin **baru** tidak wajib lagi `import { app } from "../../core/state.js"`, `import db from "../../data/db.js"`, atau `import { simpleQuoted } from "../../lib/quoted.js"` satu-satu di tiap file hanya untuk 3 hal yang sama. Cukup pakai `ctx.app`, `ctx.dbModule.write(ctx.app.db)` atau singkatnya `ctx.saveDb()`, dan `ctx.simpleQuoted()` (sudah otomatis fallback ke `msg` kalau gagal) langsung di dalam `execute(sock, ctx, msg)`.
  - **Penting — tidak menimpa konvensi lama**: `ctx.db` SUDAH lama dipakai sebagai alias `app.db` (data in-memory, dibaca banyak plugin seperti `group-join.js` lewat `ctx.db.group`) — modul persist dari `data/db.js` (yang punya method `.write()`) sengaja diberi nama berbeda (`ctx.dbModule`) supaya tidak bentrok/menimpa `ctx.db` yang sudah ada.
  - Import manual yang **sudah ada** di 400+ plugin lama **tidak dihapus/diubah paksa** (termasuk `sticker.js`, `stickeraudio.js`, `eval.js` sendiri — file-file itu juga dipanggil langsung oleh test otomatis tanpa lewat `handler.js`, jadi tetap butuh import sendiri sebagai fallback supaya test tetap jalan). Mekanisme ini murni jalur akses **tambahan** yang opsional dipakai di plugin baru/yang sedang diedit — tidak ada breaking change.
- Diverifikasi: `node --check` semua file yang diubah, `npm run beautify`, dan full `npm test` (unit + e2e) — tetap 0 gagal di seluruh suite setelah semua perubahan di atas.

## Kartu log perintah diperkaya: jenis pesan, hari, panjang teks, bot/user, & nomor urut total
- Kartu log konsol tiap perintah masuk (`core/handler.js`) sekarang nambah baris info berupa badge (label berlatar warna, pakai `badge()` dari `core/cards.js` yang sudah ada — ikut tema konsol aktif di dashboard): **jenis pesan** (Teks/Gambar/Video/Stiker/Audio/Dokumen/Poll/dll., dipetakan dari `ctx.msgType`), **panjang pesan** (jumlah karakter teks/command), **dikirim oleh BOT atau USER** (dari `ctx.fromMe`), dan **nomor urut total pesan** diproses sejak bot ini start (`#1`, `#2`, …; reset tiap restart — bukan statistik persisten, itu sudah ada terpisah di `app.db.stats`).
- Baris lokasi chat juga ditambah **nama hari** (format Indonesia, mis. "Rabu") di samping nama grup/Private Chat; jam sudah ada dari sebelumnya.
- Tidak ada perubahan pada logika pengiriman/eksekusi perintah — murni tambahan tampilan log, jadi tidak mempengaruhi command apa pun. Diverifikasi lewat `npm test` (tetap 0 gagal di seluruh suite, termasuk e2e yang memverifikasi bentuk kartu log).
- **Total Pesan dibuat PERSISTEN** (bukan cuma penghitung sesi): `app.db.totalMessages` (global, seluruh bot) dan `userData.totalMessages` (per-user, disimpan di `app.db.user[jid].totalMessages`) bertambah 1 tiap perintah diproses, lalu ditulis lewat `db.write(app.db)` — aman dipanggil tiap pesan karena `db.write` sudah di-debounce 250ms & hanya menulis baris yang berubah. Kartu log sekarang nampilin baris tambahan `Total Pesan [Global #N] [User #N]`, tetap benar walau bot di-restart.

## Kelola grup & member lengkap di dashboard web (edit nama/desk/foto, lihat member + pagination, kick/promote/demote), detail user + inventory, aksi premium/owner
- **Halaman Grup (`/groups`)**: tombol "Kelola" tiap baris buka modal berisi — edit **nama** & **deskripsi** grup (simpan langsung ke WhatsApp), **ganti/hapus foto grup** (sebelumnya `updateProfilePicture` di `core/wa/socket.js` melempar error "belum didukung zapo-js" untuk grup — ternyata `WaProfileCoordinator.setProfilePicture` zapo-js sebenarnya terima `targetJid` opsional persis untuk kasus ini, jadi sekarang didukung penuh), dan **daftar anggota lengkap dengan pencarian + pagination** (peran admin/superadmin ditampilkan, admin ditaruh di atas), plus aksi **kick**, **jadikan admin**, **turunkan admin** per anggota.
- **Halaman User (`/users`)**: tombol mata (👁) tiap baris buka modal **detail user lengkap** — level/EXP/limit/saldo/total pesan/status, dan **inventory RPG** (ores/crate/weapon/armor/dll., ditampilkan apa adanya karena strukturnya beda-beda per kategori). Dari modal ini juga bisa langsung **tambah premium** (preset +1 hari/+7 hari/+30 hari/permanen, atau cabut), **jadikan/cabut owner**, dan **ban/unban** — tanpa perlu command WhatsApp sama sekali. Filter daftar juga ditambah opsi "Owner".
- **"Jadikan owner" dari dashboard** pakai field `ownerAcces` per-user yang SUDAH lama dibaca `core/handler.js` saat cek `isOwner` (terpisah dari daftar owner statis `app.config.owner` yang hardcode di `core/config.js`) — jadi langsung berlaku tanpa restart bot, dan tidak menyentuh kode/config.
- API baru: `GET/POST /api/groups/:id` (info & update nama/desk), `POST /api/groups/:id/picture`, `GET /api/groups/:id/members` (pagination+cari), `POST /api/groups/:id/member-action` (kick/promote/demote), `GET /api/users/:id` (detail+inventory), serta `/api/users/:id/premium` dan `/api/users/:id/owner` di endpoint aksi yang sudah ada (`/api/users/:id/:action`).
- Status premium di API sekarang benar-benar mengecek kedaluwarsa (`expiredAt`), bukan cuma `status===true` — premium yang sudah lewat tanggal otomatis tidak lagi dihitung aktif di daftar/filter. Data lama tanpa `expiredAt` tetap dianggap aktif (kompatibel mundur).
- Body limit upload gambar (`readBody`) diperluas otomatis untuk semua route yang berakhiran `/picture` (sebelumnya cuma `/api/profile/picture` yang di-whitelist — foto grup sekarang ikut dapat limit 12 MB, bukan kepotong di 256 KB).
- Diverifikasi: `node --check` semua file diubah, `npm run beautify`, dan full `npm test` (unit + e2e, termasuk `test/web.mjs` yang langsung memukul endpoint `/api/users` & `/api/groups`) — tetap 0 gagal.

## Tema log konsol konsisten, watermark stiker ikut config, fitur kirim-sebagai-dokumen
- **Tema log konsol tidak lagi beda-beda di satu tampilan**: akar masalahnya — kartu log (`core()`/`card()` dari `core/cards.js`) sudah mengikuti tema konsol aktif lewat `paint()`, tapi beberapa baris TEKS DI DALAM kartu (nama pengirim, nama chat, nama command) dan beberapa baris log mandiri (`[CMD] ... mulai/selesai/gagal`, warning grup, error handler) masih pakai warna mentah dari `chalk` yang tidak ikut tema. Semua baris itu sekarang dipindah ke `paint()` sehingga warnanya genuinely ikut tema konsol yang dipilih di dashboard (`trending`/`modern`/`neon`/`classic`/`mono`), bukan statis. `import chalk` yang sudah tidak kepakai di `core/handler.js` juga dibersihkan.
- **Watermark/author stiker sekarang benar-benar ikut config**: `app.config.sticker.{packname,author}` sebelumnya adalah config yang DEAD (tidak pernah dibaca satu file pun) — padahal ini config yang secara semantik paling tepat untuk nama paket/author stiker (dibanding `app.config.name`/`app.config.author.name` yang generik, nama bot). Sekarang `sticker.js`, `stickeraudio.js`, `smeme.js`, `brat.js`, `brat-html.js` semua diurutkan agar mengutamakan `app.config.sticker.packname`/`app.config.sticker.author` lebih dulu sebelum fallback ke nama bot generik — ganti watermark stiker sekarang cukup edit 2 baris itu di `core/config.js`, tidak perlu grep banyak file.
- **Fitur baru `.fakedoc`** (alias `.fakedocument`/`.asdoc`/`.senddoc`/`.todoc`, kategori Tools): kirim media apa pun (upload langsung, reply media, atau URL) sebagai pesan **dokumen** WhatsApp dengan nama file & ekstensi bebas — termasuk gambar, yang otomatis dapat **thumbnail preview asli** (bukan ikon generik) lewat downscale ffmpeg ke 320px. Format: `.fakedoc nama-file.ext` atau `.fakedoc caption | nama-file.ext`. Demi keamanan, ekstensi yang menyerupai file executable (`.exe`, `.apk`, `.bat`, `.sh`, `.jar`, `.js`, dll.) **ditolak otomatis** — fitur ini murni untuk ganti nama/ekstensi tampilan dokumen, bukan alat penyamaran malware.
- Diverifikasi: `node --check` semua file yang diubah dan full `npm test` (tetap 0 gagal).

## Restrukturisasi folder (`src/`, `public/`) + rotasi token Turso
- **Struktur proyek dirombak** agar lebih rapi & standar: kode sumber (`core/`, `lib/`, `plugins/`, `server/`, `index.js`) sekarang semua ada di dalam `src/`. Folder `web/` (dashboard) diganti nama jadi `public/`. Folder `session/` (kunci perangkat WhatsApp), `scripts/` (migrate/codemod/audit), dan `data/` (database + file runtime) **tetap di root**, tidak dipindah — supaya data yang sudah berjalan tidak perlu dipindah/berisiko hilang saat update.
- Semua jalur import relatif yang melintasi batas folder (≈164 file yang mengimpor `data/db.js`, plus referensi ke `public/` di server dan ke `src/plugins` di pemuat plugin) disesuaikan otomatis mengikuti kedalaman foldernya masing-masing. `package.json` (`main`, `scripts.start`/`dev`/`migrate`, peta `"imports"` `#core`/`#lib`/`#wa`) dan seluruh `test/*.mjs` & `scripts/*.mjs` ikut diperbarui ke jalur baru.
- **Token Turso diperbarui** ke kredensial baru yang diberikan (URL tetap sama, token diganti). Token ini tersimpan di `src/core/config.js` — seperti sebelumnya, file config ini tetap ikut terbawa di dalam zip hasil `.getscript`/pengiriman (karena memang berisi pengaturan bot), jadi tolong simpan/bagikan zip ini dengan hati-hati karena berisi kredensial database aktif.
- Beberapa file test (`test/api.mjs`, `test/buttons.mjs`, `test/features.mjs`, `test/eval.mjs`, `test/stickeraudio.mjs`, `test/cfc.mjs`, `test/spr.mjs`, `test/cards.mjs`) sekaligus dirapikan dari dynamic `await import(...)` menjadi `import`/`import * as` statis di bagian atas file, untuk bagian yang path-nya sudah tetap (literal) dan tidak bergantung urutan `process.chdir()`/path runtime — file yang memang sengaja pakai `await import()` karena urutan `chdir` (mis. `test/web.mjs`, `test/serialize.mjs`, `test/menu.mjs`, `test/versi.mjs`, `test/e2e.mjs`) dibiarkan dinamis karena mengubahnya akan mengubah perilaku test.
- Diverifikasi menyeluruh: `node --check` di semua file yang dipindah/diubah, `npm run beautify`, dan full `npm test` (unit + e2e) — tetap 0 gagal di seluruh suite setelah restrukturisasi.
