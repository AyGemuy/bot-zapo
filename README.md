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
- `node test/api.mjs` — 44 cek fasad (+ klasifikasi logout): semua bentuk `sendMessage`, event masuk, grup (metadata, promote, subject, pesan grup masuk).
- Sintaks 100% file lolos; seluruh 405 plugin termuat.
- Migrasi sesi divalidasi pada `creds.json` Anda (identitas perangkat terbaca utuh).

**Belum teruji** (batasan simulator / butuh akun nyata): koneksi ke server WhatsApp asli, penerimaan pesan oleh anggota grup, `groupFetchAllParticipating`, alur Jadibot end-to-end, newsletter, interactive/native-flow di aplikasi sungguhan, dan **audio VoIP sebenarnya** (di simulator panggilan hanya sampai terkirim; fake-server tidak menjawab/berdering — hanya wiring, mute, end, dan event masuk yang terverifikasi). Coba dulu dengan nomor cadangan.

## Keamanan — mohon tindak lanjuti
- `core/config.js` memuat **token Turso** dan zip yang Anda kirim memuat **`session/creds.json`** (kunci perangkat). Anggap keduanya bocor: rotasi token Turso dan, bila zip itu pernah dibagikan, logout perangkat dari WhatsApp lalu pair ulang.
- Fitur backup ke owner kini mengirim cadangan `zapo.sqlite` (isi kunci perangkat, setara `creds.json` dulu). Pertimbangkan mematikannya.
