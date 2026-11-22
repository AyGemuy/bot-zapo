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

## Tidak didukung / sengaja dinonaktifkan
- **`spr` (Private Relay)**: memakai internal Signal Baileys yang tidak diekspos zapo.
- **`cfc`**: membangun riwayat grup berisi pesan buatan yang seolah dikirim anggota lain — tidak saya porting. Plugin tetap ada dan menjawab "tidak didukung".
- **`voipcall`**: butuh plugin `@zapo-js/voip` (belum dimigrasikan).
- Tidak ada API zapo untuk: ubah foto **grup**, `sendImagePoll`, `reportSpam`, `createCallLink`, sebagian method newsletter langka (menghasilkan error jelas "belum didukung oleh zapo-js").
- `sock.airich()/poll()/payment()/order()/event()` (fitur opsional fork) tetap tidak ada; kode yang memakainya sudah dijaga `typeof`.

## Pengujian (tanpa WhatsApp sungguhan, memakai `@zapo-js/fake-server`)
- `npm run test:e2e` — menjalankan **`index.js` asli**: QR → pairing → online → perintah dari kontak palsu (`.ping`, `.menu`, `.owner`, `.userinfo` membalas; rich-response 12 KB & kutipan utuh).
- `node test/api.mjs` — 27 cek fasad: semua bentuk `sendMessage`, event masuk, grup (metadata, promote, subject, pesan grup masuk).
- Sintaks 100% file lolos; seluruh 405 plugin termuat.
- Migrasi sesi divalidasi pada `creds.json` Anda (identitas perangkat terbaca utuh).

**Belum teruji** (batasan simulator / butuh akun nyata): koneksi ke server WhatsApp asli, penerimaan pesan oleh anggota grup, `groupFetchAllParticipating`, alur Jadibot end-to-end, newsletter, panggilan (anticall memakai `lowlevel.sendNode`), interactive/native-flow di aplikasi sungguhan. Coba dulu dengan nomor cadangan.

## Keamanan — mohon tindak lanjuti
- `core/config.js` memuat **token Turso** dan zip yang Anda kirim memuat **`session/creds.json`** (kunci perangkat). Anggap keduanya bocor: rotasi token Turso dan, bila zip itu pernah dibagikan, logout perangkat dari WhatsApp lalu pair ulang.
- Fitur backup ke owner kini mengirim cadangan `zapo.sqlite` (isi kunci perangkat, setara `creds.json` dulu). Pertimbangkan mematikannya.
