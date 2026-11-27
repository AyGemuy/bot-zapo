# Migrasi Baileys → zapo-js

Mesin WhatsApp diganti total dari `@whiskeysockets/baileys` ke **zapo-js** (WhatsApp Web protocol, store SQLite).
**Perintah, plugin, template `execute(sock, ctx, msg)`, dan objek `ctx` tidak berubah** — 405 plugin dimuat apa adanya.

## Cara pakai
```bash
npm install
# (opsional) bawa sesi lama TANPA scan ulang — jalankan saat bot mati:
npm run migrate-session      # session/ -> main_session, session_jadibot/<no>/ -> jadibot_<no>
npm start
```
Sesi baru disimpan di `session/zapo.sqlite` (jangan dihapus/dibagikan: berisi kunci perangkat).
Tanpa migrasi, bot meminta QR/pairing code seperti biasa. Simpan folder Baileys lama sebagai cadangan.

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
| `/pairing` Sesi & Pairing | **QR login & pairing code dari browser**, reconnect, *logout & pairing ulang* (sesi dipindah ke cadangan), info migrasi & cadangan |
| `/jadibot` | tambah (pairing code / QR), pantau, restart, stop, hapus sub-bot |
| `/commands` | semua perintah per kategori + pencarian |
| `/groups` | grup (live dari WhatsApp atau dari database) |
| `/users` | cari user, premium/banned, ban/unban |
| `/settings` | saklar runtime (anticall, voipAutoAnswer, autoRead, self, maintenance, …) disimpan di `data/runtime-settings.json` |

## Auto-migrasi Baileys → zapo
Saat boot, bila belum ada sesi zapo **dan** ada `session/creds.json` Baileys, bot memigrasikannya otomatis (`core/migrate-baileys.js`), memverifikasi hasilnya, lalu memindahkan file lama ke `session/legacy-baileys-<waktu>/` (tidak dihapus). Sub-bot di `session_jadibot/<nomor>/` ikut dimigrasi ke `session_jadibot/jadibots.sqlite`. Bila gagal, bot lanjut ke pairing biasa (file lama tidak disentuh). Skrip manual: `npm run migrate-session`.

**Penanganan 401 (`failure_not_authorized`)**: WhatsApp kadang menolak login sesaat setelah tersambung. Bot mencoba sekali lagi setelah 8 detik; bila ditolak lagi, sesi dipindah ke `session.removed-<waktu>` (bukan dihapus) dan bot **otomatis memulai pairing baru** (QR/pairing code — juga lewat dashboard) tanpa keluar dari proses. Jika sesi hasil migrasi yang ditolak, log menyebutkannya (sesi Baileys lama kemungkinan sudah ter-logout dari HP).

## Struktur state: `global.*` → `app.*`
`core/state.js` adalah sumber kebenaran tunggal: `app.config`, `app.db`, `app.runtime.*`, `app.jadibot.*`, `app.caches.*`, `app.stores.*`, `app.sessions.*`. Seluruh core, lib, server **dan 381 plugin (4.385 referensi)** sudah diganti ke `app.*` memakai `scripts/codemod-globals.mjs` (tervalidasi: sintaks, 405 plugin termuat, e2e edit/poll lulus). Nama `global.db`, `global.bot`, dst. tetap hidup sebagai alias getter/setter ke `app`, jadi plugin baru yang masih menulis `global.db` tidak patah. Untuk plugin baru: `import { app } from "../../core/state.js"`.

## Perbaikan: sesi hilang setelah call selesai
Penyebab yang ditemukan (bukan satu, tetapi rantai yang bisa menghapus sesi):
1. zapo bisa *logout sendiri* karena alasan internal (`syncd_failure`, `*_timeout`, `storage_quota_exceeded`, …) dan secara default **menghapus kredensial dari store**. Kini `logoutStoreClear` semua `false` — zapo tidak pernah menghapus store sendiri.
2. `index.js` menghapus seluruh folder `session/` untuk *setiap* kode 401. Kini hanya logout **permanen** (`stream_error_device_removed`, `force_logout`, `unknown_companion`, `primary_identity_key_change`, `invalid_adv_status`, `md_opt_out`, `account_locked`, `failure_not_authorized`) yang dianggap 401; logout internal → reconnect biasa. Itupun folder **dipindah** ke `session.removed-<waktu>` (bukan dihapus) sehingga bisa dipulihkan.
3. Jadibot berbagi file SQLite dengan sesi utama, jadi menghapus sesi utama ikut menghapus sub-bot. Kini jadibot di `session_jadibot/jadibots.sqlite` (terpisah); skrip `migrate-session` ikut disesuaikan.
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
- E2E ekstra: `E2E_RELOGIN=1` (logout dari dashboard → cadangan → QR baru → login lagi), `E2E_LEGACY=<creds.json>` (auto-migrasi sesi Baileys → online tanpa QR), `E2E_JADI=1` (API jadibot).
- `node test/api.mjs` — 44 cek fasad (+ klasifikasi logout): semua bentuk `sendMessage`, event masuk, grup (metadata, promote, subject, pesan grup masuk).
- Sintaks 100% file lolos; seluruh 405 plugin termuat.
- Migrasi sesi divalidasi pada `creds.json` Anda (identitas perangkat terbaca utuh).

**Belum teruji** (batasan simulator / butuh akun nyata): koneksi ke server WhatsApp asli, penerimaan pesan oleh anggota grup, `groupFetchAllParticipating`, alur Jadibot end-to-end, newsletter, interactive/native-flow di aplikasi sungguhan, dan **audio VoIP sebenarnya** (di simulator panggilan hanya sampai terkirim; fake-server tidak menjawab/berdering — hanya wiring, mute, end, dan event masuk yang terverifikasi). Coba dulu dengan nomor cadangan.

## Keamanan — mohon tindak lanjuti
- `core/config.js` memuat **token Turso** dan zip yang Anda kirim memuat **`session/creds.json`** (kunci perangkat). Anggap keduanya bocor: rotasi token Turso dan, bila zip itu pernah dibagikan, logout perangkat dari WhatsApp lalu pair ulang.
- Fitur backup ke owner kini mengirim cadangan `zapo.sqlite` (isi kunci perangkat, setara `creds.json` dulu). Pertimbangkan mematikannya.

## Pembaruan: UI dashboard "Midnight Aurora · Liquid Glass" + login via pairing code
- **Tampilan** mengikuti sc Next.js (glass): header dock melayang, sidebar melengkung, bottom nav "beam" + tombol ⚡, kartu `.kc`, splash, pencarian `Ctrl/⌘+K`, panel tema (10 preset + saklar animasi/partikel/blob/gulir halus), bintang canvas.
- **Gerak**: Lenis (gulir halus) + GSAP/ScrollTrigger (kartu masuk bertahap, parallax blob, progres gulir, transisi halaman, magnetic/ripple). Library di `web/assets/vendor/` (tanpa CDN, patuh CSP). Hormati `prefers-reduced-motion`.
- **Halaman**: `/` Dashboard, `/stats` (grafik live memori/CPU/latensi/log), `/start` (= `/pairing`) Start & Pairing, `/logs`, `/jadibot`, `/commands`, `/groups`, `/users`, `/settings`.
- **Pairing code jadi prioritas** (QR hanya alternatif): tidak ada lagi pertanyaan yes/no. Nomor diambil dari `PAIRING_NUMBER` env → `config.pairing.number` → nomor tersimpan (`data/pairing-number.txt`, otomatis tersimpan saat pertama kali pairing) → tanya di konsol / isi di `/start`. Kode diperbarui otomatis tiap ±170 dtk (maks 5x). Paksa QR: `PAIRING_MODE=qr` atau `config.pairing.mode="qr"`.
