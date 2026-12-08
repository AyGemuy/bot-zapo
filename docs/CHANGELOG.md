# 📜 Catatan Teknis & Changelog

## Compress, tanpa sharp, sourcecode & rvo
- **`sharp` & `@napi-rs/image` dihapus** → semua pengolahan gambar memakai ffmpeg yang sudah ada (tanpa dependensi native baru). Dekoder WebP animasi sendiri di `src/media/webp-frames.js`.
- **Modul kompres** `src/media/compress.js`: gambar (JPEG mjpeg-optimal dengan verifikasi PSNR ≥ 38 dB (JPEG ber-EXIF-rotasi dilewati), PNG lossless), video (x264 CRF 20), audio (FLAC untuk lossless, strip metadata untuk lossy). Hasil dipakai hanya bila ≥3% lebih kecil.
- Perintah `.compress` (reply media), `.compress status`, `.compress auto <image|video|audio> <on|off>`; config `compress` (auto-kompres saat kirim, default hanya gambar).
- `.sc` diperbaiki (crash `addCopyAction`): kini pakai `ctx.send.card`, repo via `app.config.repo`, cache 10 menit, fallback teks.
- `.rvo`: WhatsApp membuang mediaKey pada kutipan View Once, jadi kini diambil dari salinan asli di cache pesan bot (`app.caches.messages`), diunduh lalu dikirim ulang; pesan jelas bila tidak tersedia.

## ffmpeg dulu, gagal → fallback API

- `src/media/fallback-api.js`: `convertViaApi`, `fallbackOrThrow`, `withApiFallback` (konversi via MConverter API; butuh `api.wudysoft` di config).
- Fallback otomatis: video asli / HD / kompres (→ MP4), `toPTT` (→ OGG), `toMP3`, TTS rich, voice note ytmp3; stiker/WebP/GIF/MP4 sudah punya fallback Ezgif sejak sebelumnya.
- Efek audio (8D, filter), stiker bersuara, dan pipa VoIP tidak punya padanan API, jadi tetap hanya ffmpeg. Bila API ikut gagal, pesan error memuat penyebab ffmpeg dan API.

## Semua fitur ffmpeg satu jalur modern

- `fluent-ffmpeg` (tidak dirawat) dihapus; thumbnail video kini lewat `ffmpegBuffer` (stdin→stdout, tanpa berkas sementara).
- Helper baru di `src/media/ffmpeg.js`: `ffmpegBuffer`, `spawnFfmpeg`, `probeDuration`, `probeSize`, `ffmpegPathSync` — semua memakai biner otomatis (sistem / ffmpeg-static), antrean, dan timeout.
- Dipindahkan ke jalur ini: `exif.js` (stiker/webp, durasi), `stickeraudio`, `ttsrich`, `ytmp3` (sebelumnya perintah shell bertanda kutip), `dadu`, `brat-html`, `voip-video`, `msg-builder`.

## ffmpeg lancar, asli & cepat

- Biner otomatis: `FFMPEG_PATH`/`FFPROBE_PATH` → `ffmpeg`/`ffprobe` sistem → paket cadangan `ffmpeg-static` & `@ffprobe-installer/ffprobe` (optionalDependencies; terpasang otomatis bila ada jaringan).
- Encoder H.264 otomatis (`h264Args` / `runEncode`): GPU (NVENC, QSV, VideoToolbox) dipakai hanya bila lolos uji encode 1 frame, kalau tidak libx264; bila GPU gagal di tengah jalan, diulang di CPU. `FFMPEG_HW=off` mematikan GPU.
- Lancar & sesuai aslinya: PTS dibangkitkan ulang (`SMOOTH_INPUT`), frame-rate asli dipertahankan (`-fps_mode passthrough`, jumlah frame sama persis dengan sumber), audio `aresample=async=1:first_pts=0`, `-max_muxing_queue_size 1024`, skala genap `lanczos`, video H.264+AAC langsung disalin tanpa encode ulang.
- Cepat: preset `veryfast` untuk jalur cepat, thread dibagi per pekerjaan (`FFMPEG_JOBS`, `FFMPEG_THREADS`), antrean + prioritas CPU rendah. Semua konversi stiker→MP4, video HD/kompres/asli, brat video, dadu memakai jalur yang sama.

## Template bot modern & sinkron ke semua plugin

- Template balasan standar `src/ui/template.js`: `ctx.ok / fail / warn / info / usage / wait` (juga `ctx.send.ok`, dst.). Tiga gaya: `plain`, `modern` (bawaan), `card` (mengikuti tema: garis/bullet/huruf). Ganti sekali lewat `.settemplate <gaya>` dan semua plugin ikut.
- 1244 `ctx.reply("❌/✅/⚠️ …")` di 318 plugin diganti ke `ctx.fail / ok / warn` (isi pesan sama, ikon & bentuk kini diatur template).
- Template plugin baru: `docs/plugin-template.js` (format `execute({ ... })`, `#alias`, `ctx.send.*`, template balasan, `parseFlags`) + generator `.newplugin <nama> [kategori]` yang langsung termuat lewat hot-reload.

## Dashboard web modern

- `web/assets/dash.css` (dimuat di semua halaman): sidebar permanen di desktop (≥1024px) dengan grup Navigasi / Kelola / Kustomisasi / Sistem, topbar rata dengan breadcrumb, konten satu kolom maks. 1280px; di mobile tetap drawer + bottom nav.
- Kartu solid & tenang (tanpa blur berat, tanpa blob/bintang), judul halaman ber-garis pemisah, tajuk bagian (`.sec-title`), kartu KPI.
- Halaman Dashboard dibagi: Aksi cepat → Ringkasan (koneksi, uptime, memori, data) → Sistem (jadibot, mesin, web) → Kirim & pantau.
- Warna tetap mengikuti tema yang dipilih di Tema & Menu (CSS variable), termasuk mode terang.

## Impor namespace

- Impor bernama dari modul proyek dengan 2 nama atau lebih diubah jadi `import * as nama from "#..."` (102 impor di 71 file, 884 referensi, mis. `serialize.safeSendMessage(...)`, `wa.proto`). Impor satu nama (mis. `{ app }`, `{ parseFlags }`) dibiarkan.

## Tanpa `await import`, impor rapi di atas

- 12 `await import(...)` diganti impor statis di atas file (jimp, sharp, better-sqlite3, file-type, fluent-ffmpeg, @zapo-js/media-utils, store-sqlite, voip, messages.js, plugin q-html). Satu-satunya `import()` tersisa: pemuat plugin di `src/core/loader.js` (wajib dinamis untuk hot-reload).
- Urutan impor: modul bawaan Node → paket npm → impor proyek (`#alias`/relatif, urutan aslinya dijaga agar urutan evaluasi aman); konstanta/kode di bawahnya.
- `sharp` ditambahkan ke `dependencies` (sebelumnya dipakai tetapi tidak tercatat).

## Alias impor `@/` & `app` tanpa impor

- Alias path `@/` = folder `src/` (hook resolusi di `alias-hooks.js`, didaftarkan `alias.js` dari `index.js`): `@/core/*`, `@/db/*`, `@/media/*`, `@/render/*`, `@/client/*`, `@/ui/*`, `@/game/*`, `@/server/*`. Contoh: `import { parseFlags } from "@/core/flags.js"` (bukan `../../src/core/flags.js`). Skrip lain: `node --import ./alias.js <file>`.
- Plugin tidak lagi mengimpor `app` dari state.js. `app` dikirim ke `execute({ ..., app })` dan `before({ ..., app })`, dan juga tersedia sebagai `globalThis.app` (diset di `src/core/state.js`) untuk fungsi bantu di luar execute/before.

## Label tipe pesan otomatis

- `src/core/msgtype.js` → `msgTypeLabel(type, { upper })` membuat label dari nama proto tanpa daftar manual: `extendedTextMessage` → "Text Message", `imageMessage` → "Image Message", `videoMessage` → "Video Message". Dipakai kartu log handler dan log pesan masuk `app.js` (menggantikan `MSG_TYPE_LABEL` dan `MSG_LABELS`).

## Export di akhir, execute/before objek, gaya menu

- Semua `export function/const/class` di `src/**` dipindah ke satu blok `export { ... }` di akhir file (plugin tetap `export default`).
- Nama tetap `execute` dan `before`, keduanya berformat objek: `execute({ sock, ctx, msg, ... })` dan `before({ sock, ctx, msg, cmd, db, isOwner, isROwner, isPremium })`. Gaya posisi lama (`execute(sock, ctx, msg)`, `before(msg, {...})`) dan `run` tetap didukung.
- `sock.sendMessage(` di plugin → `ctx.send.to(` (safeSend, 844 pemanggilan); sisa 38 ada di fungsi bantu tanpa `ctx`.
- Gaya menu baru: `button`, `location.button`, `gif.button`, `image.button`, `image.list`, plus `contoh1` / `contoh2` (replika dua dump). Atur lewat `.setmenu <gaya>`, `.setmenu mode <..>`, `.setmenu header <..>` atau dashboard.

## Struktur modern, fungsi bernama, log berkolom

- Folder dirapikan ke `src/` per domain (core, client, render, media, db, game, ui, server); aset HTML ikut domainnya; `index.js` root tinggal bootstrap.
- 464 arrow function bernama → `function` (kode memakai `this` tetap; callback tetap arrow).
- `config.log`: banner dari config (tanpa logo manual, bisa dimatikan), layout log `table|tab|flat`, `indent`, `process`.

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

`core/wa/` adalah lapisan yang menggantikan Baileys; semua `import ... from "@whiskeysockets/baileys"` kini menunjuk ke `src/client/wa/src/app.js`.

| File                 | Peran                                                                                                                                                                                                                        |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `socket.js`          | Objek `sock` bergaya Baileys di atas `WaClient` (±150 method: `sendMessage`, `relayMessage`, `groupMetadata`, `groupParticipantsUpdate`, `chatModify`, `profilePictureUrl`, privasi, newsletter, username, …) + store SQLite |
| `send.js`            | Penerjemah konten Baileys → zapo (teks, media, react, delete, edit, forward, poll, kontak, lokasi, groupStatus, album, raw proto)                                                                                            |
| `events.js`          | Event zapo → event Baileys (`messages.upsert/update/reaction`, `group-participants.update`, `groups.update`, `group.join-request`, `presence.update`, `call`, `connection.update`, …)                                        |
| `messages.js`        | `prepareWAMessageMedia`, `generateWAMessageFromContent`, `downloadContentFromMessage`, dll.                                                                                                                                  |
| `proto.js`           | Menambal `proto.*.fromObject/create/toObject` (tidak ada di proto zapo)                                                                                                                                                      |
| `jid.js`, `utils.js` | `jidDecode`, `jidNormalizedUser`, `generateMessageIDV2`, `getAggregateVotesInPollMessage`, …                                                                                                                                 |

File inti yang disesuaikan: `src/app.js` (siklus koneksi/pairing/reconnect), `src/client/jadibot.js` (sesi `jadibot_<nomor>` di store yang sama + `session_jadibot/registry.json`),
`plugins/auto/poll-res.js` (vote sudah didekripsi zapo), `plugins/auto/edit-res.js` (edit didekripsi zapo), pembersih sesi (`zapo.sqlite` dilindungi dari penghapusan).

Hal yang perlu diketahui:

- zapo menyambung ulang **sendiri** setelah `515`; `src/app.js` tidak reconnect ganda (hanya jaring pengaman 9 detik).
- Tidak ada `creds.update`/`saveCreds` — kredensial otomatis tersimpan.
- Teks biasa terkirim sebagai `extendedTextMessage`, poll sebagai `pollCreationMessageV3`, view-once sebagai flag `viewOnce` pada media (cara zapo).
- Retry/`getMessage` ditangani zapo sendiri.

## Pembaruan: quote, poll, edit, API asli zapo, VoIP

- **Quote/reply**: dua penyebab diperbaiki — quote palsu (`metaQuoted/simpleQuoted`) tanpa `key.id` dulu dibuang, dan di grup participant LID yang dihapus `cleanQuotedForTarget` membuat quote asli tidak tampil. Kini `src/client/wa/send.js#buildQuote` melengkapi `id` & `participant` (dari `participantAlt/participantJid/participantLid`). Kegagalan kirim-dengan-quote kini dicatat di log (`[reply] kirim dengan quote gagal…`) alih-alih diam-diam.
- **Poll**: zapo hanya memberi nama opsi bila archive pesan aktif, jadi fasad menyimpan opsi poll sendiri (`session/poll-options.json`) dan mengubah hash vote → nama. Bug kedua: upsert mentah dan upsert sintetis memakai id sama sehingga ditolak lock anti-duplikat bot; upsert mentah vote terenkripsi kini ditahan.
- **Edit**: `messages.update` memakai `fromMe`/`participant` pengirim edit; edit pesan jadi perintah dieksekusi ulang dengan quote asli.
- **API asli zapo tetap bisa dipakai** (tanpa fasad): `sock.client.message.send(...)`, `sock.message.send(...)`, `sock.group.*`, `sock.chat.*`, `sock.profile.*`, `sock.privacy.*`, `sock.newsletter.*`, `sock.voip.*`, …; alias `sock.conn` / `sock.zapo` / `sock.wa` / `sock.client`; `sock.on('message', fn)` = event zapo asli (event Baileys tetap lewat `sock.ev`). Di plugin: `ctx.client`, `ctx.zapo`, `ctx.conn`; global `global.conn`, `global.zapoClient`.
- **VoIP berbasis tombol** (`@zapo-js/voip`; peer dep `libmlow-wasm-fork` + `@roamhq/wrtc`; ffmpeg untuk memutar file):
  - `.call` → panel dengan tombol **📞 Join Call** (bot menelepon penekan tombol) dan **❓ Bantuan**. Alias: `.joincall`.
  - `.call me` / `.call 628xxx` / `.call @tag`; balas audio/video + `.call me` untuk memutar audionya; opsi `auto`, `loop`, atau URL audio (video diputar sebagai audio saja).
  - Panel otomatis saat call: _Memanggil_ [📴 Batalkan] → _Terhubung_ [🔇 Mute/Unmute · 👍 React · 📴 Akhiri] → _Berakhir_ [📞 Join Call Lagi].
  - Panggilan **masuk** (jika `global.bot.anticall` mati): owner menerima panel **✅ Jawab / ❌ Tolak** (+ **🔗 Join Call** untuk panggilan grup, juga saat panggilan grup terlewat). `global.bot.voipAutoAnswer = true` menjawab panggilan 1:1 otomatis. Perintah `.voipanswer/.voipreject/.voipjoin` khusus owner.
  - Kontrol teks tetap ada: `.voipend [force]`, `.voipsilent`, `.voipreact <emoji>`, `.voiplist`.

## Dashboard web (server live listen port)

Bot kini menjalankan server HTTP bawaan (tanpa framework) saat start: `Dashboard aktif di http://localhost:<port>`.

- **Port**: env `PORT` / `SERVER_PORT` (otomatis di panel hosting) → `config.web.port` → 3000. Host `0.0.0.0` (ubah dengan env `HOST`). Matikan dengan `WEB_ENABLED=false` atau `config.web.enabled=false`.
- **Login**: token dicetak di konsol saat boot (`Token login: …`) dan disimpan di `data/web-token.txt`; bisa ditetapkan lewat env `WEB_TOKEN`. Cookie `HttpOnly`+`SameSite=Strict`, pembatasan 8 percobaan/10 menit/IP, header CSP/X-Frame-Options, aksi tulis wajib header `X-Requested-With`. Letakkan di belakang HTTPS (reverse proxy) bila diakses lewat internet.
- `/health` (publik, tanpa data sensitif) untuk monitor uptime.

| Halaman                   | Fungsi                                                                                                                             |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `/` Dashboard             | status koneksi, akun, uptime, RAM, jumlah user/grup/perintah/jadibot, kirim pesan cepat, log terbaru                               |
| `/logs` Live Log          | stream real-time (SSE), filter level, cari, jeda, unduh, bersihkan; warna ANSI; token/rahasia otomatis disamarkan                  |
| `/pairing` Sesi & Pairing | **QR login & pairing code dari browser**, reconnect, _logout & pairing ulang_ (sesi dipindah ke cadangan) & cadangan               |
| `/jadibot`                | tambah (pairing code / QR), pantau, restart, stop, hapus sub-bot                                                                   |
| `/commands`               | semua perintah per kategori + pencarian                                                                                            |
| `/groups`                 | grup (live dari WhatsApp atau database) + tombol **Kelola**: edit nama/deskripsi/foto, anggota berhalaman, kick / admin / turunkan |
| `/users`                  | cari user, filter premium/banned/owner; tombol **Info** (statistik + inventory) dan aksi ban / premium / owner                     |
| `/settings`               | saklar runtime (anticall, voipAutoAnswer, autoRead, self, maintenance, …) disimpan di `data/runtime-settings.json`                 |

## Struktur state: `global.*` → `app.*`

`src/core/state.js` adalah sumber kebenaran tunggal: `app.config`, `app.db`, `app.runtime.*`, `app.jadibot.*`, `app.caches.*`, `app.stores.*`, `app.sessions.*`. Seluruh core, lib, server **dan 381 plugin (4.385 referensi)** sudah diganti ke `app.*` memakai `scripts/codemod-globals.mjs` (tervalidasi: sintaks, 405 plugin termuat, e2e edit/poll lulus). Nama `global.db`, `global.bot`, dst. tetap hidup sebagai alias getter/setter ke `app`, jadi plugin baru yang masih menulis `global.db` tidak patah. Untuk plugin baru: `import { app } from "../../src/core/state.js"`.

## Perbaikan: sesi hilang setelah call selesai

Penyebab yang ditemukan (bukan satu, tetapi rantai yang bisa menghapus sesi):

1. zapo bisa _logout sendiri_ karena alasan internal (`syncd_failure`, `*_timeout`, `storage_quota_exceeded`, …) dan secara default **menghapus kredensial dari store**. Kini `logoutStoreClear` semua `false` — zapo tidak pernah menghapus store sendiri.
2. `src/app.js` menghapus seluruh folder `session/` untuk _setiap_ kode 401. Kini hanya logout **permanen** (`stream_error_device_removed`, `force_logout`, `unknown_companion`, `primary_identity_key_change`, `invalid_adv_status`, `md_opt_out`, `account_locked`, `failure_not_authorized`) yang dianggap 401; logout internal → reconnect biasa. Itupun folder **dipindah** ke `session.removed-<waktu>` (bukan dihapus) sehingga bisa dipulihkan.
3. `cleanupSessionFiles` menghapus file berukuran 0 — termasuk `zapo.sqlite-wal/-shm` yang sah 0 byte. Kini dikecualikan, begitu juga di pembersih plugin `clear-session`/`jadibot` dan `autoFixGroupSession`.
   Bukti: `npm run test:persist` (pairing → call → akhiri → logout internal → restart penuh → online lagi tanpa QR).

## Tidak didukung / sengaja dinonaktifkan

- **`spr` (Private Relay)**: memakai internal Signal Baileys yang tidak diekspos zapo.
- **`cfc`**: membangun riwayat grup berisi pesan buatan yang seolah dikirim anggota lain — tidak saya porting. Plugin tetap ada dan menjawab "tidak didukung".
- Tidak ada API zapo untuk: ubah foto **grup**, `sendImagePoll`, `reportSpam`, `createCallLink`, sebagian method newsletter langka (menghasilkan error jelas "belum didukung oleh zapo-js").
- `sock.airich()/poll()/payment()/order()/event()` (fitur opsional fork) tetap tidak ada; kode yang memakainya sudah dijaga `typeof`.

## Pengujian (tanpa WhatsApp sungguhan, memakai `@zapo-js/fake-server`)

- `npm run test:e2e` — menjalankan **`src/app.js` asli**: QR → pairing → online → perintah dari kontak palsu (`.ping`, `.menu`, `.owner`, `.userinfo` membalas; rich-response 12 KB & kutipan utuh).
- `E2E_EXTRA=1 npm run test:e2e .qtest` — termasuk edit-jadi-perintah dan vote poll (terenkripsi) yang memicu perintah.
- `npm test` — `api` (44), `persist` (8), `web` (30: auth/CSRF/SSE/QR/rate-limit/traversal), `web-ui` (33: tiap halaman di jsdom, tanpa error JS & anti-XSS).
- `node test/api.mjs` — 44 cek fasad (+ klasifikasi logout): semua bentuk `sendMessage`, event masuk, grup (metadata, promote, subject, pesan grup masuk).
- Sintaks 100% file lolos; seluruh 405 plugin termuat.

**Belum teruji** (batasan simulator / butuh akun nyata): koneksi ke server WhatsApp asli, penerimaan pesan oleh anggota grup, `groupFetchAllParticipating`, alur Jadibot end-to-end, newsletter, interactive/native-flow di aplikasi sungguhan, dan **audio VoIP sebenarnya** (di simulator panggilan hanya sampai terkirim; fake-server tidak menjawab/berdering — hanya wiring, mute, end, dan event masuk yang terverifikasi). Coba dulu dengan nomor cadangan.

## Keamanan — mohon tindak lanjuti

- `src/core/config.js` memuat **token Turso** dan zip yang Anda kirim memuat **`session/creds.json`** (kunci perangkat). Anggap keduanya bocor: rotasi token Turso dan, bila zip itu pernah dibagikan, logout perangkat dari WhatsApp lalu pair ulang.
- Fitur backup ke owner kini mengirim cadangan `zapo.sqlite` (isi kunci perangkat, setara `creds.json` dulu). Pertimbangkan mematikannya.

## Pembaruan: UI dashboard "Midnight Aurora · Liquid Glass" + login via pairing code

- **Tampilan** mengikuti sc Next.js (glass): header dock melayang, sidebar melengkung, bottom nav "beam" + tombol ⚡, kartu `.kc`, splash, pencarian `Ctrl/⌘+K`, panel tema (10 preset + saklar animasi/partikel/blob/gulir halus), bintang canvas.
- **Gerak**: Lenis (gulir halus) + GSAP/ScrollTrigger (kartu masuk bertahap, parallax blob, progres gulir, transisi halaman, magnetic/ripple). Library di `web/assets/vendor/` (tanpa CDN, patuh CSP). Hormati `prefers-reduced-motion`.
- **Halaman**: `/` Dashboard, `/stats` (grafik live memori/CPU/latensi/log), `/start` (= `/pairing`) Start & Pairing, `/logs`, `/jadibot`, `/commands`, `/groups`, `/users`, `/settings`.
- **Pairing code jadi prioritas** (QR hanya alternatif): tidak ada lagi pertanyaan yes/no. Nomor diambil dari `PAIRING_NUMBER` env → `config.pairing.number` → nomor tersimpan (`data/pairing-number.txt`, otomatis tersimpan saat pertama kali pairing) → tanya di konsol / isi di `/start`. Kode diperbarui otomatis tiap ±170 dtk (maks 5x). Paksa QR: `PAIRING_MODE=qr` atau `config.pairing.mode="qr"`.

## Pesan masuk & kirim semua jenis pesan

- **Log pesan masuk**: semua jenis pesan (teks, stiker, audio/voice note, gambar, video, dokumen, lokasi, kontak, poll, dll.) dicatat di Log dashboard dan konsol, bukan hanya perintah. Matikan lewat Pengaturan → `logMessages` atau `config.logMessages = false`.
- **Kirim tanpa filter**: kartu _Kirim pesan_ di Dashboard & endpoint `POST /api/send` mendukung `auto | text | image | video | ptv | audio | voice | sticker | document | location | contact | poll | react | raw`. Media dari unggahan (`dataUrl`/`data` base64, maks ±34 MB) atau `url` http(s); `auto` mendeteksi tipe dari mimetype/ekstensi. Opsi: `viewOnce`, `gif`, `ptt`, `mentions`.
- **Login**: masukkan token dashboard, lalu pilih _Pairing code_ (default) atau _QR_ di halaman `/start`. `PAIRING_MODE=qr` memaksa QR.

## Cara pakai (3 perintah)

1. Isi nomor bot di `src/core/config.js` → `pairing.number` (mis. `"628123456789"`).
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

- Login memakai **nomor bot** (`src/core/config.js` → `pairing.number`, format bebas: `+62 812-…` boleh). Nomor yang sedang terhubung / tersimpan dari `/start` juga diterima. Token lama (`data/web-token.txt`) tetap berlaku sebagai cadangan.
- **Auto-login** bila sesi/nomor bot sudah dikenal: `web.autoLogin = "local"` (default; hanya localhost & jaringan privat), `true` (semua klien — hanya bila dashboard tidak terbuka ke internet), `false` (selalu minta nomor). Tombol _Keluar_ membuka `/login?manual=1` supaya tidak langsung masuk lagi.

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
- `src/ui/group-notif.js` — template & pengiriman welcome/leave/promote/demote (dipakai `src/app.js`).
- `src/core/custom.js` — tema, event, menu, profil, fitur (dashboard).
- `src/db/src/app.js` — SQLite per-baris + mirror Turso. `server/` + `web/` — dashboard tanpa dependensi.
- Node ≥ 20 (`engines`); alias import `#core/*`, `#lib/*`, `#wa` tersedia di `package.json`. `npm run dev` memakai `node --watch-path` (tanpa nodemon).
- Di eval owner, variabel `Wa` (alias `zapo`) = modul `core/wa`; ctx memakai `isForeignBot` (sebelumnya `isBaileys`).

## Hemat RAM & disk

- Semua cache (`messages`, `avatar`, `group`, `presence`, `lidToPhone`, `phoneToLid`) memakai `BoundedMap` (batas jumlah + TTL, entri terlama dibuang otomatis); `jidPool` dibatasi 2000.
- File sementara `./tmp` dan `zapo-bot-media` lebih tua dari 30 menit dihapus tiap 5 menit.
- Log live dibatasi 1500 baris × 4000 karakter; SQLite: cache 4 MB, WAL dibatasi ±8 MB.
- `npm start` menjalankan Node dengan `--max-old-space-size=384 --expose-gc` (GC dipicu bila RSS > 300 MB). Naikkan angkanya di `package.json` bila bot dipakai di banyak grup.

## `ctx` modern (src/client/serialize.js)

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

Bawaan: menu dikirim sebagai **gambar header + tombol biasa** (`sendCta` dengan `image`), bukan kartu A2UI. Kartu A2UI tetap ada sebagai pilihan: Dashboard › Tampilan › Menu › _Gaya banner_. URL banner kustom, matikan banner, dan mode `list/button/text` tetap berlaku. Tes: `npm run test:menu`.

## Plugin `.versi`

`.versi` (tanpa input) menampilkan info zapo-js **yang sedang dipakai bot** (versi terpasang, lisensi, author, ukuran, waktu pasang, Node.js, dependensi/peer + versinya, paket `@zapo-js/*`, platform) plus status update dari npm. `.versi npm` = info lengkap registry npm: versi terpasang vs terbaru + status update, tanggal rilis, jumlah versi, dist-tags, lisensi, author/maintainer, ukuran & jumlah file, unduhan mingguan/bulanan, syarat Node.js (dicek terhadap Node bot), dependensi/peer deps beserta versi terpasang, rilis terbaru, tautan, dan paket `@zapo-js/*` yang terpasang. `.versi @zapo-js/voip` untuk paket lain, `--fresh` melewati cache 10 menit. Jika npm tak terjangkau, tampil versi terpasang saja. Tes: `npm run test:versi`.

## Tombol (button) yang mudah

**Di chat — plugin `.button`** (alias `.buatbutton`, `.btn`, `.cta`; ketik `.button` untuk bantuan). Satu tombol per baris, atau pisahkan dengan `//`:

```
.button Mau lanjut? // footer: Wudysoft // Ya|.ya // Tidak|.tidak // url:Web|https://contoh.com
```

Jenis: `Teks|id` (balasan cepat), `url:Teks|https://…`, `copy:Teks|KODE`, `call:Teks|+62…`, `list:Judul|Seksi>Menu=.id~deskripsi,Menu2=.id2;Seksi2>…`. Opsi: `title:`, `footer:`, `image:` (URL), atau reply gambar/video/dokumen sebagai header. Maks 10 tombol; kesalahan format dijelaskan jelas.

**Di plugin — `ctx.buttons`**:

```js
await ctx.buttons(
  "Pilih:",
  [
    "Ya|.ya",
    "Tidak|.tidak",
    "url:Web|https://x.id",
    "copy:Salin|KODE",
    "list:Menu|A>Satu=.a,Dua=.b"
  ],
  { footer: "Wudysoft", image: url }
);
await ctx.buttons({
  text: "Hai",
  buttons: [
    { reply: "OK", id: ".ok" },
    { url: "https://x.id", text: "Buka" }
  ]
});
```

`ctx.sendCta` / `ctx.sendButton` juga menerima string singkat tersebut. Bentuk lama (`[teks, param, tipe]`, `{name, buttonParamsJson}`) tetap berlaku. Kode: `src/ui/buttons.js`. Tes: `npm run test:buttons`.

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
- Diterapkan terpusat di lapisan kirim (`src/ui/style.js` + `setTextStyler`): pola `–  *JUDUL*` dan `┌│└  ◦` di 250+ plugin otomatis ikut tema; font tidak mengubah perintah, URL, mention, nomor panjang, blok kode. Lewati dengan `{ noStyle: true }`.
- Chat: `.setstyle tema neoxr` · `.setstyle font bold`. Fake/random quote: `.setquote` atau kartu Reply/Quote yang sama.

## Menu modern, log ringkas

- **Log**: `[ PLUGIN ] 411 berkas · 412 perintah · 34 kategori · 0.6s` (satu baris + progress bar; kegagalan dirinci di bawahnya, hot-reload satu baris pendek). Panel startup TTY punya spinner dan langkah Plugin; banner `[ BOOT ]` satu baris.
- **Menu/allmenu** memakai `src/ui/menu.js` (satu mesin): header **gambar / dokumen / lokasi / offer / A2UI / tanpa**, mode daftar/tombol/teks, **tema & font khusus menu** (atau ikut global), gaya daftar perintah (pohon ┌│└ / ringkas / bullet), badge Ⓛ Ⓟ Ⓞ. Semua diatur di dashboard › Tampilan dengan **pratinjau langsung** (`POST /api/custom/menu/preview` memakai kode kirim yang sama, jadi WYSIWYG).

## Perintah dari edit, poll, dan media + caption

- **Edit pesan** → perintah dijalankan (teks maupun caption media). Edit yang teksnya sama tidak diulang; edit caption yang tak membawa kunci media meminjamnya dari pesan asli.
- **Poll**: `ctx.pollMenu("Judul", ["Label|.perintah", …])` — memilih opsi menjalankan perintah (opsi tanpa prefix yang berupa nama perintah ikut dieksekusi). Mode menu **Poll** di dashboard › Tampilan membuat `.menu` berupa poll kategori.
- **Media + caption** (`.s`, `.saudio`, dst., juga view-once & dokumen): `ctx.download()` kini mengutamakan media pada pesan itu sendiri (`ctx.hasOwnMedia`), baru media dari pesan yang di-reply.

## Game, render, kategori, memori, log kartu

- **Render HTML→gambar terpusat** `src/render/src/app.js` (59 plugin game/rpg/maker dulu menyalin fungsi yang sama): viewport + auto-fit (konten melebar otomatis diperkecil agar tidak keluar layar), maksimal 2 render serentak, satu keep-alive agent.
- **Menu: layout lanjutan** (`src/ui/menu-layout.js`; `config.menu.layout` atau dashboard › Tampilan › Menu › _Layout lanjutan_): meniru menu interaktif “kaya” — header **video/GIF** (`header: "video"`, `gif`), **chip musik** di media header, isi menu di **footer** (body kosong), **banyak daftar pilihan terpisah** + tombol kosong, tombol **URL / balas-cepat / salin** bebas, baris kategori bertemplate (`{icon} {Name} {NAME} {count}`, ikon per kategori), **offer** (kode salin, kedaluwarsa/tanpa), **bottom-sheet** (divider), **tap-target**, **kutipan produk** palsu, `forwardingScore`/`isForwarded`/`expiration`. Dua preset siap pakai (_Contoh 1_ video+daftar, _Contoh 2_ gambar+musik+tombol URL) dari dropdown dashboard. Tombol dikirim apa adanya (`raw`) sehingga tidak digabung/dilipat. Tanpa layout, menu lama persis sama. Uji: `node test/menu.mjs`.
- **Indikator proses 3 metode** (`config.react` atau dashboard › Tampilan › _Reaksi & Loading_): `mode: "react"` (reaksi emoji), `"edit"` (satu pesan loading yang di-**edit**: tulisan + bar animasi, lalu dihapus / diubah / dibiarkan), `"off"` (tanpa reaksi sama sekali). Emoji per status: wait · success · error · warn · **info · deny · search · think · download** (plugin tetap menulis `ctx.react("⏳")`, dll. — dipetakan otomatis). Mode edit: 14 gaya bar (`block ▰▱`, `solid █░`, `dot ●○`, `green 🟩`, …) + `custom` (fill/empty), tulisan & template (`{icon} {text} {dots} {bar} {pct} {sec}`), teks per status (cari/pikir/unduh), interval (min 800 ms) & batas edit, `finish` per status. Dikirim/di-edit/dihapus lewat `client.message.send` zapo-js (`editKey` / revoke), sehingga tema + font ikut. Dashboard hanya menyimpan selisih dari config. Uji: `node test/react.mjs`.
- **Log tidak lagi dipotong**: baris panjang (info/ok/warn/error, kartu, panel startup) dibungkus ke bawah sesuai lebar layar pada batas kata, dengan warna terjaga (`wrapAnsi`); batas jumlah baris & `…` dihapus.
- **Struktur pesan otomatis** (`structureWaText`, aktif lewat penata tema; matikan: `config.structureText = false`): pesan polos pendek berawalan ❌ ⚠️ ✅ ℹ️ 🚫 atau daftar `Label: nilai` menjadi kartu standar (`– *J U D U L*` + `┌ │ └ ◦ *Label* : nilai`), mengikuti tema aktif. Teks panjang / yang sudah terstruktur tidak disentuh.
- **Render: redirect 301/302/307/308 diikuti manual**: POST ke endpoint html2img yang dibalas redirect (mis. normalisasi trailing-slash Next.js/Netlify atau pindah domain) kini mengikuti `Location` (relatif/absolut, maks 5 lompatan, metode + body dipertahankan) dan **mengingat alamat akhir** 10 menit agar render berikutnya langsung ke sana; alamat yang gagal dilupakan, loop/redirect tanpa `Location` dilaporkan jelas lalu fallback ke versi lain. Hedging kini sampai 3 permintaan paralel bila semua yang berjalan macet. `getRedirectCache()` untuk diagnosa.
- **Domain API satu config**: ubah `API_DOMAIN` di `src/core/config.js` (bawaan `wudysoft.my.id`; atau env `WUDYSOFT_API`) — boleh domain polos, `https://…/`, atau `*.netlify.app`; dinormalkan ke `https://host` (`src/render/api-base.js`) dan dipakai render html2img, menu, game ludo/catur, handler, dan seluruh plugin (`app.config.api.wudysoft`). Fallback `api.wudysoft.com` yang tersebar dihapus.
- **Tema berlaku di SEMUA plugin**: audit 413 plugin menemukan ±656 judul `– *JUDUL*` (satu spasi; termasuk kartu otomatis) yang tidak dikenali tema karena mesin hanya menerima dua spasi. Kini keduanya dikenali (satu spasi hanya bila berdiri sendiri satu baris, agar `– *Label* : nilai` tidak keliru jadi judul) dan dibakukan oleh penata teks. Rel/cabang pohon tanpa `◦` (`│`, `├ \`--opsi\``, `│ └ ket`) serta baris penutup kosong `└ ◦`juga mengikuti tema; blok kode ``` tidak disentuh. Hasil audit: nol sisa penanda klasik di 413 plugin pada tema Minimal; uji 12 tema di`test/polish.mjs`.
- **Engine render tercepat + fallback** (`src/render/src/app.js`): latensi tiap versi endpoint html2img (v1–v26) diukur (EMA) dan versi tercepat dipakai lebih dulu; bila lambat (>~2,5–7 dtk) versi berikutnya dijalankan paralel (hedging, pemenang pertama dipakai, sisanya dibatalkan); gagal beruntun → cooldown (diurutkan paling belakang, tidak dibuang). Batas total 40 dtk dan tidak pernah melempar eror. `plugins/tools/html2img.js` memakai mesin yang sama (`--v N` tetap dicoba dulu). Uji: `node test/render.mjs`.
- **Respon game real** `src/ui/game-feedback.js`: ✅ Benar · 🔥 _Dikit lagi_ (typo/angka ±10%) · 🌡️ Hangat · ❌ Salah, ditambah bar kedekatan, arah petunjuk angka ("lebih besar/kecil"), nomor percobaan, dan hint huruf bertahap setelah 3x salah. Dipakai di tebakan, cak-lontong, lengkapi-kalimat, tebak-lagu, trivia, mathgame, family100.
- **Template tampilan plugin**: tema baru _Trending, Glass, Aurora, Cyber_ (+ Neoxr/Modern/Arrow/Royal/Tech) dan **tema & font per kategori** (dashboard › Tampilan › Gaya Font). Konteks kategori dibawa lewat `AsyncLocalStorage` saat perintah dieksekusi.
- **Kategori auto-detect** `src/core/categories.js`: 34 nama kategori liar → 19 kanonik (alias, flag owner/group, folder, kata kunci). Audit: `node scripts/audit-categories.mjs`.
- **Memori**: modul berat dimuat malas (`src/core/util.js`): jimp, cheerio, yt-search, jszip, libsql; `moment-timezone` dibuang (Intl). RSS setelah memuat semua plugin 182 → 152 MB.
- **Log berkartu** `src/ui/cards.js`: baris bertag jadi pill berwarna (dipangkas sesuai lebar terminal; warn/error dibungkus penuh), perintah masuk jadi kartu berbingkai yang lebar & panelnya mengikuti resize terminal; dashboard tetap mendapat satu baris ringkas.
- **Poll bergambar**: `ctx.sendPollImage(image, name, values, {commands, selectableCount, allowAddOption, hideParticipantName})` dan plugin `.pollimage Judul | opsi | Label>.perintah`. WhatsApp tidak punya header gambar pada poll, jadi gambar dikirim lalu poll di-reply ke gambar itu.

## Konsol modern berkartu (trending)

- **Startup**: banner logo bergradien → langkah _Init → Database → Plugin → Dashboard → Sesi → Pairing → Koneksi_, masing-masing dengan spinner, progress bar dan persen (Plugin memakai progres nyata `n/total`, lainnya perkiraan). Layar dibersihkan tiap langkah; setelah **tersambung** layar di-clear dan muncul kartu **READY** berisi bot, jumlah perintah/kategori, URL dashboard, runtime, RAM, waktu boot.
- **Log**: pill dengan _chip berlatar_ (TAG, WARN/ERR) dan isi warn/error diberi latar tint; kartu perintah berbingkai; semuanya mengikuti lebar terminal (resize otomatis). Di pm2/docker (non-TTY) tetap teks polos.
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

- **Video panjang beneran didukung**: batas keras ffmpeg 60 detik yang lama (dipakai jalur `src/media/exif.js` utk `.sticker`/`.s`) dulunya diam-diam MEMBUNUH proses untuk video yang butuh waktu decode lebih lama — sekarang jadi jaring pengaman longgar 10 menit (bisa diubah lewat env `FFMPEG_TIMEOUT_MS`), bukan batas durasi konten.
- **Lebih cepat utk video panjang**: sebelumnya tiap video (pendek atau panjang) selalu dicoba dari kualitas TERTINGGI dulu lalu turun bertahap kalau kebesaran — artinya video panjang bisa di-decode ulang sampai 7-8 kali penuh dari awal. Sekarang durasi video dicek lebih dulu (ffprobe) lalu konversi langsung mulai dari setelan fps/kualitas yang realistis untuk durasi itu, biasanya cukup 1-2 kali proses saja. Video pendek tetap dapat kualitas terbaik seperti biasa. Berlaku di `.stickeraudio`/`.saudio` maupun `.sticker`/`.s`.

## Log proses penuh per perintah + npm run beautify

- **Log proses lengkap (bukan cuma error)**: setiap perintah sekarang mencatat `[CMD] <nama> mulai · dari <nomor> di grup/pribadi`, lalu `[CMD] <nama> selesai · <durasi>ms` kalau sukses, atau `[CMD] <nama> gagal · <durasi>ms` + detail error kalau gagal (error detail lama tetap ada, cuma ditambah ringkasan ini). Matikan kalau terlalu ramai di grup sibuk: set `logCommands: false` di config atau env `LOG_COMMANDS=0`.
- **`npm run beautify`**: merapikan SEMUA file `.js`/`.mjs`/`.cjs` di proyek pakai Prettier (`.prettierrc.json`) — komentar tidak dihapus, titik-koma otomatis ditambahkan di akhir statement yang belum ada. `npm run beautify:check` kalau cuma mau lihat file mana yang belum rapi tanpa mengubahnya. `node_modules`, `session*`, `tmp`, `data`, `database` dikecualikan lewat `.prettierignore`.

## `.getscript`: ekspor source code siap-install + README dirombak

- **`.getscript`** (owner, alias `.getsc`): menjalankan `npm run beautify` lebih dulu, lalu mengemas seluruh source jadi `.zip` **tanpa** `node_modules`, sesi WhatsApp, atau file privat/runtime (`data/*.json`, `data/*.sqlite*`, `data/*.txt`) — tapi source asli di `data/` (mis. `db.js`) tetap ikut. Caption berisi cara pakai (`npm install` lalu `npm start`).
- **README dirombak**: `README.md` sekarang ringkas & modern (banner SVG, badge, daftar fitur, struktur proyek, tabel script/dashboard). Seluruh detail teknis & riwayat perubahan lama dipindah ke `docs/CHANGELOG.md` (file ini) — tidak ada yang dihapus, cuma dirapikan strukturnya.

## `eval` akses `app` langsung, fix lag stiker (ffmpeg), gabung stickeraudio ke `sticker` via `--audio`, auto-inject `app`/`db`/`simpleQuoted` ke `ctx`

- **`.eval`**: sudah lebih dulu mem-pass `app` (state aplikasi), `db` (= `app.db`), `Wa`/`zapo` (modul `core/wa`), `sock`/`ctx`/`msg` langsung sebagai variabel yang bisa dipakai di dalam kode yang dieval — dikonfirmasi & diverifikasi ulang pada pembaruan ini (lihat juga poin auto-inject `ctx` di bawah, yang kini jadi jalur akses tambahan yang sama untuk _seluruh_ plugin, bukan cuma `.eval`).
- **Fix lag pembuatan stiker (root cause, bukan cuma gejala)**: `src/media/exif.js#buildVideoFilters` dulu menjalankan filter mahal per-piksel (`geq` untuk mode `--circle`, `gblur` untuk `--blur`) **sebelum** downscale ke ukuran kanvas stiker (≤512px) — artinya filter itu jalan di resolusi sumber asli (mis. 1920×1080) dan diulang di setiap percobaan tangga kompresi video (sampai 8×). Urutan filter sekarang dibalik: geometri (fps/speed/rotate/flip) → **scale ke ukuran target dulu** → baru filter kosmetik/mask (gray/invert/sepia/blur/pixel/vignette/colorkey/circle) jalan di kanvas kecil yang sama dipakai tiap tangga kompresi. Ekspresi `geq` untuk mode `--circle` juga dioptimasi: pakai jarak kuadrat (tanpa `sqrt`/`hypot`) yang lebih murah per piksel. Hasilnya stiker (gambar maupun video, termasuk kombinasi `--circle --blur`) jauh lebih cepat dibuat tanpa mengurangi durasi (tidak ada pemotongan durasi, kompresi tetap adaptif lewat tangga seperti sebelumnya).
- **`.sticker`/`.s` + flag `--audio`**: gabungan fitur `stickeraudio` ke `sticker`, sesuai permintaan — tinggal tambah `--audio` (alias `--suara`/`--saudio`) di `.sticker`/`.s` untuk bikin stiker bersuara, tanpa perlu command terpisah. Video dengan suara → otomatis langsung jadi stiker bersuara (pakai suara videonya sendiri); foto/stiker/GIF → disimpan ke sesi 60 detik lalu reply audio/VN-nya (boleh cukup pakai `.sticker` biasa tanpa ulang flag selama sesi masih aktif — dideteksi otomatis). Semua logika aslinya (upload zapo native, hook encode FutureProof, dll.) tidak diduplikasi — `sticker.js` cuma delegasi ke `stickeraudio.js` yang sudah ada. Command `.stickeraudio`/`.saudio` lama **tetap ada & tetap berfungsi** (tidak dihapus), supaya tidak ada yang rusak buat yang sudah terbiasa pakai command lama.
- **Auto-inject `ctx.app` / `ctx.dbModule` / `ctx.saveDb()` / `ctx.simpleQuoted()`**: `src/core/handler.js` sekarang menyuntik 4 helper ini ke `ctx` (dan ke argumen ke-4 `extra`) tepat sebelum `execute()` plugin dipanggil — jadi plugin **baru** tidak wajib lagi `import { app } from "../../src/core/state.js"`, `import db from "../../src/db/src/app.js"`, atau `import { simpleQuoted } from "../../src/media/quoted.js"` satu-satu di tiap file hanya untuk 3 hal yang sama. Cukup pakai `ctx.app`, `ctx.dbModule.write(ctx.app.db)` atau singkatnya `ctx.saveDb()`, dan `ctx.simpleQuoted()` (sudah otomatis fallback ke `msg` kalau gagal) langsung di dalam `execute(sock, ctx, msg)`.
  - **Penting — tidak menimpa konvensi lama**: `ctx.db` SUDAH lama dipakai sebagai alias `app.db` (data in-memory, dibaca banyak plugin seperti `group-join.js` lewat `ctx.db.group`) — modul persist dari `src/db/src/app.js` (yang punya method `.write()`) sengaja diberi nama berbeda (`ctx.dbModule`) supaya tidak bentrok/menimpa `ctx.db` yang sudah ada.
  - Import manual yang **sudah ada** di 400+ plugin lama **tidak dihapus/diubah paksa** (termasuk `sticker.js`, `stickeraudio.js`, `eval.js` sendiri — file-file itu juga dipanggil langsung oleh test otomatis tanpa lewat `handler.js`, jadi tetap butuh import sendiri sebagai fallback supaya test tetap jalan). Mekanisme ini murni jalur akses **tambahan** yang opsional dipakai di plugin baru/yang sedang diedit — tidak ada breaking change.
- Diverifikasi: `node --check` semua file yang diubah, `npm run beautify`, dan full `npm test` (unit + e2e) — tetap 0 gagal di seluruh suite setelah semua perubahan di atas.

## Kartu log perintah diperkaya: jenis pesan, hari, panjang teks, bot/user, & nomor urut total

- Kartu log konsol tiap perintah masuk (`src/core/handler.js`) sekarang nambah baris info berupa badge (label berlatar warna, pakai `badge()` dari `src/ui/cards.js` yang sudah ada — ikut tema konsol aktif di dashboard): **jenis pesan** (Teks/Gambar/Video/Stiker/Audio/Dokumen/Poll/dll., dipetakan dari `ctx.msgType`), **panjang pesan** (jumlah karakter teks/command), **dikirim oleh BOT atau USER** (dari `ctx.fromMe`), dan **nomor urut total pesan** diproses sejak bot ini start (`#1`, `#2`, …; reset tiap restart — bukan statistik persisten, itu sudah ada terpisah di `app.db.stats`).
- Baris lokasi chat juga ditambah **nama hari** (format Indonesia, mis. "Rabu") di samping nama grup/Private Chat; jam sudah ada dari sebelumnya.
- Tidak ada perubahan pada logika pengiriman/eksekusi perintah — murni tambahan tampilan log, jadi tidak mempengaruhi command apa pun. Diverifikasi lewat `npm test` (tetap 0 gagal di seluruh suite, termasuk e2e yang memverifikasi bentuk kartu log).
- **Total Pesan dibuat PERSISTEN** (bukan cuma penghitung sesi): `app.db.totalMessages` (global, seluruh bot) dan `userData.totalMessages` (per-user, disimpan di `app.db.user[jid].totalMessages`) bertambah 1 tiap perintah diproses, lalu ditulis lewat `db.write(app.db)` — aman dipanggil tiap pesan karena `db.write` sudah di-debounce 250ms & hanya menulis baris yang berubah. Kartu log sekarang nampilin baris tambahan `Total Pesan [Global #N] [User #N]`, tetap benar walau bot di-restart.

## Kelola grup & user dari dashboard

**Grup** (`/groups` → _Kelola_) — butuh bot terhubung:

- Info & edit: ubah nama (maks 100 karakter), deskripsi (maks 2048), ganti/hapus foto grup (dipotong persegi → JPEG 640×640). Hanya field yang berubah yang dikirim.
- Anggota: daftar berhalaman (15/halaman) dengan pencarian & filter admin; urut pembuat → admin → member. Aksi per anggota: **Info** (dialog user), **Admin / Turunkan**, **Kick**. Bot sendiri & pembuat grup tidak bisa di-kick/diubah; tombol nonaktif bila bot bukan admin.
- Anggota beralamat LID yang nomor aslinya belum diketahui ditandai `lid`.

**User** (`/users` → _Info_):

- Tab Info (level, EXP, limit, uang, HP/mana, ATK/DEF, premium, status ban, field tambahan), tab Inventory (item > 0, bisa tampilkan yang kosong), tab Aksi: **ban/unban** (dengan alasan), **premium** (`12jam`, `7hari`, `2minggu`, `3bulan`, `permanen`; diperpanjang dari sisa masa aktif; permanen tidak dipendekkan) dan **owner** (tambah/cabut; owner utama tidak bisa dicabut, owner tidak bisa di-ban).
- User yang belum pernah memakai bot tetap bisa di-ban / diberi premium / dijadikan owner (data dibuat otomatis).

**API baru** (semua butuh login + header `X-Requested-With`):

| Endpoint                                                                                                     | Fungsi                                 |
| ------------------------------------------------------------------------------------------------------------ | -------------------------------------- |
| `GET /api/groups/:id`                                                                                        | detail grup (+ foto, status admin bot) |
| `GET /api/groups/:id/members?page&limit&q&role&refresh`                                                      | anggota berhalaman                     |
| `POST /api/groups/:id/edit` `{subject?, desc?}`                                                              | ubah nama / deskripsi                  |
| `POST /api/groups/:id/picture` `{dataUrl}` / `{remove:true}`                                                 | ganti / hapus foto                     |
| `POST /api/groups/:id/members/:kick\|promote\|demote` `{jids:[…]}`                                           | aksi anggota (maks 50)                 |
| `GET /api/users/:id`                                                                                         | info lengkap + inventory               |
| `POST /api/users/:id/ban` `{value, reason}` · `/premium` `{duration}` / `{remove:true}` · `/owner` `{value}` | aksi user                              |

Perbaikan terkait: facade `updateProfilePicture` / `removeProfilePicture` kini mendukung JID grup (zapo-js ternyata sudah mendukung `targetJid`); ban dari dashboard sekarang tersimpan ke database. Test: `npm run test:manage` (77 pemeriksaan: API dengan sock tiruan + UI jsdom).

## Poles tampilan, tombol, tema, pesan bot & fake quote

**Sintaks WhatsApp rapi (terpusat, `src/ui/wa-format.js`)** — dipasang di lapisan kirim sebelum tema/font, jadi berlaku untuk semua plugin tanpa mengubahnya satu per satu: `**x**`→`*x*`, `__x__`→`_x_`, `~~x~~`→`~x~`, `# Judul`→`*Judul*`, `[teks](url)`→`teks: url`; judul KAPITAL dalam `*…*` jadi Huruf Awal Besar (singkatan seperti AI/NSFW dipertahankan) dan emoji dobel di ujung judul dibuang; `!!!`→`!`, `.....`→`…`, garis dekorasi dibatasi, spasi akhir & baris kosong beruntun dirapikan. Blok kode ` `, `kode`, URL, serta papan game (⬜🟥) dan hitungan ❤️⭐ tidak disentuh. Matikan di dashboard › Tampilan › Gaya Font, atau per pesan dengan `{ noStyle: true }`.

**Tema bot = tema konsol/log** — dulu dua pemilih terpisah. Kini tiap tema bot punya pasangan konsol (ditambah tema konsol Soft, Neoxr, Arrow, Royal, Tech, Glass, Aurora, Cyber; Minimal → Monokrom). Mengaktifkan tema bot (dashboard atau `.setstyle tema …`) otomatis mengganti tema log. Saklar _Samakan tema konsol_ di Gaya Font; memilih tema konsol manual melepas sinkron.

**Semua plugin ikut tema** — `applyTheme` kini juga menata cabang `├`, bullet `•`, pola `└ ◦` dengan spasi tunggal, dan judul berhias `───  *J U D U L*  ───` (sebelumnya hanya `–  *JUDUL*` dan `┌│└`), sehingga 340+ plugin yang memakai pola itu seragam.

**Tombol** — `tidyButtons` (di `applyButtonsToBuilder`, satu pintu untuk semua jalur kirim): duplikat & label kosong dibuang, label ≤ 24 huruf, lebih dari 3 tombol balasan cepat → 2 tetap tampil dan sisanya dilipat jadi satu daftar _Pilihan Lain_ (maks 10 baris); URL/salin/telepon tidak dilipat. Pemanggil yang sudah memakai `params.bottom_sheet` (223 pemakaian di game/RPG) tidak dilipat. Tombol mati diperbaiki: `rpg/fish.js` (`.pet` tidak pernah ada → Inventory) dan `stalker/ffstalk.js` (`.copy` → tombol salin asli). Test audit memastikan semua id tombol plugin menunjuk perintah yang ada.

**Pesan bot (`config.msg`) dipakai penuh** — `src/ui/brand.js` menyimpan bawaan + `botMsg(key, vars)`; kunci baru `nsfw`, `banned`, `maintenance`, `invalid`. Handler memakainya untuk semua penolakan (owner/premium/grup/pribadi/admin/bot bukan admin/NSFW/limit/banned/maintenance/error). Plugin cukup `ctx.msg("admin")` (placeholder `{prefix}` `{reason}` `{cmd}`); 31 plugin yang menulis pesan "hanya untuk owner/admin/grup" sendiri sudah dialihkan. Bug diperbaiki: judul penolakan tampil **dua kali** (header tombol + badan pesan).

**Author / watermark / footer konsisten** — nama & footer dari dashboard › Profil kini menurunkan `watermark`, `utils.title`, `utils.footer`, dan `sticker.packname`. Footer tombol yang ditulis keras di plugin ("Wudysoft • Armory", dst.) otomatis mengikuti nama bot saat ini, dengan kapitalisasi seragam. Nama file header menu bawaan memakai nama bot.

**Fake dokumen & gambar berpreview** — `simpleQuoted` (dipakai ±350 plugin) kini memilih dari 12 jenis: dokumen dengan ekstensi acak (pdf/docx/xlsx/pptx/zip/apk, mimetype benar, thumbnail berwarna per jenis), **dokumen berpreview gambar bot**, dan **fake gambar** (foto + caption). Dashboard › Reply/Quote: jenis baru _Dokumen_ (pilih ekstensi, nama file, caption, URL gambar preview) dan _Gambar_. Header dokumen menu mengikuti ekstensi nama file (`Menu.docx` → mimetype Word). Thumbnail dibuat saat start (`src/media/fake-thumb.js`, tanpa blokir). Tes: `npm run test:polish` (54 pemeriksaan) + 3 pemeriksaan round-trip fake-server di `test/api.mjs`.

## Levelup tanpa a2ui & pesan tombol ikut tema

- **Levelup** kini memakai tombol biasa (gambar kartu level + bodi + daftar aksi + Profile/Inventory), bukan kartu a2ui. `sendInteractiveViewOnce` (dipakai levelup dan fallback lain) juga tidak lagi membangun a2ui. Footer memakai `brandFooter("RPG System")`; tombol dirapikan oleh `tidyButtons`. Pabrik `ctx.a2ui()` tetap ada untuk kompatibilitas, dan mode header menu "a2ui" (pilihan manual di dashboard) tidak berubah.
- **Akar ketidaksinkronan tema diperbaiki:** sebelumnya tema/font/rapikan-sintaks hanya berlaku untuk teks & caption; bodi pesan tombol (`ctx.sendCta`, `ctx.buttons`, game, RPG, ±290 plugin) dan kartu carousel/ButtonV2 dirakit mentah. Kini `Button`, `ButtonV2`, dan `Carousel` memakai penata yang sama lewat `src/core/util.js` (bodi + judul; footer tetap polos sebagai merek). Lewati dengan `{ noStyle: true }`; menu memakainya karena sudah menata sendiri dengan tema/font khusus menu.
- Tes: `test/api.mjs` (bodi `sendCta` bertema & `noStyle`), `test/polish.mjs` (handler tanpa a2ui, levelup memakai tombol biasa).

## Cakupan penuh zapo-js, reaksi status, merek minimal, teks panjang

**Fungsi & event zapo-js asli (zapo.to) terjangkau penuh.** Dibandingkan langsung dengan d.ts zapo-js 1.12: dari 134 fungsi koordinator publik, 47 belum punya jalan lewat facade, dan hanya 15 dari 49 event resmi yang sampai ke bot.

- `src/client/wa/extras.js`: 66 pembungkus bergaya baileys, tipis (argumen diteruskan apa adanya) — grup/komunitas (`groupMemberLinkMode`, `groupShareHistoryMode`, `groupJoinViaLink`, `communityTransferOwnership`, `communityDeactivate`, …), status (`statusRevoke`, `statusSetPrivacy`, `statusMuteUser`), privasi (`privacyGetList/SetList/Sync`), profil (`fetchProfiles`, `fetchAbout`, `fetchUsernames`, …), bisnis, email, bot Meta AI, daftar siaran, low-level (`onIncomingNode`), dan 25 operasi saluran (`newsletterSearch`, `newsletterFollowers`, `newsletterInsights`, `newsletterEditMessage`, `newsletterVotePoll`, …).
- Event tanpa padanan baileys (newsletter, `mutation`, `history_sync_chunk`, `picture`, `privacy`, `business`, `offline_resume`, …; 23 event) diteruskan sebagai `sock.ev.on("zapo.<nama>")` dan `"zapo.event"` (`{event, data}`). Event debug (11) opt-in dengan `ZAPO_DEBUG_EVENTS=1`.
- Akses langsung ke API native tetap ada: `sock.client`, `sock.group`, `sock.status`, `sock.email`, … (koordinator zapo).
- `npm run test:zapo` membaca d.ts zapo-js yang terpasang dan **gagal bila ada fungsi/event baru yang belum dijangkau**, jadi pembaruan zapo-js berikutnya langsung ketahuan.

**Reaksi status seragam & bisa diatur** (Dashboard › Tampilan › Reaksi Status). `ctx.react("⏳"|"✅"|"❌"|"⚠️")` — 2.086 pemanggilan di 325 plugin — dipetakan ke emoji pilihan di lapisan kirim, jadi tidak ada plugin yang diubah; nama `"wait"/"success"/"error"/"warn"` juga diterima, emoji lain tidak disentuh. Saklar _aktifkan_ (mati = tak ada reaksi status) dan _otomatis_ (bot bereaksi ⏳ saat perintah mulai, ✅ saat selesai, ❌ saat gagal, tanpa menimpa hasil akhir yang sudah diberi plugin; `noReact: true` pada plugin untuk mengecualikan). Emoji divalidasi (satu emoji, ZWJ/skin-tone boleh). API: `POST /api/custom/reactions`.

**Merek tidak berlebihan** (Dashboard › Tampilan › Merek di Pesan). Bawaan kini minimal: footer bermerek saja. Judul/subjudul otomatis ("– nama • assistant / Bot Assistant") dan label "Diteruskan" + nama saluran (152 plugin menyetel `isForwarded`) tidak lagi menempel di setiap pesan, masing-masing bisa dinyalakan lagi. Footer berisi petunjuk milik fitur tidak ikut hilang. API: `POST /api/custom/brand`.

**Teks panjang mudah dipindai** (di penata pusat): paragraf prosa padat dipecah per kalimat (±260 huruf), judul `–  *J U D U L*` selalu diikuti baris kosong, dan pada pesan panjang label tebal tunggal diberi jarak. Daftar, kotak tema, kutipan, kode tidak dipecah; pesan pendek dibiarkan. Diuji pada 2.169 string multi-baris asli dari plugin: 0 isi hilang, hasil idempoten. Perbaikan terkait: garis pemisah kepanjangan hanya dipendekkan bila seluruh baris berupa garis (sisi bawah kotak `┗━━┛` tidak lagi terpotong).

## VoIP: video call, multi join/out, panggilan grup

- `.vcall` / `.call video`: panggilan video (H.264 lewat ffmpeg; sumber: video/gambar yang dibalas, tautan, atau latar polos). Kualitas: `config.voipVideo {fps,width}`.
- Banyak panggilan sekaligus: `.call 628a 628b @tag`, batas `config.voipMaxCalls` (default 5).
- `.gcall [video]` panggilan grup; `.voipjoin|voipleave|voipend|voipanswer|voipreject|voipsilent <id|all>`; `.voipvideo on|off|accept|reject`.
- Permintaan upgrade video dari peer muncul sebagai panel tombol ke owner (atau auto lewat `voipAutoAnswer`).

## Fitur On/Off berpohon + ffmpeg modern

- Dashboard › Fitur On/Off: pohon direktori (kategori → folder → file → perintah), paginasi per file (8/12/20/40), filter "dimatikan saja", pencarian juga mencocokkan nama file.
- `src/media/ffmpeg.js`: ffmpeg tanpa shell (+timeout), `-fps_mode` (ffmpeg ≥ 5.1) / `-vsync` lama, ffprobe terstruktur, perencana sinkron A/V.
- Stiker bersuara tidak sinkron: awal timeline visual & audio kini dinolkan, offset audio dikoreksi, dan keduanya dipangkas ke durasi bersama (stiker yang berulang tak lagi bergeser dari suara); tangga fps stiker memakai kelipatan ms-bulat.
- `.hdvid asli` / `.vidasli`: video normal/asli — H.264+AAC disalin tanpa re-encode; selain itu di-encode ulang CRF 16 tanpa filter, resolusi/fps/warna asli. `.hdvid` biasa tetap mode HD.

## Kartu fallback, ttp/attp, perapian plugin

- Interceptor `src/render/fallback.js`: endpoint canvas/maker/welcome/levelup yang error (500/jaringan/bukan gambar) dirender ulang via html2img bertema modern; brat memakai fallback render dan ffmpeg (bratgif).
- Plugin baru `ttp` (alias `attp`) lewat `src/media/textsticker.js`.
- Kategori kanonik baru (Main, AI, Voice, Anime, Film, Downloader, Search, Sticker, Maker, Tools, Game, RPG, Fun, Group, Owner, Info, Stalker, NSFW, Auto); folder plugin = slug kategori; `test/plugins.mjs` memvalidasi cmd unik, slug, kategori.
- Tabrakan cmd diselesaikan (name menang atas alias); alias dipangkas (maks 5 kecuali dirujuk). Name ganda diganti: `otakudesu-search`, `twibbon-search`, `forge-rpg`.
- 121 fungsi lokal berukuran panjang dipendekkan lewat codemod AST.
- Skrip test dihapus (siap pakai); ffmpeg: antrean + prioritas rendah, fps asli WebP (anti patah), audio aresample async; teks pesan diseragamkan (Anda→kamu, ejaan, tanda baca).
- Rich message (AI Rich): modul `src/ui/rich.js`. `ctx.sendCta` otomatis tampil sebagai rich (markdown → teks/judul/kode/tabel, daftar "◦ Kunci : nilai" → tabel, tombol URL → aksi footer, quick_reply perintah → pil saran, gambar URL) bila semua tombol didukung; selain itu atau saat gagal tetap tampilan tombol lama. Baru: `ctx.card({title,text,fields,table,code,images,video,product,post,tasks,reels,latex,sources,tip,suggest,links,footer})` dan `ctx.answer(teks,{suggest,links,sources,tip})`. Matikan dengan `rich: false` di config.
- Nama helper ctx diselaraskan gaya zapo-js (namespace): `ctx.send.cta/list/poll/pollImage/carousel/contact/code/html/doc/card/answer` dan `ctx.rich()`. Nama lama (`ctx.sendCta`, `ctx.sendRich`, `ctx.aiRich`, dst.) tetap berfungsi sebagai alias; seluruh plugin dan modul sudah memakai nama baru.
- Poll: `ctx.send.poll` kini mendukung `hideParticipantName` (anonim), `allowAddOption`, `endDate` (tutup otomatis), `quiz`, `announcement`. `ctx.send.pollImage` menerima Buffer/URL/array (album). Plugin `pollimage`: `--img=URL`, `--multi --anon --add --kuis=… --tutup=<menit>`, bisa memakai gambar yang dibalas.
- Rich music: `ctx.send.music({title, artist, album, duration, year, cover, audio, suggest, links})` (kartu rich + audio siap putar) dan plugin `richmusic` (alias `rmusic`, `lagu`).
- Cakupan fungsi zapo: plugin baru `waprofile`, `bizedit`, `waemail`, `grouptools`, `communitytools`, `channeltools`, `privacylist`, `storytools`, `blist`, `metaai`, `zapotools` (+ pembantu `src/core/subcmd.js`) menutup seluruh fungsi zapo yang sebelumnya belum punya perintah.
- Format plugin modern: `async run({ sock, ctx, msg, reply, react, args, ... })` menggantikan `execute(sock, ctx, msg)`. Handler mengirim satu objek (`{ ...ctx, sock, ctx, msg, app, args, text, ... }`) sehingga anggota ctx bisa langsung didestruktur. Plugin lama berformat `execute(sock, ctx, msg)` / `run(sock, ctx, msg)` tetap jalan (dideteksi dari jumlah parameter).
- Kutipan: tanpa impor `simpleQuoted`/`metaQuoted` — pakai `quoted: msg`; mode fake/random dari `setquote` diterapkan otomatis oleh resolver saat kirim. `ctx.raw` = pesan asli.
- `safeSendMessage` tidak perlu diimpor: `ctx.send.to(jid, content, options)`.
- `plugins/general/limit.js` (array 4 perintah, kategori lama) dipecah: `main/limit`, `rpg/levelup`, `owner/addlimit`, `owner/setlimit`; alias bentrok (`status`, `levelup`, `lvlup`) dirapikan.
- Pengurai flag bersama `src/core/flags.js`: `import { parseFlags } from "../../src/core/flags.js"; const { flags, rest } = parseFlags(teks, { alias: { url: ["link"] }, raw: true })` (mendukung `--k v`, `--k=v`, kutipan, boolean/angka, alias; mengembalikan juga `cleanText`/`cleanPrompt`). 95 plugin memakai impor ini menggantikan salinan lokal (hanya diganti jika perilakunya identik pada korpus uji); 63 plugin dengan logika flag khusus tetap memakai versi lokal.
