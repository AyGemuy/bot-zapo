# Changelog

## Tanpa label "Diteruskan berkali-kali"

- Penanda diteruskan dibuang dari semua pesan keluar (`client/wa/no-forward.js`); pada rich diturunkan ke skor 1.
- Saluran palsu tetap dipakai di menu, atau di semua balasan bila `brandOpts.forwarded` dinyalakan.

## Dekorasi unicode baru

- Simbol 乂 ➠ ✦ ❖ ⌁ ◆ ❀ ★ tetap dipakai. Simbol lain (⫷⫸ ◖◗ ⟡ ❏ ✧ dll.) diganti dekorasi ༼ ༽ ༄ ࿎ ᚛ ᚜ ༒ ۞ ༉ ᛝ di bingkai, judul, butir, dan template menu.
- Teks plugin yang masih memakai simbol lama diganti otomatis saat dikirim.
- Template "bingkai" tetap mengikuti contoh aslinya.

## Template Shizuku & Legacy HD

- `.gaya shizuku` : info + statistik berkutip, tombol "Tap Here!" (Website, command berlencana jumlah fitur), daftar perintah bergaris pohon huruf kecil-kapital.
- `.gaya legacyhd` : tombol legacy (buttonsMessage + kartu lokasi), "Pilih Menu" dan "Owner". Titik lokasi di `config.location`.
- Tombol daftar legacy memakai type 1 + nativeFlowInfo; paket berheader legacy kini benar-benar mengirim format legacy.
- Perintah yang disalin dalam huruf kecil-kapital (`.ᴛᴏᴋᴇɴ`) tetap dikenali.
- Ikon pada judul baris daftar tidak lagi terhapus.

## Tampilan kartu modern

- Bingkai blok (▛ ▌ ▙) diganti bingkai kartu; bawaan baru `╭──• 「 ᴊᴜᴅᴜʟ 」 … ╰──────────➤` untuk menu dan balasan plugin.
- Daftar kategori memakai ikon per kategori dan huruf kecil-kapital.
- Kartu gambar Game/RPG: tema "modern" + bingkai "kartu" (sudut lembut, garis tipis, panel kaca); tema UI inventory/shop/market dirombak.
- Setelan lama yang tersimpan tetap dipakai. Terapkan bawaan baru: `.gaya reset` dan `.kartugame reset`.

## Kombinasi unicode

- `.gaya uni` : 16 bingkai × 16 butir × 14 gaya judul, berlaku di menu, balasan plugin, dan footer.

## Template lengkap & reset

- `.gaya <nama>` kini mengganti header, isi, footer, dan tombol menu sekaligus.
- `.gaya reset` mengembalikan tampilan bawaan.
- Daftar `.gaya` dibagi per halaman dan per bagian.

## Gaya "pro" (bawaan)

- Semua balasan plugin ditata seragam: satu emoji per pesan sesuai isi (tanpa taburan ✨), `label : isi` tebal, daftar menjorok, perintah ber-backtick, petunjuk miring.
- Menu memakai susunan yang sama. Kembali ke gaya lama: `.gaya neoxr`.

## Template bingkai, tombol, dan AI

- Gaya menu baru `bingkai` (`.gaya bingkai`): video/gambar di atas, daftar perintah di footer, tombol daftar tanpa judul, offer.
- Tombol Nyerah tidak lagi masuk daftar atau bottom-sheet; tampil mendatar.
- Pesan khusus grup/owner/premium/admin/limit memakai tombol in-app saja.
- Kuis gambar: caption tidak lagi mengulang isi kartu gambar.
- Perintah AI: pesan yang di-reply ikut jadi konteks; dokumen teks dibacakan.

## Menu

- Daftar perintah per kategori tertulis lagi di pesan (sebelumnya terhapus karena sudah ada di tombol pilihan).
- Fake quoted menu dipakai di semua bentuk menu; kutipan yang dikirim plugin tidak lagi diabaikan.
- Pesan game/RPG tidak lagi dipotong "…" (peringkas kini hanya aktif bila `compact: true`).
- Gaya menu bawaan tetap `neoxr`, tidak lagi acak (`menuStyle` di config.js).

## Builder & gaya

- `.gaya` / `.tema`: bagian "Gaya cepat" (Neoxr, Nexray, Tanpa gaya, Minimal). `.gaya nexray` langsung aktif.
- Gaya baru `polos`: teks dikirim apa adanya. Memilihnya juga mematikan offer (nyalakan lagi: `.tema offer on`).
- Gaya per pesan: `.gaya("neoxr" | "nexray" | "polos" | …)` pada Button, ButtonV2, ButtonV3, Carousel, AIRich, A2UI.
- A2UI: tambah icon, dateTimeInput, audioPlayer, value pada textField, fungsi a2ui* lengkap, embeddedTab(s); perbaikan node bersarang, daftar komponen datar, dan `extra.a2ui()`.
- Metode baru: Button (setBottomSheet, setLimitedTimeOffer, getButtonNames), Carousel (addCards, clearCards, countCards, getCards), Poll (setOptions, removeOption, clearOptions, getOptions, countOptions), AIRich (addLinks, buildPlain).
- `ctx.fmt` / `fmt`: bold, italic, strike, code, mono, quote, list, numbered.
- Gaya terminal tidak lagi membuang `*tebal*`, `_miring_`, `~coret~`.

## Perbaikan: sesi game, kutipan, struktur pesan, daftar menu (1 Jan 2027)

1. `auto/game-session.js`: penjaga "sesi sudah berakhir" kini berjalan paling akhir (`fallback`) dan mengenali sesi `.tebak`, kuis (memori), serta game dengan nama simpanan berbeda.
2. `core/handler.js`: hook yang masih bekerja (>2 dtk) tidak lagi membuat penjaga menyela.
3. `game/tebakan.js`: balasan ke petunjuk/umpan balik diterima, sesi kedaluwarsa dibersihkan, soal tidak dobel, petunjuk huruf dipisah per kata.
4. `.tebak-logo/-gambar/-hewan/-kabupaten/-hero-ml/-hero-genshin` memakai mesin `.tebak`; `.tebak-bendera/-anime/-jkt48/-dana/-hero-ff` memakai mesin kuis.
5. Kutipan: `cardQuote: true`, `.setquote` berlaku untuk pesan bertombol, kutipan palsu tidak lagi diubah, LID grup tidak dibuang.
6. `ui/compact.js`: pesan berbingkai ┌ │ └ tidak dipotong.
7. Menu kategori: 100 perintah per halaman; tanggal tidak lagi berkoma ganda.

## Perbaikan: "Cannot set property meta of #<Object> which has only a getter" (1 Jan 2027)

Penyebab: `src/core/magic.js` membuat `ctx.meta` sebagai getter ringkasan tanpa setter, sementara
`src/core/handler.js` menulis `ctx.meta = command.meta`. Di modul ESM penulisan ke properti tanpa
setter melempar TypeError, sehingga setiap perintah berhenti di kartu *Terjadi kesalahan · Perintah
gagal diproses*.

1. `magic.js`: `ctx.meta` kini punya getter **dan** setter. Setter menyimpan info plugin; getter
   mengembalikan ringkasan (chat/sender/bot/message/command) yang digabung info plugin tersebut,
   jadi `ctx.meta.family` tetap terbaca oleh `plugins/auto/api-auto.js` dan `ctx.meta.chat.id` tetap
   berfungsi untuk plugin lain.
2. `handler.js`: penulisan metadata dibungkus `try/catch` dengan jalur cadangan `ctx.commandMeta`,
   supaya metadata tidak pernah menggagalkan perintah.
3. `plugins/auto/api-auto.js`: membaca `ctx.meta?.family` lalu `ctx.commandMeta?.family` sebelum
   menebak dari nama perintah.
4. Uji sandbox: penulisan `ctx.meta = { family: "download/tiktok" }` lolos dan ringkasan tetap utuh
   (`ctx.meta.chat.id`, `ctx.meta.sender.jid`), jalur cadangan juga lolos saat `meta` dibuat
   read-only. Audit `Object.getOwnPropertyDescriptors(ctx)` setelah `installMagic`: tidak ada lagi
   properti getter-only. 2.077 plugin termuat tanpa gagal. Belum diuji di WhatsApp sungguhan.

## Proteksi jadi satu setelan: `.setgroup` + `.setbot proteksi` (1 Jan 2027)

Plugin `src/plugins/group/protect.js` dihapus — tidak perlu plugin sendiri karena `.setgroup` dan
`.setbot` sudah ada. Semua anti sekarang satu katalog di `src/core/protect.js` (`ANTI`, 12 fitur):
antilink, antiviewonce, antitoxic, antibot, antisticker, antivideo, antiaudio, antiimage, antinsfw,
antitagall, antitagstory, antivirtex.

1. `src/core/protect.js`: katalog `ANTI` + `findAnti()`, `settings(groupData, config)` kini berurutan
   grup → bawaan global → kode (plus `sumber` per fitur), `globals()`, `setGlobal()`, `clearGlobal()`.
   Bawaan global disimpan di `app.db.bot.protect` sehingga ikut tersimpan oleh `db.write`, bukan hanya
   di memori.
2. `.setgroup` (satu pintu): panel berisi 12 anti dalam dua section (link & media, teks) + 9 otomasi,
   tiap baris menandai "ikut global" bila memakai bawaan. Penyetelan angka/level masuk ke perintah yang
   sama: `max 8`, `ratio 0.4`, `level longgar`, `uji <teks>` (uji deteksi tanpa menghapus), plus
   `antilink add|del|list` yang sudah ada. Alias plugin kini satu sumber (`COMMANDS`), termasuk
   `protect`, `proteksi`, `antitagall`, `antitagstory`, `antivirtex` — jadi `.protect` tetap jalan
   sebagai nama lain `.setgroup`.
3. `.setbot proteksi`: panel bawaan global untuk semua grup (owner), `setbot proteksi <fitur> on|off`,
   `hapus` untuk kembali ke nilai kode, `setbot proteksi max|ratio|level`. Fitur anti juga dikenali
   lewat `ALL_SETTINGS`, dan di chat pribadi `.setbot antivirtex on` otomatis berarti bawaan global
   (dengan catatan bahwa setelan per grup tetap menang).
4. Handler memakai satu nilai efektif (`protectSet`) untuk anti bot, anti link, anti toxic, dan blok
   tagstory/tagall/virtex. Plugin auto `sticker`, `viewonce`, `nsfw`, `audio`, `video`, `image` juga
   membaca nilai efektif, jadi bawaan global berlaku untuk semuanya.
5. Dashboard: `GET/POST /api/groups/:id/protect` mengembalikan/menerima semua 12 anti + `sumber` +
   `items`, dan halaman Kelola grup menggambar saklarnya dari daftar server. Halaman Pengaturan dapat
   kartu **Proteksi global** (`POST /api/settings` key `protect`).
6. Uji sandbox: panel `.setgroup` (21 baris dalam 3 section, batas 10 baris/section aman), `.protect`
   alias, toggle `antivirtex on`, `max 8`, `level longgar`, `uji ৭৭৭৭৭৭৭৭` (terdeteksi, tagall aman),
   panel `.setbot proteksi`, `setbot proteksi antivirtex on` (tersimpan di `db.bot.protect`), dan
   `setbot antivirtex off` dari chat pribadi → bawaan global. Plugin auto stiker menghapus stiker
   karena bawaan global dan berhenti saat grup punya setelan `false`. 2.077 plugin termuat tanpa gagal
   dan tanpa nama bentrok. Belum diuji di WhatsApp sungguhan.

## Nama template HTML tanpa angka, alias -1 tetap jalan (1 Jan 2027)

Penyebab: `scripts/html-extract.mjs` memberi nama berkas `${base}-${n}` dengan `n` mulai dari 1,
jadi blok HTML pertama pun menjadi `rpg/quest-1.html`, `game/trivia-1.html`, `lain/index-1.html`, dan
seterusnya — 57 berkas ikut berakhiran "-1" padahal hanya berkas multi-blok yang perlu akhiran.

Perbaikan:
1. 57 berkas di `data/html/` dinamai ulang ke bentuk polos (`rpg/quest.html`, `game/trivia.html`,
   `lain/index.html`, …). Hanya blok kedua dan seterusnya yang tetap berakhiran angka: `game/bingo-2`,
   `game/domino-2`, `info/cuaca-2..4`, `render/fallback-2`.
2. 57 pemanggilan `htmlFile("…-1", …)` di plugin ikut diperbarui menjadi nama polos.
3. `scripts/html-extract.mjs` sekarang memakai nama polos untuk blok pertama, dan bila nama sudah dipakai
   plugin lain dengan isi berbeda otomatis lanjut ke `-2`, `-3`, … Skrip juga melaporkan bila masih ada
   berkas berakhiran `-1`.
4. `data/html/index.js` mendapat `resolve()`: nama lama berakhiran `-1` tetap dilayani (dipetakan ke berkas
   polos), sehingga template buatan sendiri yang disimpan dengan nama lama dan perintah `.html` lama tidak
   patah. `resolve` ikut diekspor.
5. Uji sandbox: 64/64 template dirender ulang tanpa gagal, semua 63 nama yang dipanggil plugin ketemu,
   `.html list` menampilkan folder dengan hitungan bersih, `.html lihat rpg/quest` menampilkan nama polos,
   2.078 plugin termuat tanpa gagal dan tanpa nama bentrok.

## Proteksi grup, sider, list online realtime, gerbang akses (1 Jan 2027)

1. `src/core/protect.js` (baru): mesin proteksi grup — `virtex()` (skrip asing Bengali/Thai/Lao/Myanmar/
   Khmer/dll, pengulangan ekstrem, penanda bertumpuk, karakter tak terlihat, area private use, mode
   ketat/longgar), `tagallOf()` (ambang jumlah tag, rasio peserta, kata @all/@everyone/@semua),
   `tagstory()` (groupStatusMentionMessage/statusMentionMessage, termasuk di dalam pembungkus ephemeral/
   view once/device sent), plus `settings()`/`set()` per grup.
2. `src/core/handler.js`: blok proteksi dijalankan untuk setiap pesan grup sebelum perintah diproses —
   hapus otomatis bila bot admin, peringatan dengan jeda 60 detik per pelanggar, admin/owner dikecualikan.
3. `src/plugins/group/protect.js` (baru): `.protect` panel + tombol (on/off tiap proteksi, ambang tagall,
   mode virtex, uji deteksi). Fitur juga terdaftar di `setgroup` sehingga `.setgroup antitagall on` jalan.
4. `src/plugins/group/getsider.js` (baru): `.getsider` (sider grup ini), `.getsider <link undangan>`
   (lewat groupGetInviteInfo, tanpa gabung), `--admin`, `--json`.
5. `src/plugins/group/list-online.js` ditulis ulang: presence dibaca dari cache listener + sock.store,
   berlangganan dibatasi 15 detik per grup, menunggu dengan keluar lebih awal (uji sandbox 0,5 detik
   untuk 4 peserta, sebelumnya selalu 2,5 detik), batas segar 45 detik, status mengetik/merekam,
   opsi `--semua` dan `--tunggu`.
6. Gerbang akses: `scripts/audit-gate.mjs` + `npm run audit:gate` melaporkan plugin yang memeriksa sendiri
   tanpa flag deklaratif; 15 plugin dipasangi flag (13 game `group: true`, hidetag `group+admin`,
   spr `group`, voipcall `owner`). Plugin yang gerbangnya bergantung subperintah sengaja dilewati.
7. Dashboard: setelan proteksi grup (anti tagall, anti tagstory, anti virtex, ambang tagall, mode virtex)
   bisa diubah dari halaman Kelola grup; `GET/POST /api/groups/:id/protect` mengembalikan field baru.
8. Uji sandbox: 2.078 plugin termuat tanpa gagal & tanpa nama bentrok; deteksi virtex benar untuk empat
   contoh (৭৭৭৭৭৭৭৭, ๒๒๒๒๒๒๒๒, ๑๑๑๑๑๑๑๑, ดุท้่เึางื) dan aman untuk teks Indonesia biasa; tagall/tagstory
   sesuai; panel `.protect`, `.getsider`, `.listonline` diuji dengan socket tiruan. Belum diuji di
   WhatsApp sungguhan (perlu grup dengan bot admin untuk melihat pesan terhapus).

## HTML keluar dari plugin → data/html/ + pemuat index.js (1 Jan 2027)

1. `data/html/index.js` (baru): pemuat semua tampilan HTML. `list()` memindai folder secara rekursif
   (daftar otomatis, tanpa registri manual), `render(nama, vars)` menyusun HTML, plus `has/read/save/
   remove/reload/info/jsKeys`. Cache per mtime: berkas yang diedit langsung dipakai pada render berikutnya.
2. Dua gaya template, dipilih otomatis: mustache ringan `{{x}}`, `{{#if x}}…{{/if}}`, `{{{x}}}` (nilai
   di-escape) dan template JS `${x}` untuk papan game/kartu RPG. Kompilasi memakai nama variabel dari
   pemanggil, jadi ekspresi lama tidak perlu diubah.
3. Alias baru `@data/` → folder `data/` (src/alias.js), dipakai semua plugin untuk memuat template.
4. 63 blok HTML dipindahkan dari plugin ke `data/html/<folder>/<plugin>-<n>.html` (game 30, rpg 19,
   info 4, search 2, tools 2, ai 1, owner 1, render 2, lain 1) dan tiap plugin memanggil
   `htmlFile("…", { …variabel })`. Pemindahan diverifikasi dengan parser (acorn): 63/63 panggilan
   mengirim tepat variabel yang dipakai templatnya.
5. `src/ui/rich-info.js` htmlCard memakai `data/html/rich/card.html`; cadangan teks tetap ada bila
   berkas hilang.
6. Perintah baru `.html` (owner): list/lihat/simpan/uji/hapus/muat/cari — HTML bisa diedit langsung
   dari chat dengan membalas kode HTML-nya.
7. Dashboard: kartu "Tampilan HTML" di halaman Tampilan (daftar, pencarian, editor + simpan) dan API
   `GET /api/html`, `GET /api/html/:name`, `POST /api/html`.
8. `scripts/html-extract.mjs` + `npm run html:extract`: menarik HTML dari plugin ke data/html/ dengan
   analisis variabel (teks CSS/HTML dan isi string diabaikan), `--write` untuk menulis, `--uji` untuk
   uji render. Berkas kecil yang hanya pembungkus (yttest, fallback htmlCard) sengaja dilewati.
9. Uji sandbox: 2.075 plugin termuat tanpa gagal & tanpa nama bentrok; 64 template render bersih;
   63 panggilan htmlFile cocok 100% dengan variabel templat. Belum diuji di WhatsApp sungguhan.

## Standar penulisan semua plugin + .sc terstruktur (1 Jan 2027)

1. `src/ui/text-standard.js` (baru): satu standar teks untuk semua plugin — spasi tanda baca, tab kolom
   "Label : nilai" yang sejajar, pemisah " · ", butir "▸"/"◦", backtick otomatis untuk perintah dan nilai
   teknis, label tebal, judul "–  *J U D U L*", keterangan miring. Ekspor `kvBlock`, `bullets`, `section`,
   `dots`, `note`, `mono`, `standardize`.
2. `src/ui/tidy-text.js`: `polish()` memanggil `standardize()` sebagai langkah akhir (opsi `standard`),
   jadi berlaku untuk balasan plugin, caption, pesan sistem, dan teks kartu.
3. `src/core/custom.js`: kunci baru `textStandard` (default aktif) + `setStyle({ textStandard })`;
   `textStyler` meneruskannya ke `polish`.
4. `src/ui/rich-info.js`: `specToText()` menulis ulang — judul tabel jadi judul bagian, kolom disejajarkan,
   blok kode berpagar benar dengan bahasa, tautan berbentuk butir, tip/footer miring. Berlaku untuk semua
   plugin rich (.ping, .sc, .runtime, .note, .diary, .reptop, …). Perbaikan regex `replaceAll` non-global.
5. `src/plugins/info/sourcecode.js`: `.sc` ditata ulang — ringkasan satu baris titik (bintang · fork · issue ·
   lisensi), tabel Ringkasan/GitHub/Rilis/Bot ini, pasang cepat berbentuk butir, cadangan teks memakai
   `section` + `kvBlock` + `bullets` (bukan lagi satu baris butir).
6. `src/plugins/owner/sintaks.js` (baru): `.sintaks` untuk melihat status standar, contoh langsung
   (`.sintaks uji`), dan menyalakan/mematikan (`.sintaks hidup|mati`). Nama `.gaya` tetap milik `.tema`.
7. Uji sandbox: 2.075 plugin termuat tanpa gagal dan tanpa nama bentrok; keluaran `.ping`, `.sc`, `.sintaks`,
   `.apisync status`, tabel `.modul`, daftar bernomor, dan checklist tampil rapi setelah `polish`.
   Belum diuji di WhatsApp sungguhan.

## Sinkron API full auto — tanpa api-spec.json / chat-specs.json (1 Jan 2027)

1. `src/api/api-discovery.js` (baru): spesifikasi API diambil dari server sendiri lewat `GET /api/routes`
   dan `GET /api/openapi?index=1`, dinormalkan jadi peta keluarga/versi, di-cache di
   `src/storage/data/api-spec-auto.json`, disegarkan tiap 12 jam di latar belakang (1 permintaan, ±0,7 detik).
2. `src/api/api-learn.js` (baru): belajar dari panggilan sungguhan — versi yang menjawab dipakai lebih dulu,
   versi 404/410 tidak dicoba lagi, nama parameter dari pesan galat server ikut diisi, keluarga yang
   menjawab obrolan ditandai otomatis. Disimpan di `src/storage/data/api-learned.json`.
3. `src/api/wudysoft.js`: peta WORKING kini gabungan bawaan + hasil belajar (versi mati disaring),
   `routeOf()` membaca discovery, dan tiap panggilan mencatat ok/mati/param. Impor `api-spec.json` dibuang.
4. `src/api/ai-session.js`: daftar AI obrolan dibangun dari `const API = {...}` pada plugin (dipindai sekali)
   plus tanda belajar, jadi `chat-specs.json` tidak dipakai lagi. Berkas `api-spec.json` dan
   `chat-specs.json` dihapus dari repo.
5. `src/plugins/auto/api-auto.js` (baru) + `dynamic()` di `src/core/loader.js`: keluarga endpoint yang belum
   punya plugin otomatis jadi perintah (275 perintah, 105 tampil di menu, sisanya bisa dipanggil langsung).
   Endpoint ber-action diberi aksi otomatis: daftar aksi ditanya ke server sekali, lalu dipilih yang cocok
   (download/search/chat/info sesuai kategori).
6. Perintah baru `.apisync` (status, cari, segarkan, uji, lupa, jalankan keluarga apa pun). Nama `.api`
   tetap milik plugin lama supaya tidak bentrok.
7. Dasbor: `GET /api/api-sync`, `POST /api/api-sync/refresh`, `POST /api/api-sync/forget` dan kartu
   "Sinkron API otomatis" di halaman Tampilan (rute server, umur cache, versi hidup/mati, param dipelajari).
8. `npm run sync:api` (baru) untuk mengisi cache tanpa menyalakan bot; `scripts/tes-api.mjs` mengambil
   spesifikasi dari server, bukan berkas manual.
9. Uji di sandbox: discovery 3.027 rute / 1.654 keluarga dalam 666 ms; `.download-spotify`, `.download-tiktok`,
   `.apisync download/spotify`, `.apisync ythub`, dan perintah otomatis `.ythub` semuanya menyajikan hasil.
   `.realy2mate` masih dijawab 500 oleh server upstream, `ai/ai-bg` dijawab 400 oleh penyedia modelnya.

## Sinkron API wudysoft dari kode sumber (1 Jan 2027)

Sumber: paket API Next.js (`pages/api`, 3.029 berkas) yang dikirim pemilik bot. Semua turunan plugin
dibangun ulang dari kode server, bukan dari tebakan.

1. `src/api/api-spec.json` diperbarui: 1.613 endpoint, 2.983 versi (sebelumnya 1.594). `nano-banana` naik ke v75.
2. `scripts/api-catalog.json` diperbarui: 1.614 keluarga, 41 baru (`ai/allgpt`, `ai/portraitart`, `ai/v2fun`, `anime/anime-play`, `anime/hatsu`, `anime/kuroanime`, `anime/noonanime`, `anime/piupiu`, `anime/reanime`, `anime/vynime`, `anime/yomi`, `download/ythub`, `download/ytmusic`, `download/realy2mate`, `info/cuaca/open-mateo`, `info/cuaca/windy`, `search/edge`, …). Tiga `stalker/*` yang hilang dari server ikut dibuang.
3. Plugin: 2.073 berkas, semua termuat tanpa bentrok. 1.548 plugin hasil generate, 41 keluarga baru semuanya dapat plugin. Enam duplikat dari plugin tulisan tangan (anonyig, gram-snap, igram, insta-super-save, picuki, snap-insta) disembunyikan dari menu.
4. Generator membaca `example` pada route sebagai daftar parameter. Efeknya `download/ythub`, `download/ytmusic`, `download/realy2mate`, `download/snap-tube` kini mengenal `url`/`q` yang dibaca lewat `...params`.
5. Validasi downloader memakai versi WORKING, bukan versi terbaru. Sebelumnya `download/spotify` (v9 hanya `action`) menolak tautan biasa dengan "Parameter wajib: action"; sekarang otomatis memakai v8.
6. Versi `--v` berupa teks ("9") tidak lagi dianggap versi tak dikenal.
7. Endpoint ber-action diberi aksi bawaan: `ythub` → download, `ytmusic` → search, `realy2mate` → resolve, `snap-tube` → download.
8. `scripts/tes-downloader.mjs` baru (`npm run tes:downloader`): menguji tiap versi downloader hidup-hidup, melaporkan ok/eror/kosong/timeout, dan `--write` menulis ulang peta `WORKING`.
9. Peta WORKING diperbarui dari uji hidup: `tiktok` 12 versi ok (v30, v25, v23, v21, v19, v18, v15, v14, v11, v8, v6, v2), `facebook` v10/v1, `pinterest` v14 (plus 18/16 dari laporan lama), `spotify` v8/v7/v6/v2, `save-tube` v3/v1, `likee` v3.
10. Uji jalan di sandbox: `.download-spotify`, `.download-tiktok`, `.download-facebook`, `.ythub`, `.ytmusic` (cari & tautan), `.snap-tube` semuanya menyajikan hasil. `.download-instagram` belum bisa diuji karena butuh tautan posting yang masih hidup; `.realy2mate` dijawab 500 oleh server upstream.

## Builder lengkap (A2UI penuh) + kelola Jadibot (1 Jan 2027)

**A2UI diperbaiki dan dilengkapi.** Builder widget Bloks kini sepadan `lib/Builders/A2UI.js` pada involvex/baileys:

- Komponen baru: `slider`, `switch`, `list`, `progressBar`, `avatar`, `badge`, `spacer`, `tabs`, `raw()`, plus `listCard()` untuk daftar produk.
- Validasi rujukan id (`child`/`children`/`trigger`/`content`), `validate()`, `assertValid()`, `findOrphans()`, `has/get/ids/count/remove/clear/setCatalogId/setVersion`.
- Id otomatis tidak lagi bentrok bila pemanggil memakai id mirip (`text_0`), `listCard()` menolak dicampur dengan `root()`, dan `build()` menghormati `type`.
- `bizNode` menangani `templateMessage` juga, jadi node `<biz>` selalu cocok dengan isi yang dikirim.

**Semua builder disinkronkan** (`src/client/builders/`, satu pintu lewat `MB`):

| Baru | Isi |
| --- | --- |
| `ButtonV3` | templateMessage generasi 1, validasi 3 tombol, kirim lewat relay + node biz |
| `LiveMessage` | satu pesan yang mengedit dirinya: throttle, hemat edit, budget, TTL, selalu berhenti |
| `Quorum` | voting grup: ambang, veto, kedaluwarsa, hasil siap render |
| `Digest` | kumpulkan kejadian per jam/hari/minggu, dedupe, render ringkas |
| `rich.js` | `createRich/jap/buildRich/sendRich` satu baris + penolakan kunci salah ("titel" → "title") |
| `airich-plain.js` | render rich card jadi teks/interaktif untuk klien tanpa renderer |
| `a2ui-fn.js` | pembantu A2UI berbentuk fungsi (node → surface → payload → kirim) |
| `shared.js` | jembatan API baileys (buildMsg, prepMedia, msg id, biz node, progressBar) |

`AIRich` di `msg-builder.js` mendapat 12 metode yang belum ada: `addMarkdown`, `addChecklist`, `addKeyValue`, `addProgressBar`, `addProfileCard`, `addRawPrimitive`, `addViewModel`, `addQuotaUpsell`, `addBloks`, `addSocialEntity`, `addInlineVideo`, `addContentItems`.

Perintah baru `.builder` (owner): `.builder status`, `.builder a2ui`, `.builder buttonv3`, `.builder live`, `.builder quorum`, `.builder digest`, `.builder rich`, `.builder plain`. Semua delapan jalur diuji di sandbox: A2UI, template, live (3 kiriman: 1 awal + 2 edit), quorum, digest, rich, plain.

**Jadibot bisa dikelola dengan benar.**

- Inti (`src/client/jadibot.js`): status lengkap (`ONLINE/CONNECTING/PAIRING/RECONNECTING/PAUSED/OFFLINE/EXPIRED`), `mode`, `label`, `lastError`, `attempts`, `startedBy`, uptime, plus `jadibotStats()`.
- Fungsi baru: `restartJadiBot`, `pauseJadiBot`, `resumeJadiBot`, `botDetail`, `botLogs`, `setBotLabel`, `isPaused`, `setPaused`, `botLog` (ring buffer 40 kejadian per sub-bot).
- Jeda disimpan di `registry.json`, jadi sub-bot yang dijeda tidak ikut dipulihkan saat bot utama mulai dan dilewati watchdog.
- Batas jumlah sub-bot + opsi pemulihan lewat `config.jadibot` (`max`, `autoRestore`, `restoreDelayMs`).
- Perintah: `.jadibot kelola`, `.jadibot status`, `.jadibot jeda|lajut|restart|label|log <nomor>`; rincian `.infojadibot` kini menampilkan label, mode, dan error terakhir serta tombol aksi.
- Web: `GET /api/jadibot` menyertakan `stats`, endpoint baru `POST /api/jadibot/:num/pause|resume|label` dan `GET /api/jadibot/:num/logs`; halaman `/jadibot` dirombak (kartu ringkasan, tabel lengkap, pencarian, aksi jeda/lanjut/restart/label/log, panel log).

## Template siap pakai (76) + modul modern similarity/chokidar/Turso/better-sqlite3 (1 Jan 2027)

**Template siap pakai.** Keluarga baru `siap-…` berisi 76 template yang langsung terpasang utuh (tema, bingkai, header, posisi teks, offer, susunan tombol), menutup seluruh kombinasi jenis pesan:

- 9 jenis header (produk, gambar, video/GIF, dokumen, lokasi, legacy, offer, A2UI, tanpa header) × 8 cara memilih (daftar/tombol × isi di footer/body × mendatar/menurun × offer aktif/mati) = 72.
- 4 jenis pesan tanpa header media: `siap-poll`, `siap-teks`, `siap-carousel`, `siap-rich`.
- Total template 84 → **160**, semuanya unik (id, label ≤24 huruf, dan tanda tangan tampilan) dan sudah diuji terpasang + dipratinjau satu per satu.

**Cara memakai.** `.setmenu template` → pilih kelompok → pilih template. `.setmenu siap` → pilih jenis pesan (menerima kunci maupun sebutan Indonesia: `dokumen`, `gambar`, `tanpa`) → pilih varian. Perintah mentah tetap jalan: `.setmenu paket siap-video-daftar-turun`.

**Batas WhatsApp.** `ctx.pickList` kini memecah bagian yang lebih dari 10 baris menjadi `Judul 1`, `Judul 2`, … dan membatasi maksimal 10 bagian, jadi daftar panjang (160 template) tidak lagi ditolak WhatsApp. Daftar template dibuat bertingkat supaya tiap pesan tetap di bawah batas itu.

**Modul modern.**

- `similarity` (baru, v1.2.1) dipakai `src/helper/similarity.js` untuk skor Dice bigram, digabung dengan **Damerau-Levenshtein** baru sehingga huruf tertukar ikut tertangkap: `pign` → `ping` 75%, `tsikcer` → `sticker` 71%, `tebaklgu` → `tebaklagu` 89%. `.dym` memakai `best()` dari helper ini; tanpa paket, semuanya jatuh ke perhitungan bawaan.
- `chokidar` (v4.0.3) melaporkan mode aktif (`watchMode`) lewat loader; `better-sqlite3` dan Turso (`@libsql/client`) kini punya `db.status()` dengan ping nyata ke Turso (`latencyMs`, `replica`, pesan galat).
- Perintah baru `.modul` (alias `.modules`, `.deps`): status similarity, chokidar, driver SQLite, Turso, versi Node, plus tombol Cek Ulang & Menu.
- Endpoint baru `GET /api/modules` dan kartu **Modul modern** di dashboard › Tampilan, plus kotak pencarian template (160 template bisa disaring).

## Template menu "GIF Ikon" (video header + isi di footer + tombol ikon) (1 Jan 2027)

Meniru pesan `relayMessage` contoh: `interactiveMessage` dengan `header.videoMessage` (gifPlayback), `body.text` = `"\u0000"`, seluruh isi menu di `footer`, lalu `nativeFlowMessage.buttons` = penanda kosong + dua `single_select` bertitel `"\u0000"` (ikon `DEFAULT` dan `REVIEW`) + `cta_url` tanpa teks (ikon `PROMOTION`), plus `messageParamsJson.limited_time_offer`.

- **Template baru `gif-ikon`** (`src/ui/template-pack.js`): header video/GIF, `textIn: footer`, offer aktif, bingkai `welcome`, dan layout menu lengkap. Muncul otomatis di `.setmenu template` (84 template, semua unik) dan dashboard › Tampilan.
- **Preset `gif.icon`** (`src/ui/menu-layout.js`): versi layout-nya, bisa dipakai langsung lewat `.setmenu gif.icon` atau disalin ke `app.config.menu.layout`.
- **Tombol ikon**: `buttons[].icon` baru (DEFAULT/REVIEW/PROMOTION/DOCUMENT/PRODUCT/LIST). `text` kosong dikirim sebagai `"\u0000"` sehingga WhatsApp menampilkan ikon bawaan tanpa teks. CTA tanpa URL memakai `app.config.link` agar tombol tidak hilang.
- **Font khusus baris daftar**: `layout.list.font` (mis. `sansitalic` → 𝘈𝘥𝘮𝘪𝘯). Hanya judul baris yang berubah, deskripsi tetap mengikuti font menu.
- **Rakit menu**: dua pilihan baru, `ikonDaftar` (ikon tombol daftar) dan `hurufBaris` (huruf judul baris), tersimpan ke layout dan tampil di ringkasan rakit.
- **Penanda mendatar tidak lagi hilang**: `styleButtons` mempertahankan `{ name: "" }` dari pemanggil walau tombolnya berisi `single_select` (sebelumnya penanda dibuang), dan tetap tidak menambah penanda pada daftar pilihan hasil pelipatan.
- **Pratinjau dashboard** (`web/server/api.js`, `src/ui/menu.js`): paket berlayout dipratinjau memakai layout aslinya (header video, body kosong, teks di footer), dan tombol ikon tampil sebagai "Tombol ikon" alih-alih hilang.
- **Template kustom** ikut menyimpan `menuLayout`, `gif`, dan `videoUrl`, jadi gaya ini bisa disimpan sendiri lewat `.setmenu paket simpan`.

## Kartu rapi, tombol mendatar, pesan sistem in-app, input AI semua jenis pesan (1 Jan 2027)

- **Tombol mendatar benar-benar mendatar** (`src/ui/button-look.js`, `src/ui/buttons.js`): penanda `{ name: "" }` kini selalu membawa `buttonParamsJson: "{}"` (sebelumnya dibuat tanpa params sehingga diabaikan WhatsApp dan tombol turun vertikal). 1 sampai 3 tombol balasan/CTA mendatar (termasuk tombol tunggal seperti *Menyerah*), 4+ tombol jadi satu daftar, daftar pilihan dan tombol in-app tidak diberi penanda. `{ name: '' }` dari plugin tetap dihormati walau tata letak global vertikal. `bottom_sheet` game tidak lagi memaksa daftar untuk 1 sampai 3 tombol.
- **Pesan sistem pakai tombol in-app asli** (`src/ui/system-msg.js`): Khusus grup / owner / premium / admin / limit dan sejenisnya mengirim `inapp_signup` (params `{}`) lewat opsi `inapp`, bukan quick_reply `Daftar` yang terlipat jadi tombol biasa. Tombol kontekstual (Menu, Hubungi Owner, Cek Limit) mendatar di atasnya. Gagal terkirim: jatuh ke tombol biasa lalu teks polos.
- **Kartu tidak lagi tampak dobel** (`src/client/serialize.js`): kartu bertombol tidak membawa blok kutipan "Anda · teks" di dalam kartu. Aktifkan lagi per pesan dengan `{ quote: true }` atau global lewat `app.config.cardQuote = true`.
- **Input AI semua jenis pesan** (`src/ui/ai-input.js`, `ctx.input`): teks, caption media, isi pesan yang di-reply, gambar/video/audio/suara/stiker/dokumen, lokasi, kontak, polling, produk, acara. Untuk kategori AI, bila pengguna tidak mengetik prompt, caption (awalan perintah dibuang) atau isi pesan yang di-reply otomatis menjadi `ctx.query`. Plugin yang sudah punya teks ketikan tidak berubah. `ctx.input.download()` mengunduh media (pesan sendiri diutamakan, lalu pesan yang di-reply).

## Dua pintu tampilan, rakit sampai akar, 83 template unik, kartu game/RPG bertema (31 Des 2026)

- **`.setmenu` jadi dua pintu**: *Template menu* (satu ketuk, 83 tampilan) dan *Rakit menu* (atur sendiri sampai detail). Subperintah lama tetap jalan.
- **Rakit menu sampai akar** (`src/ui/rakit.js`, 26 bagian): tema, bingkai pesan, huruf, gaya teks, header, jenis tombol, isi tombol, panel Menu, berlaku untuk, posisi teks, susunan, ikon, format, gaya daftar, sub-daftar, nav sub, kategori per bagian, maks tombol, badge, label offer, teks menu, dan kartu game/RPG. Satu sumber untuk bot (`.setmenu rakit`) dan dashboard (`/api/custom/compose`).
- **22 bingkai pesan baru** (inspirasi desain menu SUKUNA_MD): crimson, oracle, glitch, runic, obsidian, vapor, mirage, eclipse, phantom, monolith, void, titanium, inferno, codex, onyx, kord, arcade, matrix, samurai, ghost, classy, freeway. Total 49 bingkai.
- **22 template desain baru**, total 83 template; 83 kombinasi unik (tema + bingkai + header + mode + offer + set + sheet + posisi teks + susunan + gaya daftar), tidak ada yang kembar.
- **Kartu Game/RPG bertema** (`src/ui/game-card.js`): 18 tema warna, 14 bingkai, 6 gaya, 5 pilihan huruf, lingkup (Game/RPG saja atau semua gambar HTML). Berlaku untuk semua kartu hasil API game/RPG lewat satu titik suntik `src/render/templates/gameui/skin.js`. Bingkai dipasang sebagai overlay di dalam body karena layanan gambar memotong elemen `position:fixed`.
- **Perintah baru `.kartugame`** (alias `setkartu`, `karturpg`): pilih tema/bingkai/gaya/huruf/lingkup lewat tombol, dan `.kartugame uji` mengirim contoh kartu sungguhan.
- **Dashboard**: kartu *Rakit menu sampai akar* (semua bagian + editor teks menu) dan *Kartu Game/RPG* dengan pratinjau iframe langsung, lewat endpoint baru `/api/custom/gamecard` dan `/api/custom/gamecard/preview`.
- **Perbaikan**: `applyPack` tidak lagi menghapus tema/font per kategori (setelan pengguna tetap menang di menu kategori), dan ringkasan paket kini menampilkan bingkai + gaya daftar.

## Rich tampil langsung, menu kategori ikut tema, gaya tembus ke rich, 61 template (31 Des 2026)

- **Rich tampil langsung tanpa banner "WhatsApp tidak bisa memverifikasi... Unduh".** `richReport` (ping, sc, airich, runtime, rep, note, diary, q) sebelumnya memaksa `native:false` (jalur unified + botMetadata + edit susulan) yang memicu banner dan label "Diteruskan berkali-kali". Sekarang default native. Primitif lanjutan (HTML/tab HTML, grid, imagine, sumber, dll.) tetap membawa `unifiedResponse` sebagai wadah tetapi tanpa `botMetadata`/signature; hanya widget bloks yang memakai jalur lama (`_needsBloks`). `relayRichMessage` tidak lagi mengirim edit susulan untuk pesan tanpa `botMetadata` (diuji: 1 relay per pesan untuk tabel, HTML, dan tab HTML).
- **`.minigame`**: tabel rich yang terpotong ("Baca selengkapnya") dihapus; daftar singkat + tombol pilih game tampil dalam satu pesan, dan `forwardingScore: 999` yang memunculkan "Diteruskan berkali-kali" dibuang.
- **Menu per kategori mengikuti tema yang diset.** `resolveStyle` (ui/menu.js): tema kategori (Pengaturan › Tema per kategori) kini menang atas tema menu umum; sebelumnya `cfg.theme` selalu menimpa. Font per kategori (`categoryFonts`) juga ikut. Diuji: kategori bertema `neon` memakai kutipan « » dan judul ✦, kategori lain mengikuti tema menu `minimal`.
- **Gaya penuh tembus ke rich.** Judul, paragraf, dan footer bubble rich (`AIRich` native di msg-builder dan `UnifiedRich._nativeContent`) memakai `styleOutgoing`, jadi bingkai tema + font dashboard berlaku di rich seperti di teks plugin. Tabel dan kode tidak diubah. Matikan per pesan dengan `{ noStyle: true }`.
- **61 template** (dari 47): kawai-manis, kawai-poll, kawai-kartu, kawai-teks, cool-gelap, cool-video, cool-panel, cool-rich, retro-arcade, retro-teks, bisnis-katalog, bisnis-dokumen, zen-minimal, ocean-lokasi. Semua 61 diterapkan + dirender tanpa error, 61 kombinasi tema/bingkai/header/mode/offer unik. Dashboard membaca daftar paket dari loader sehingga paket baru langsung muncul.

## Template kustom penuh, gaya offer, fake quote kustom (31 Des 2026)

- **Template menu bisa dibuat sendiri.** `src/ui/template-pack.js` sekarang menyimpan paket kustom di `app.db.custom.packs`: `savePack` (setelan tertentu), `saveCurrentPack` (menyimpan tampilan yang sedang aktif), `deletePack` (bawaan dilindungi, 403), `customPacks`, dan `allPacks` yang menggabungkan 47 template bawaan (× 72 bentuk) + milik sendiri. Resolusi `resolvePack`, `randomPack`, `.setmenu`, `.setmenu bentuk`, dan acak-semua otomatis ikut membaca template kustom.
- Perintah baru: `.setmenu paket simpan <id> [nama]`, `.setmenu paket hapus <id>`, `.setmenu paket saya` (tombol pilihan), dan `.setmenu` menampilkan bagian *Template kustom* beserta jumlah tersimpan.
- **Gaya offer (label penawaran)** di `src/ui/offer.js`: preset `kawai` (🌸), `cool` (⚡), `neon` (✦), `minimal`, dan `custom`. Preset mengisi teks + kode otomatis; teks sendiri tidak ditimpa. Placeholder `{name}`, `{code}`, `{link}`. Perintah: `.tema offer gaya [preset]` (tombol pilihan bila tanpa argumen), selain `.tema offer on|off|menu|semua|teks|kode|url|hari` yang sudah ada.
- **Fake quote kustom penuh** (`.setquote` dirombak): mode `normal|fake|random`, `.setquote list`, `.setquote tambah Nama | jenis | teks`, `.setquote ubah <id> <kolom> <nilai>` untuk `nama jenis nomor teks ext thumb media jam tanggal forward viewonce aktif`, `.setquote hapus <id>`, dan `.setquote uji [id]` yang mengirim contoh kutipan sungguhan di chat. Jam + tanggal mengatur `messageTimestamp` kutipan (tanggal lampau didukung), `forward` menambah penanda diteruskan, `viewonce` membungkus `viewOnceMessageV2`, `media` mengisi gambar/video kutipan, dan thumbnail URL ikut dipanaskan (`warmFakeThumbs` juga memanaskan `media`).
- **Dashboard › Tampilan**: kartu baru *Gaya Offer* (pilihan preset, teks, kode, URL, masa berlaku, pratinjau label hidup) dan *Template Kustom* (simpan tampilan sekarang, daftar template saya, Lihat + Pakai + hapus, daftar template bawaan dengan pratinjau menu asli). Kartu *Reply / Quote* dirombak: daftar ringkas + editor detail (nama, nomor, jenis, teks, jam, tanggal, ekstensi, URL media, diteruskan, sekali lihat) dan **pratinjau balon kutipan WhatsApp** yang ikut berubah saat diketik.
- Endpoint web baru: `POST /api/custom/offer`, `POST /api/custom/pack/custom` (dengan `current: true` untuk menyimpan tampilan aktif), `DELETE /api/custom/pack/custom/:id`; `/api/custom` mengirim `offer` + `offerPresets`, `/api/custom/pack` mengirim `mine` dan penanda `custom` per paket.
- Diuji: simpan/terapkan/hapus template kustom, preset offer, CRUD fake quote + `.setquote uji`, dan render dashboard (47 template terbaca, pratinjau label & kutipan hidup, tanpa error konsol). Semua berkas lolos pemeriksaan sintaks.

## Kartu gambar tanpa sharp + .kartu (31 Des 2026)

- `src/ui/card-image.js` baru: render kartu PNG dengan jimp (latar gradasi, bingkai accent bersudut membulat, judul 32px, isi 16px rata kiri, footer tengah), lalu diperkecil ke JPEG lewat ffmpeg bila tersedia (`shrink`, best-effort 8 detik, gagal = tetap PNG).
- Tema siap pakai: emerald, sky, sunset, violet, mono, gold — accent/bg1/bg2/ink bisa ditimpa per pemanggilan.
- `rich-info.js` dapat pintu `sendCardImage(ctx, spec, { theme, caption, buttons, sections })` dan opsi `richOrText(..., { card: true })`: kalau layar rich/HTML ditolak penerima, isi dikirim sebagai kartu gambar sebelum jatuh ke teks biasa.
- Plugin baru `src/plugins/tools/card.js` → `.kartu`, `.card`, `.krt`: `.kartu` tanpa teks membuka pilihan tema, `.kartu Judul | isi` langsung membuat kartu, `.kartu sky Judul | isi` memilih tema, dan membalas teks lalu `.kartu Judul` memakai teks kutipan sebagai isi.
- `.sc kartu [tema]` sekarang mengirim kartu gambar (bukan hanya layar HTML) dengan tombol ganti tema; layar HTML dipindah ke `.sc html`. Demo "Kartu" masuk ke daftar demo beranda `.sc`.
- Tanpa dependensi baru: jimp sudah ada, ffmpeg dipakai bila terpasang di server (opsional).


## Rich builder lengkap + .sc ala repo hub SUKUNA MD (31 Des 2026)

- `src/ui/rich-info.js` jadi rich builder penuh: `buildRich` menerima `image`/`hero`, `html` (string atau objek tab), `htmlTitle`, `htmlUrl`, `trustedSources`, `links`, `copy` (salin ke papan klip), `suggest`, `tip`, `footer`, plus `tables`/`codes` berbentuk array.
- Tiga pintu kirim: `richReport` (rich saja, true/false), `richOrText` (rich lalu otomatis teks rapi bila gagal), `richWithButtons` (rich + tombol pilihan dalam satu panggilan).
- Utilitas baru: `specToText` (spesifikasi → teks WhatsApp), `htmlToPlainText` (layar HTML → teks), dan `htmlCard({ title, text, footer, accent, bg1, bg2 })` untuk kartu HTML bertema bergaya premium.
- `.sc` kini pusat repo lengkap seperti repo hub SUKUNA MD: tampilan `owner` (info owner & kontak), `deploy` (tutorial pasang 7 langkah + blok perintah), `pairs` (nomor bot, kode pairing, halaman /pairing & dashboard), `support` (channel resmi dengan konteks diteruskan), `link` (repo, clone, package.json mentah, issue), `kartu` (demo kartu HTML), dan `home` (statistik GitHub + commit/rilis + bahasa + info bot).
- Setiap tampilan membawa tombol pilihan "Repo Hub" dan tombol CTA GitHub; beranda menambahkan bagian demo fitur (poll, quiz, sticker pack, lottie, AI, premium, rich, widget, bloks, view once) dalam satu daftar.
- Semua tampilan punya cadangan teks, jadi tetap terbaca walau layar rich/HTML tidak didukung penerima.


## Tombol pilihan (single_select) + web sinkron (31 Des 2026)

- `ctx.pickList` (serialize.js) dirombak: menerima `sections` sendiri atau daftar `rows`/`o.rows`, otomatis membagi ke beberapa bagian (8 baris per bagian, maks 10), label & id dipotong rapi, dan **fallback teks bernomor** bila WhatsApp menolak tombol.
- `runSub` (core/magic.js): semua plugin dengan sub-perintah kini menampilkan tombol pilihan, bukan tabel teks — id tombol sudah berisi perintah lengkap (`.<cmd> <sub>`).
- Plugin yang mendapat menu pilihan baru: `.mute` (Mute/Unmute/Status), `.slowmode` (5 detik–5 menit/Matikan), `.lockdown` (Aktifkan/Matikan/Status), `.settemplate` (semua gaya balasan), `.usermenu` + `.pilihuser` (profil, cek nomor, username, saran username, blokir, buka blokir, daftar blokir, laporkan), dan `.aimenu` / `.aipilih` (daftar fitur kategori AI, dikelompokkan per huruf, bisa dicari `.aimenu <kata>`).
- Plugin yang sudah punya pilihan diberi penanda `select: true` supaya terbaca dashboard: setgroup, setmenu, tema (setstyle), btntype, respon, minigame, richx.
- Web sinkron dengan data bot: `/api/commands` mengirim `select` per perintah + jumlah `selects`, `/api/features` (kategori) juga mengirim `select`. Halaman Perintah menampilkan badge *pilih*, filter "Punya pilihan", dan halaman Fitur menampilkan badge *pilih* pada perintah ber-tombol pilihan. Semua angka dan daftar tetap dibaca langsung dari loader (bukan data statis).


## Sumber GitHub langsung + rantai kutipan (31 Des 2026)

- `src/api/github-source.js` (baru): `fetchSource({ repo, file, refs, validate })` mengambil berkas **asli dari GitHub** (raw.githubusercontent.com) dengan mirror CDN (jsDelivr, raw.githack) sebagai cadangan, lengkap dengan `ref`, `sha256`, `bytes`, dan host sumber.
- `.ping`: `speedtest.py` kini diambil langsung dari GitHub `sivel/speedtest-cli` (cabang master → main), disaring isinya (`class Speedtest` + `speedtest.net`), disimpan dengan meta `sha256`/versi dan diperbarui otomatis tiap 7 hari; bila unduhan gagal, cache lama tetap dipakai dan dicatat di keluaran. Jalankan dengan `python3` (fallback `python`), `--share` dulu lalu otomatis ulang tanpa `--share` bila server menolak unggah hasil; hasil palsu (0 Mbps / ping ekstrem) ditolak dan tidak di-cache. Flag baru: `.ping --src` (info skrip) dan `.ping --speed`.
- `.sc`: detail repo diambil dari GitHub API lebih lengkap — tabel Repo (cabang, bahasa, lisensi, ukuran, dibuat, diperbarui), Statistik (star, fork, watcher, issue, topik), Rilis & commit (versi lokal package.json, tag rilis, commit terakhir + waktu + penulis), rincian Bahasa, dan tabel Bot (nama, Node, plugin, perintah, kategori). Tautan: repo, `package.json` raw, issue.
- `.q` (get quoted nested): rantai kutipan sekarang dimulai dari level 1 (pesan yang dibalas) dan menelusuri semua level bersarang sampai 8 tingkat. `.q` = level 1, `.q 2` = level 2, `.q all` = teruskan semuanya (dengan ringkasan jumlah), `.q list` = daftar rantai dalam tabel rich. Bila sebuah level tidak bisa diteruskan, isinya dikirim sebagai ringkasan teks (tipe, pengirim, isi), dan label tipe memakai istilah Indonesia (teks, gambar, video, voice note, dll.).


## Unified response rich + layar HTML (31 Des 2026)

- `src/ui/rich-info.js` (baru): satu pintu balasan rich — `richReport(ctx, { title, text, tables, code, images, html, links, copy, suggest, tip, footer })`. Selalu memakai format **unified response** (`native: false`, `unifiedResponse` + `botMetadata` + signature, kirim lewat relay) sehingga tidak ada submessage native dan tidak muncul banner verifikasi unduhan. Gagal kirim → `false`, pemanggil memakai teks cadangan.
- `.ping` & `.sc`: tetap unified response rich, sekarang lewat `richReport` (tabel per bagian, blok kode, tautan GitHub, tip, footer) — bentuk kirim dan fallback teksnya seragam.
- Fitur lain yang cocok ikut jadi rich: `.runtime` (tabel runtime), `.reptop` & `.rep` (papan peringkat + kartu reputasi), `.note list` / `.note find` (tabel catatan), `.diary list` / `.diary <user>` (tabel whitelist + grafik jam aktif). Semua punya fallback teks lama.
- `.airich html` & `.airich htmltabs` (baru): contoh layar HTML di dalam bubble rich (`addHtml` / `addRichHtml` tab), cocok untuk kartu bergaya web.
- `richReport` menerima `{ native: true }` bila suatu saat ingin kembali ke format submessage native.


## Sesi game/AI, tombol datar, helper input (31 Des 2026, lanjutan)

- `src/plugins/auto/game-session.js` (baru): balasan ke pesan game lama yang sesinya sudah tidak aktif dijawab "Sesi game *X* di chat ini sudah berakhir" + tombol Mulai Lagi / Game Lain / Menu. Berlaku untuk semua Game & RPG tanpa mengubah plugin masing-masing (deteksi judul pesan, cek `app.db.<game>[chatId]`, lewati bila sesi masih hidup atau teksnya perintah).
- `src/plugins/auto/ai-session.js`: balasan ke pesan AI yang **bukan** pesan terakhir ditandai `stale`.
- `src/api/wudysoft.js`: jawaban AI tanpa judul fitur (mis. "Loqal") dan tanpa pesan bantuan tetap; petunjuk "balas pesan AI terbaru" hanya muncul saat membalas pesan lama.
- `src/ui/buttons.js`: `{ name: "" }` di awal daftar tombol = paksa susunan **mendatar** (datar/sejajar); juga bisa ditulis `datar` / `flat` pada `.button`. Dulu bentuk ini melempar galat "Format tombol tidak dikenal".
- `src/core/handler.js`: galat validasi `needs`/`args` tampil rapi lewat `ctx.usage` — sebab dan `_Contoh:_` dipisah baris, bukan menempel di satu kalimat.
- `src/ui/brand.js`: teks pesan sistem (owner, premium, limit, admin, botAdmin, banned, maintenance, error, dll.) memakai judul tebal modern, bukan huruf berjarak.


## Tampilan modern + perapian teks (31 Des 2026)

- `src/ui/tidy-text.js` (baru): perapian akhir semua teks keluar — tab → spasi, spasi ujung baris dibuang, baris kosong maksimal satu, markdown asing (`**tebal**`, `__miring__`, `~~coret~~`, `## judul`, `- butir`) diubah ke syntax WhatsApp (`*_~`, `▸`), dan bingkai `┌ │ └` diratakan jadi `┌  ◦  `. Dipasang di `core/custom.js › textStyler`, jadi berlaku untuk semua plugin, caption, dan pesan sistem.
- Gaya template baku `pong` (huruf kecil-kapital) → `modern` (judul `*tebal*` + satu baris kosong). Bisa dikembalikan lewat `.settemplate pong`.
- `src/ui/template-pack.js`: 12 paket tampilan modern baru — `modern`, `modern-ringkas`, `modern-dokumen`, `modern-produk`, `modern-gambar`, `modern-video`, `modern-lokasi`, `modern-a2ui`, `modern-poll`, `modern-rich`, `modern-carousel`, `modern-teks` (header/mode bervariasi, bukan hanya location/image/gif). Dashboard web otomatis menampilkan karena membaca `PACKS`.
- `src/ui/menu.js`: `resolveStyle(cfg, category)` — menu per kategori memakai tema dari Pengaturan › Tema per kategori bila diisi, lalu tema global.
- `src/plugins/owner/group-join.js`: sapaan saat bot diundang memakai template modern + 3 tombol (Menu, Semua Fitur, Ping) lewat `ctx.send.cta({ jid })`, dengan cadangan kirim teks biasa.
- `src/plugins/main/afk.js`: balasan AFK memakai tombol (Saya Kembali, Menu, All Menu) dan menyebut pengguna lewat `contextInfo.mentionedJid`.
- `src/plugins/game/minigame.js`: bubble rich disamakan dengan `.ping`/`.sc` (opsi `native: true` dibuang) supaya tampil sebagai kartu rich, bukan teks biasa.
- `scripts/preview-ui.mjs` (baru): pratinjau teks UI tanpa koneksi WhatsApp — `node --import ./src/alias.js scripts/preview-ui.mjs [frame|style|menu]`.


## Sinkron tes API 31 Des 2026 (laporan 16:03 UTC)

- `WORKING` di `src/api/wudysoft.js` ditambah dari laporan: `terabox` [22, 21], `mediafire` [4], `mega` [2], `sfile` [1], `crx` [1] (facebook 10, instagram 38, pinterest 18/16, spotify 8/7/6, save-tube 3, soundcloud 23 tetap).
- `mega` memakai `v2`: v1 membalas `downloadUrl: null`, v2 mengirim base64 + downloadUrl valid.
- `mediafire` mencoba `v4` lebih dulu (v2/v3 balas 500); balasan `{name, link}` dinormalkan ke bentuk `{type, name, download, size, mimetype}` yang sudah dipakai plugin.
- `igdl` memakai `instagram/v38`: v35 membalas `{status:false,result:[]}`. Media dibaca dari `if_not_gated_logged_out` (`image_versions2.candidates[0].url`, `video_versions[0].url`, `carousel_media`), caption dari `caption.text`.
- Dicek langsung ke wudysoft.my.id: mediafire/v4, mega/v2, terabox/v22 + v21, crx/v1, sfile/v1, instagram/v38, facebook/v10, spotify/v6, tiktok/v21 hidup. `twitter/v6` membalas `null` dan belum ada versi pengganti yang mengirim media.













## Koneksi & data mengikuti shellhaki/asena

- Opsi client, store (8 domain SQLite; messages/threads/contacts `none`), `ignoreKey` broadcast/newsletter, dan `ZAPO_LOG_LEVEL` mengikuti asena.
- Reconnect `min(60s, 2s·2^n)`; logout → data login di store dikosongkan lalu pairing baru; alasan fatal tidak disambung ulang.
- `config.device`, `config.session`, `config.socket` dihapus. File sesi tidak lagi dikirim ke owner.

## Struktur: pisah web / bot
- `src/server/` → `web/server/` dan `public/` → `web/public/` (css/js/vendor/img tetap di `web/public/src/…`, URL `/src/css/…` tidak berubah).
- Alias baru `@web/` → `web/` (import: `@web/server/api.js`); `PUBLIC` di `core/paths.js` ikut pindah. `src/` kini hanya berisi bot.

## Pairing kustom + serialize
- `config.pairing.customCode` (bawaan "LAVENDER"): kode pairing kustom 8 karakter A-Z/0-9, diteruskan ke `auth.requestPairingCode(nomor, true, customCode)` zapo. Server yang memvalidasi; bila menolak, kode acak dipakai dan ada peringatan. Kosongkan untuk kode acak.
- `msgText` kini membaca teks dari contactsArray, liveLocation, groupInvite, newsletterAdminInvite, product, order, ptv, stickerPack.

## Browser auto + auto repair
- `config.device.browser: "auto"` (bawaan): memilih browser stock zapo (Chrome → Edge → Firefox → Safari → Opera → Desktop) dan OS dari mesin. Bila pairing ditolak 400/bad-request, identitas berikutnya dicoba otomatis.
- `config.session.autoRepair: "auto"` (bawaan): saat 401, reconnect dengan backoff dulu; bila tetap ditolak `retries` kali, sesi DICADANGKAN (bukan dihapus) lalu pairing ulang. `false` = tidak pernah repair, `true` = langsung repair.
- Dashboard (Koneksi) menerima pilihan `auto`.

## Koneksi sesuai zapo.to
- Backoff reconnect memakai rumus docs: min(30 dtk, 1 dtk·2^percobaan), direset saat `open`.
- Jalur view-once tetap memakai opsi `viewOnce` bawaan zapo (send.js) dan `viewonce.js` untuk membaca.
- Config `device.browser` harus nama stock (Chrome/Firefox/Edge/Safari/Opera/Desktop); "Android" bukan nama stock sehingga otomatis jadi Chrome.

## Sesi tidak lagi dibuang otomatis saat 401

- `config.session.autoRepair=false` (bawaan): bila server menolak kredensial (401 / device_removed), sesi tidak dipindah; dicoba lagi `retries` kali dengan jeda naik, lalu bot berhenti menunggu keputusan manual. Aksi dashboard `repair` memindahkan sesi & memulai pairing baru. `autoRepair=true` mengembalikan perilaku lama.

## Fungsi disamakan dengan zapo-js 1.14 / zapo.to

- Tersambung ke API resmi (sebelumnya "belum didukung"): newsletterReports, PendingAdminInvites, Enforcements, AcceptAdminInvite, RevokeAdminInvite, DirectorySearch, SendPollVote.
- Opsi kirim resmi diteruskan: `ackTimeoutMs`, `maxAttempts`, `retryDelayMs`, `disableGroupEphemeralAutoInject`, `disableDirectEphemeralAutoInject`, `forward`.
- Masih "belum didukung" karena memang tidak ada di zapo-js: reportSpam, reportContact, createCallLink.

## Disamakan dengan docs zapo.to (koneksi / logout)

- `failure_not_authorized` dan `stream_error_device_removed` = fatal → langsung pairing ulang (retry 8 dtk dihapus), sesuai halaman Errors & disconnects.
- `stream_error_replaced` (kredensial sama dipakai di tempat lain) → reconnect dihentikan dengan pesan jelas, tidak lagi saling mengusir.
- 515 = "reconnect now" dengan kredensial tersimpan; setelah pairing zapo menyambung ulang sendiri, bot hanya jaring pengaman 3 dtk (paksa-reconnect buatan sebelumnya dihapus agar tak ada koneksi ganda).
- Notifikasi online + backup sesi ke Owner dikirim 25 dtk setelah tersambung dan hanya bila koneksi masih hidup.
- Tanpa proxy; `config.socket` kosong = bawaan zapo-js.

## Pairing langsung jalan tanpa restart

- Setelah `auth_paired`, penutupan 515 dari server langsung disambung ulang (±1,2 dtk) alih-alih menunggu 9 dtk; log "[ PAIRING ] Perangkat tertaut — menyambung ulang otomatis".

## Konfigurasi socket mengikuti bawaan zapo-js

- `config.socket` kini `null` = bawaan zapo-js (iq 15 dtk, dead-socket 20 dtk, media 30 dtk, ack 10 dtk, 3 percobaan, jeda 750 ms). Hanya angka yang diisi (config/web) yang dikirim ke WaClient. Sebelumnya nilai tebakan saya menimpa bawaan.
- Web › Koneksi: kolom kosong = bawaan zapo.

## Web: kartu Koneksi

- Dashboard › Tampilan: kartu **Koneksi** (browser/OS perangkat + semua `config.socket`, markOnline). Nilai dibatasi rentang aman, disimpan di data kustom, diterapkan saat start. API `/api/custom/connection`.

## Konfigurasi socket modern

- `config.socket`: keep-alive, batas socket mati, timeout IQ/media/ack, percobaan & jeda kirim, markOnline — diteruskan ke WaClient zapo-js.
- `config.device.browser` divalidasi terhadap daftar yang dikenal zapo-js; nama tak dikenal (mis. "Android") otomatis jadi "Chrome" dengan peringatan.

## View Once lewat jalur zapo

- `ctx.replyViewOnce(kind, src, caption)` (image/video/audio) memakai `options.viewOnce` zapo (wrapAsViewOnce). Mode media rich/annotation dilewati untuk View Once.

## Tanpa patch zapo-js + init lebih cepat

- `scripts/patch-zapo.mjs`, `postinstall`, dan `npm run patch:zapo` dihapus; bot memakai zapo-js 1.14.0 bawaan. Penyebab `[PAIRING ERROR] companion hello iq failed (400: bad-request)` adalah browser "Android" hasil patch. Identitas perangkat bawaan kini Chrome / Windows 10 dan `platform` tidak dikirim (diturunkan zapo). Ubah di `config.device`.
- better-sqlite3 dan chokidar dipindah ke `dependencies` (driver utama; cadangan node:sqlite / fs.watch).
- Muat plugin paralel (jendela 24 berkas): 1767 berkas ±3 dtk di mesin uji (sebelumnya ±9 dtk).
- Setelah update jalankan `npm install`. Bila sesi lama tertaut sebagai "Android" lalu keluar (401 device_removed), login ulang lewat pairing code; jangan hapus folder session tanpa yakin.

## Tipe pesan tunggu: normal / timed

- Metode indikator bertambah: `normal` (pesan teks tunggu dibiarkan) dan `timed` (dihapus lewat `ctx.deleteAfter` sebesar "Hapus setelah"); melengkapi react / edit / off. Web: Reaksi & Loading › Metode. Handler menutup pesan tunggu otomatis.

## Web: Tombol + media per perintah

- Dashboard › Tampilan: kartu **Tombol** (tipe bawaan, per kategori, per perintah, horizontal, bottom sheet) dan **Gaya Respons** kini memuat tipe media per perintah. API `/api/custom/buttons`.

## Tipe pengiriman media

- `ctx.replyImage/Video/Audio/Document` mengikuti pengaturan Gaya Respons › Media: `normal` (biasa), `annotation` (chip anotasi, gambar/video), `rich` (media dalam bubble rich unified; gagal → normal). Bisa per perintah. Web atau `.respon media <mode> [perintah]`. Opsi per kirim: `mediaMode`.

## Plugin lain memakai ctx.respond / tombol

- gstats, services (sysinfo), countryinfo → `ctx.respond` (rich/annotation/normal sesuai pengaturan web). `.mode` memakai tombol ganti mode.

## .sc rich penuh

- Mode rich: judul, deskripsi, tabel info repo, blok kode, tombol salin clone, sumber GitHub, dan saran demo dalam satu bubble (relay + edit). Gagal → kartu biasa.

## Pesan tunggu mengikuti pengaturan + tombol di fitur API

- `ctx.wait()` kini mengikuti Reaksi & Loading (react → ⏳, edit → pesan loading ber-bar, off → senyap) untuk semua plugin, termasuk 1279 fitur API wudysoft. Pesan teks lama: `ctx.wait(teks, { message: true })`.
- Fitur API menutup dengan ✅ / ❌ sesuai hasil.
- Bila API gagal dan fitur punya beberapa versi, muncul daftar pilihan "Coba versi lain" (single_select) alih-alih teks.

## Fix pesan ganda (menu)

- Kunci anti-duplikat pesan masuk kini satu per pesan (sebelumnya terpisah untuk `notify` dan `append`, sehingga pesan yang tiba dua kali dijalankan dua kali) dan berlaku 30 detik.
- Kirim ulang otomatis receipt (`services.receipts.retry`) dimatikan bawaan: teks DM tanpa receipt 60 detik dikirim ulang, terlihat sebagai menu ganda.

## Tombol per tipe, gaya respons, .sc modern, pesan tunggu bervariasi

- Tipe tombol per fitur: `list` (satu daftar) · `type` (sesuai plugin) · `legacy` (buttonsMessage asli). Prioritas: opsi kirim → `.btntype` → `buttons:` di plugin → `config.buttons.plugins/categories` → `config.buttons.mode`. Tidak ada filter tombol tambahan.
- Gaya respons normal / annotation / rich: web (Tampilan → Gaya Respons) dan `.respon`; plugin memakai `ctx.respond(spec)`.
- `.sc` dirombak: info repo, cara pasang, demo dikelompokkan dalam satu single_select, mengikuti gaya respons.
- Pesan tunggu: jenis `text` / `plain` / `sticker`, hapus setelah durasi lewat `ctx.deleteAfter(pesan, ms)` (web: Reaksi & Loading).
- 10 tema baru (variasi quoteOpen/quoteClose, bullet, bingkai).
- Watcher plugin: chokidar utama, cadangan `fs.watch`.
- Rich: `RT.rich.botMetadata` / `RT.rich.verification` (opsional, digabung ke metadata bot); relay + edit tetap menimpa bubble.
- `ctx.pickList()` helper daftar single_select.

## Rich lengkap (selaras pustaka acuan AIRich/Button/Payment/Order/Event)

Modul baru `src/client/rich-extra.js` (dipasang lewat `attachRichExtras(sock)` di `app.js`), tanpa mengubah tanda tangan yang sudah ada:
- **AIRich** + `setBotJid`, `addGrid`, `addVideoGrid`, `addImagine`, `addInlineImage`, `addHtml`, `addRichHtml` (layar tertanam/tab HTML → `embedded_screens`), `addEmbeddedScreen`, `addRawSections`, `addMap`, `addRichMap`, `addRichMenu`, `addDynamic`, `addLabel`, `addInlineLinks`, `addSocialProfile`, `addInstagramProfile`, `addCopyAction`, `addAddonAction`, `addSuggestPrompts`, `addSources`, `addVerticalAlbum`, `addPttTranscript`. `build()` kini membawa `embedded_screens`, `richResponseSourcesMetadata` (addSources), `suggestedPromptMetadata`, `pttPromptMetadata`, `capabilities`.
- **sock.\*** (sebelumnya tidak ada; plugin yang memeriksa `sock.airich` kini aktif): `airich`, `button`, `sendRichFromObject`/`sendRichMessage`, `sendRichTable/List/Code/Latex/Label/Map`, `sendCodeBlock(V2)`, `sendTable(V2)`, `sendList`, `sendLink(V2)`, `sendLatex`, `sendInlineLinks`, `sendVerticalAlbum`, `sendGridImageMessage`, `sendVideoGridMessage`, `sendDynamic`, `sendBotPromptSuggestions/Sources/PttTranscript`, `sendInstagramProfile`, `sendUnifiedResponse`, `sendRichGeneration`, `sendRichButtonGrid`, `captureAiRich`, `relayAiRich`, `captureAndResendRichResponse`, `sendBotPlan`, `sendBotPlanning`, `sendBotToolResult`, `sendMetaAI`, `aiPrompt`, `sendAsMimic`, `sendStatus`, `sendWhatsAppFlow`, `sendPaymentMessage`, `sendOrderMessage`, `sendEventMessage`, `sendPollResultMessage`, `sendInteractiveMessage`, `sendCarouselMessage`.
- **Button**: `setLimitedTimeOffer`, `setBottomSheet`, `setTapTargetConfiguration` dan alias `reply/url/call/copy/openWebview/select/remind/sendLocation/reviewAndPay/reviewOrder/orderDetails/paymentStatus/transactionDetails/flow`.
- Diuji dengan socket palsu (build + relay); belum diuji ke WhatsApp asli. Primitif unified-only (peta, dinamis, layar tertanam, dst.) hanya tampil bila klien WhatsApp mendukungnya.

## Rich HTML kembali relay+edit di DM, thumbnail lokasi dibatasi ukuran

- `ctx.send.html` (dipakai `.ping`, `.minigame`) di chat pribadi kembali memakai builder rich (AIRich → relay + edit susulan), bukan berkas `.html`. Pengalih kartu/berkas hanya aktif bila `runtime.rich.htmlPrivate = false`.
- Thumbnail lokasi 400 px terlalu besar sehingga tidak tampil: kini 240 px dan dijamin ≤ 16 KB (`RT.locationThumb`, `RT.locationThumbMaxKB`; `fitThumb` menurunkan kualitas lalu ukuran). Berlaku di msg-builder (header lokasi/legacy) dan serialize.
- Belum diuji ke WhatsApp asli.

## Thumbnail tajam, fake quote bukan kotak, video tampil, variasi menu

- **Thumbnail tidak buram**: lokasi/header 150→400 px (`RT.locationThumb`), gambar/video/dokumen 96→320 px kualitas 88 (`RT.thumb`), JPEG default q90, thumbnail fake-thumb 360 px.
- **Video tidak tampil**: video kini selalu diberi `jpegThumbnail` (frame ±1 dtk via ffmpeg) di `sendMessage` dan `prepMedia`; header video/gambar di tombol menerima sumber objek `{url}`/stream (sebelumnya terbungkus ganda).
- **Fake quoted bukan kotak**: kutipan lokasi/order/produk/live (dan `productQuote` menu) tak lagi memakai thumbnail kosong; dokumen/gambar palsu memakai gambar bot (`media.thumb`/`banner1`) bila siap, bukan kotak gradien.
- **Tampilan di konten/tombol** (bukan di quoted): header dokumen kini punya pratinjau gambar, halaman, ukuran, dan ekstensi bebas (pdf/docx/xlsx/pptx/zip/png/jpg/webp/gif/rar/7z/csv/json). Dashboard › Menu: *Halaman*, *Ukuran (MB)*, *Pratinjau gambar*, *Lokasi tanpa gambar*, serta *Alamat lokasi* dan *Tombol legacy*. Placeholder baru `{date}` (mis. "Rabu, 23 - Desember - 2026") dan `{time}`; `{bot}` dll. berlaku di nama dokumen/lokasi.
- **Preset baru** (grup "Tampilan"): `legacy.loc` (lokasi + 2 tombol asli, diteruskan), `sheet.text` (teks + tombol "Menu" lembar daftar), `doc.pdf/docx/xlsx/pptx/png/zip`.
- Belum diuji ke WhatsApp asli.

## Rich di chat pribadi, tombol sesuai tipe, menu legacy lokasi

- **Rich HTML (`.ping`, `.minigame`, `ctx.send.html`)**: di chat pribadi primitive HTML ditolak WhatsApp, sedangkan `.sc` memakai kartu native (tampil). Sekarang di DM `ctx.send.html` mengirim kartu native (`options.card`, dipakai `.ping`) atau berkas `.html` (`.minigame`); grup tetap HTML. Paksa HTML di DM: `config.runtime.rich.htmlPrivate = true`. `ping`/`minigame` tidak lagi memanggil `sock.airich()` langsung.
- **Tombol** (`config.buttons`, `src/core/config.js`): `mode: "type"` (bawaan) = tombol tampil sesuai tipe plugin (balasan/URL/salin/telepon/daftar), tidak dilipat semua ke daftar; `mode: "list"` = perilaku lama. `horizontal: true` = 2–3 tombol otomatis diberi penanda `{ name: "" }` (mendatar); penanda buatan plugin dipertahankan. `sheet: true` = `params.bottom_sheet` plugin dihormati lagi (daftar di dalam daftar seperti TeleSticker).
- **Menu legacy**: header menu baru **Legacy: lokasi + 2 tombol asli** (`buttonsMessage` + `locationMessage`, tombol balasan biasa, bukan nativeFlow/single_select). Atur di dashboard › Tampilan › Menu: header "Legacy", nama/alamat lokasi, dan "Tombol legacy" (`Teks|perintah`, maks 3; bawaan Menu Lengkap + Ping).
- Belum diuji ke WhatsApp asli.

## Layanan latar baru (src/services) + zapo-js 1.14

**Dari zapo-js 1.14 (cukup `npm i`, `package.json` → `^1.14.0`)**: BufferJSON (Map berkunci JID tidak lagi jadi Buffer), warn *Invalid LID-PN* & refresh sesi berulang hilang, flush gambar katalog bisnis, upload cover bisnis membawa `media_id`, alias `replyButtons` → interactive `quick_reply`. Ini perbaikan di library, bukan di kode bot.

**Dibangun di bot** (semua nilai hardcoded di `config.services` / `config.vault`, tanpa env):
- `ratelimit.js` token bucket per JID (burst 8, 0,5/dtk; owner bebas; notifikasi 1x/30 dtk) — dipasang di `handler.js`
- `sandbox.js` tiap `execute`/`before` plugin dibungkus; crash 5x/60 dtk → plugin OFF 5 menit; `.sandbox [reset]`
- `diag.js` diagnosa disconnect (kode → sebab → saran), 20 terakhir; `.diag`
- `lid.js` resolver LID↔PN satu pintu (`sock.resolve`), cache + dedup
- `health.js` cek sesi + snapshot `src/storage/backup/session-*` tiap 6 jam (simpan 3); `.sessionhealth [backup]`. Kunci tidak pernah ditampilkan, tidak ada pemulihan otomatis
- `mediacache.js` + plugin `.antidup on|off|hapus` (hash `fileSha256`), cache disk LRU 50 MB
- `msglog.js` autoLogMessages → `data/logs/messages.txt` diputar 5 MB; tombol **Log Pesan** di panel Live Log (`/api/msglog`); `.msglog`
- Store pesan dibatasi `vault.maxMessages` (2500); View Once: `viewOnceAuto`, `whitelist`, cache 50 MB
- `presence.js` + `.diary` (whitelist, histogram jam/hari WIB, prediksi jam aktif)
- `vaultdel.js` + `.deleted` (anti-delete vault, 200 entri)
- Cache metadata grup dibuang saat peserta/grup berubah (admin tidak basi)
- `receipts.js` retry otomatis 1x bila teks pribadi tanpa receipt 60 dtk; `.undo` tarik pesan bot ≤10 dtk
- Plugin: `.capsule` (waktu WIB), `.qsave/.quote/.qlist/.qdel`, `.spoll/.vote/.spollend` (pemilih di-hash), `.sentinel`, `.services`
- Belum diuji ke WhatsApp asli; diuji dengan ctx palsu.

## Semua tombol → satu daftar pilihan (single select)
- Semua tombol balasan (satu pun) dilipat ke satu `single_select` di luar pesan, di semua kategori; tidak ada tombol yang dibuang (batas 10 tombol di `sendButtons`, 5 baris, dan 3 tombol URL dihapus). Daftar > 10 pilihan dibagi ke beberapa bagian ("Pilihan 1–10", "Pilihan 11–20", …) dengan label jumlah opsi; deskripsi baris otomatis memakai perintahnya (mis. `.menu`).
- `bottom_sheet` diabaikan secara bawaan; aktifkan lagi lewat `app.config.buttons.sheet = true`.

## Paket fitur baru: grup, user, database, tools, RPG, game
- **Grup**: `.warn/.unwarn/.warnlist/.resetwarn/.warnlimit` (batas + kick otomatis), `.slowmode` (hapus pesan terlalu cepat), `.rules/.setrules/.delrules`, `.gstats` (jam & hari tersibuk, anggota teraktif — direkam otomatis), `.lockdown on|off` (tutup grup + antilink/antitoxic, setelan awal dipulihkan).
- **User**: `.rep @user` (+1 per 12 jam) & `.reptop`, `.note` (catatan pribadi, cari/hapus).
- **Database (owner)**: `.dbtools stat|find|export|audit [--fix]|inactive [hari] [--yes]|top` (alias `.dbstat` dst.).
- **Tools**: `.hash/.b64/.uuid/.genpass/.jwt` (satu plugin `crypt`), `.regex` (sandbox vm + batas waktu), `.cron` (jadwal berikutnya), `.unit` (konversi satuan), `.terbilang/.roman`, `.diff`.
- **RPG**: `.gacha` (pity, soft pity, 10x menjamin langka), `.prestige` (rebirth, pengali exp/uang permanen di `rpg/core.js`), `.bank` (bunga 1%/jam), `.trade` (dagang antar pemain), `.achievement` (klaim hadiah).
- **Game**: `.wordle` (kata 5 huruf Indonesia), `.typerace` (adu cepat mengetik, WPM).
- Semua memakai `TtlMap` / core RPG yang ada; diuji dengan ctx tiruan (belum diuji ke WhatsApp asli).

## Sinkron dengan sc API wudysoft terbaru (glass-next)
- `scripts/gen-api-catalog.mjs` ditulis ulang untuk format route baru (`export default { name, required, optional, options, methods, path, execute }`): metadata dibaca dari literal objek, param dari `execute({req,res,...params})`, alias `req.query/req.body`, validasi `if (!x) return 400` jadi param wajib, `options` (enum) ikut tercatat. Hasil: 1573 keluarga / 2930 endpoint.
- 1247 plugin hasil generate dibuat ulang dari katalog baru (nama route banyak berganti, mis. `aienhancer` → `ai-enhancer`, `misc/tts` → `sound/tts`, `html2img` → `html-2-img`).
- Plugin tulisan tangan + render/media: path ke API lama dipetakan ke route baru (±70 berkas); semua path wudysoft diverifikasi ada di sumber baru. API pihak ketiga (siputzx, tikwm, dll) tidak diubah.
- `callApi`: pesan error dari berbagai bentuk respons (`{status:false,error}`, `{success:false,message}`, `{error:{message}}`, status "error"), pesan error HTTP dari badan respons API, daftar opsi param tampil di `--v list`/usage.
- Paket plugins.zip: 44 plugin yang belum ada dicocokkan ke route baru. Semuanya hasil generate lama; 40 route masih ada → perintah lamanya dipertahankan sebagai alias (`scripts/api-aliases.json`, dibaca generator), 4 route sudah dihapus dari API (aaplemusic, tebak-siapa, other-artikata, other-artinama) sehingga tidak ditambahkan.
- Perbaikan generator: parameter wajib hanya dari pemeriksaan 400 tingkat atas (bukan dari `case` action tertentu) → plugin yang dulu salah dianggap butuh key/email/password kini dibuat (1279 plugin).

- Jalankan ulang: `npm run gen:api <folder pages/api>` lalu `npm run gen:api-plugins` (butuh acorn 8, ada di devDependencies).

## Tanpa environment variable
- Semua `process.env` dihapus dari kode (src/, index.js). Pengaturan runtime hardcoded di `src/core/runtime.js` (`RT`, juga tersedia di `config.runtime`): log, watcher, ffmpeg (path/timeout/jobs/threads/hw), rich, thumbnail lokasi, dll. Port/host/token web, nomor pairing, device, Turso dan URL API tetap dari `src/core/config.js`.

## Fallback modul modern + hemat memori lokal
- Bawaan Node/zapo tetap utama; modul populer jadi cadangan opsional (`optionalDependencies`): better-sqlite3 (bila node:sqlite tak ada), chokidar (bila `fs.watch` rekursif gagal, atau `LOADER_WATCH=chokidar`), form-data (bila FormData/Blob bawaan tak ada), fluent-ffmpeg (bila spawn ffmpeg gagal dijalankan), pino/pino-pretty (mode debug; jika tak ada pakai `ConsoleLogger` zapo). Hemat disk: `npm i --omit=optional`.
- `src/helper/ttlmap.js`: Map terbatas (maks + TTL), penyapu hanya aktif saat ada isi → mengganti Map tak terbatas di handler (cooldown/spam/gate), auth, site, render, fake-thumb, magic, serialize. `setInterval`/`setTimeout` per perintah dihapus.
- `src/helper/autobind.js`: bind metode malas (saat pertama diakses) menggantikan loop `.bind(this)` di 29 service; tanda tangan publik tetap.

## Full built-in (Node / zapo bawaan)
- SQLite: `better-sqlite3` (native, ±27 MB) diganti `node:sqlite` bawaan Node lewat pembungkus `db/sqlite.js` (prepare/run/get/all/iterate, exec, pragma, transaction, backup via VACUUM INTO). Store sesi zapo memakai `driver: "node"`. Node minimal 22.13.
- `chokidar` → `fs.watch` rekursif (hot-reload plugin: tambah, ubah, hapus diuji).
- `form-data` → `FormData`/`Blob` bawaan; `qrcode-terminal` → `qrcode` (sudah ada); `syntax-error` → `vm.Script`; `similarity` → `helper/similarity.js` (Levenshtein).
- Lockfile dibersihkan: tanpa better-sqlite3, chokidar, sharp/@img, pino, ffmpeg-static, media-utils.
- Tetap memakai paket: axios (dipakai di 282 plugin), jimp, file-type, node-webpmux, jszip, cheerio, @libsql/client (Turso), yt-search, chalk.
- Belum diuji ke WhatsApp asli (store sesi diuji membuat berkas dengan driver node).

## Modul extraneous dibersihkan
- `@emnapi/runtime`, `@img/sharp-wasm32`, `tslib` (extraneous) berasal dari `@zapo-js/media-utils`, yang mewajibkan peer `sharp`. Paket itu dihapus dari dependensi dan lockfile; `createMediaProcessor` kini dimuat dinamis dan opsional (tanpa sharp bot memakai ffmpeg/jimp/file-type, sama seperti server Anda yang memang tidak punya sharp). Pesan debug: `MEDIA_DEBUG=1`.
- Skrip baru `npm run prune` (`npm prune --omit=dev && npm dedupe --omit=dev`) membuang paket sisa (extraneous) serta dev (jsdom, prettier, fake-server, acorn) dan `ffmpeg-static`, `ffprobe-installer`, `pino`, `pino-pretty` yang masih terpasang dari package.json lama.
- Catatan: mode `config.debug` tidak lagi memakai logger pino (otomatis kembali ke logger senyap).

## Dependensi lebih ramping
- Dihapus dari package.json: `ffmpeg-static` dan `@ffprobe-installer/ffprobe` (≈70 MB biner; opsional, kini lewat `npm run ffmpeg:static` bila server tanpa ffmpeg), `pino` dan `pino-pretty` (tidak dipakai bot; zapo hanya memakainya bila PinoLogger dibuat). Lockfile ikut dibersihkan.
- `.npmrc`: `omit=dev` (jsdom, prettier, fake-server tidak terpasang di server), tanpa fund/audit.
- `@zapo-js/voip` dimuat dinamis hanya bila `config.voip !== false` (hemat ±5 MB RSS saat dimatikan).
- Peringatan jelas `[ FFMPEG ]` bila ffmpeg tidak ada: pasang lewat apt, `FFMPEG_PATH`, atau `npm run ffmpeg:static`.
- Catatan jujur: biner ffmpeg tidak dimuat ke memori bot (hanya dijalankan sebagai proses), jadi penghematan utama ada di disk/instalasi; RSS bot terutama dari zapo-js (+≈50 MB) dan 1720 plugin.

## Pairing terlihat & nomor bot otomatis
- `config.pairing.number = "6283124694738"`: kode pairing diminta otomatis saat belum ada sesi (env `PAIRING_NUMBER` menimpa).
- Kode pairing kini dicetak satu baris tegas `[ PAIRING ] PAIRING CODE : XXXX-XXXX …` (tidak lagi kotak multi-baris) sehingga muncul di konsol, panel startup, dan log web; juga dicatat untuk kode dari server WhatsApp (`auth_pairing_code`).
- Dashboard `/start`: tidak lagi menolak (409) bila `auth_pairing_required` belum datang; mencoba ulang ±12 dtk sampai socket siap, dan mencatat kode ke log.
- Rich: log `[ RICH ] terkirim (...)` dan `[ RICH ] edit terkirim ...` untuk diagnosis (matikan: `RICH_DEBUG=0`).
- Belum diuji ke WhatsApp asli.

## Patch zapo-js otomatis, identitas perangkat Android, demo View Once
- `scripts/patch-zapo.mjs`: mencari folder `zapo-js` sendiri (resolusi Node + naik ke atas mencari `node_modules`), menambah platform `android` / `android phone` / `androidphone` ke `resolveDevicePropsPlatformType` pada build CJS dan ESM. Idempoten. Jalan otomatis lewat `postinstall`, `npm run patch:zapo`, dan setiap bot start (`index.js`, gagal tidak menghentikan bot).
- Identitas perangkat saat login: `config.device` (bawaan Android / Chrome / 13 / platform 9), bisa ditimpa env `WA_BROWSER`, `WA_OS_NAME`, `WA_OS_VERSION`, `WA_PLATFORM`. Berlaku untuk bot utama dan jadibot (`socket.deviceOptions`). Sesi yang sudah tertaut mungkin perlu login ulang agar identitas baru terpakai.
- `.sc` menambah demo `viewonce` (toviewonce) dan `rvo` (buka View Once).
- Belum diuji ke WhatsApp asli.

## Tampilan game (gambar html2img)
- Template baru `render/templates/gameui` (bingkai oranye/perkamen/kayu, lencana level heksagon, bar HP/MP/XP, tab, kisi slot item, bar status, koin). Dipakai `.inv` (kartu tas), `.shop` dan `.market`.
- Kulit otomatis `render/templates/gameui/skin.js` dipasang di `renderHtml` untuk perintah RPG/Game yang belum memakai template: bingkai oranye + permata sudut + font judul tebal. Susunan isi layar lain tidak diubah.
- Belum dipindah ke template penuh: cook, craft, quest, leaderboard, hero, equip, dan layar game lain (baru berkulit bingkai).
- Diuji dengan render Chromium lokal; belum dengan renderer html2img sebenarnya dan WhatsApp asli (font Google dimuat bila renderer mengizinkan, jika tidak memakai font cadangan).

## RPG: bahan lengkap & saling terhubung
- Plugin baru `.farm` (alias kebun/panen): panen buah, sayur, rempah, kendi air (cooldown 10 menit, exp lewat inti RPG).
- Toko menjual rempah, kendi air, buah dan sayur; bursa `.market` kini juga memperdagangkan platinum, kayu, kulit, daging, tuna, apel, wortel.
- `.cook` punya resep Salad Buah dan Sup Sayur Rempah (memakai buah/sayur/rempah).
- Kartu `.inv` menampilkan bagian bahan (kayu, kulit, daging, buah, sayur, rempah, kendi, air).
- `.item` ikut mencantumkan sumber buah/sayur/rempah (farm, shop).
- Belum diuji ke WhatsApp asli; `.farm` dan `.item` diuji dengan simulasi.

## RPG sinkron (inti bersama)
- Modul baru `rpg/core.js`: satu skema inventory, satu rumus exp (`level × 100`), satu kenaikan status per level (`LEVEL_GAIN`), dan fungsi `add/take/count/has/gainExp/gainMoney/spend/ensure`. `db.ensureUser` dan `tools.ensureUser` memanggil `ensure` sehingga pemain lama otomatis dilengkapi.
- Bug yang diperbaiki: handler (auto level up) memakai `100×1.5^(n-1)`, plugin `level×100`, `.levelup` `level×500`; kini semua `level×100`. Kategori `material.*` (kayu, kulit, daging) dipakai craft/cook/quest/rest tetapi tidak ada di skema (cook bisa crash, item hilang); kini ada dan `nature.wood/leather` lama dipindah otomatis. Adventure menaruh kulit di `nature.leather` padahal craft memakai `material.leather`; disamakan. Daging kini bisa didapat dari adventure dan dungeon. `addInventoryNested` dan `checkLevelUp` yang disalin di 6 plugin diganti pemanggilan ke inti.
- Plugin baru `.item` (alias resource/bahan/cariitem): ringkasan sumber daya, dan `.item iron` menampilkan jumlah milikmu + perintah penghasilnya.
- Catatan: `nature.spice`, `nature.water_jug`, buah dan sayur belum punya sumber di plugin mana pun (ditandai "belum ada sumber" di `.item`).
- Belum diuji ke WhatsApp asli.

## RPG/Game ringkas ala level up
- Modul baru `ui/compact.js`, dipanggil di `ctx.sendCta` untuk perintah berkategori RPG/Game: sapaan dan kalimat penutup dibuang, bingkai `┌│└ ◦` jadi baris `*Kunci* : nilai`, judul bersela huruf jadi `*Judul*`, maks 3 bagian dan ±10 baris, baris panjang dipotong. Papan permainan dan kode tidak diubah.
- Tombol: `bottom_sheet` diabaikan, semua tombol balasan dilipat jadi satu daftar "Pilih Aksi" (jumlah pilihan dipertahankan, maks 10 baris sesuai batas WhatsApp, deskripsi tetap), tombol tautan tetap tampil.
- Matikan dengan `app.config.compact = false` atau `options.noCompact`.
- Belum diuji ke WhatsApp asli; baru diuji pada contoh teks dan tombol.

## brat / bratvid (ffmpeg)
- Modul baru `media/brat.js`: latar putih, teks hitam, kotak persegi, teks rata kiri-kanan (justify), ukuran huruf otomatis (lebar huruf diukur dari tabel font). Animasi per kata (`kata`), `huruf`, `fade`, `slide`. Murni ffmpeg drawtext, tanpa API.
- Plugin `maker/brat.js` ditulis ulang memakai modul itu. Opsi lewat flag: `--warna --latar --font --animasi --kecepatan --blur --akhir kiri --kapital --asli --fps --video --pack --author`; `.brat --help` menampilkan daftar.
- Opsi bawaan per pengguna: `.brat set --warna merah --font impact`, `--simpan` saat membuat, `.brat reset`. brat dan bratvid selalu dikirim sebagai stiker (bratvid = stiker animasi).
- Belum diuji ke WhatsApp asli.

## Lebih banyak bawaan zapo-js
- Sticker pack (`media/pack.js`) kini memakai tipe bawaan `sticker-pack` zapo: zip, upload, enkripsi dan proto diurus zapo. `buildZip`, `uploadToServer` dan HTTPS agent manual dihapus. Cover JPEG 252x252 dibuat lewat ffmpeg (wajib bagi zapo), nama berkas stiker dibuat unik.
- `.addai` memakai konstanta `WA_BOT_KNOWN_JIDS.META_AI_FBID` dari zapo.
- Tetap mentah (zapo tidak punya tipe): kuis, poll gambar, list message, tombol native-flow, rich/bloks, asosiasi lottie. Semua tetap lewat `client.message.send` dengan proto mentah.
- Belum diuji ke WhatsApp asli.

## Struktur class tanpa static / private

- Semua `static` (20) dan private `#` (±80 pemakaian) di `client/msg-builder.js`, `client/serialize.js`, `client/unified.js`, `ui/a2ui.js` dihapus. Privat kini properti biasa berawalan `_` (mis. `this._client`).
- `Toolkit` kini instance tunggal dari kelas `ToolkitService`; pembantu layout/tabel/kode/verifikasi AIRich dipindah ke kelas `RichLayout` (instance tunggal `richKit`, diekspor). API pemanggil sama (`Toolkit.resize(...)`, `richKit.newLayout(...)`).
- `ui/brand.js` dijadikan kelas `Brand` (instance `brand`); fungsi bernama (`brandName`, `botMsg`, …) tetap diekspor sebagai alias.
- Belum: modul lain yang masih berupa kumpulan fungsi (serialize, handler, app, api, media, dll.).

## Pohon mengikuti tema + pratinjau di web

- `ui/style.js`: pohon bersarang `│  └ …` / `│  ├ …` (±200 baris di plugin) kini ikut tema: rel DAN cabang dalamnya diganti sesuai tema aktif (sebelumnya hanya rel awal baris).
- Web: kartu **Pratinjau** (Teks / Pohon / Menu / Log) di Pengaturan dan Tampilan; memakai tema, font, dan tema konsol aktif dan menyegarkan diri setelah menyimpan. API: `GET /api/preview?kind=text|tree|menu|log[&theme=&font=&console=]`. Berkas: `public/src/js/preview.js`.
- Kartu "Teks tombol" rapi di layar sempit; tidak ada overflow horizontal di 360 px / 1280 px.

## Rich: metadata verifikasi (AIRich 4.7) + isi edit sama dengan 4.7

- `AIRich.build` (native & unified) kini membawa `botMetadata.verificationMetadata` (`AIRich.generateVerificationMetadata()`) dan `botResponseId`, seperti AIRich 4.7.
- Isi edit susulan = seluruh pesan (messageContextInfo + botForwardedMessage) seperti `AIRich.send` 4.7; `RICH_EDIT_INNER=1` memakai isi dalam saja (gaya contoh ipleak).
- Log `[rich] gagal kirim (private|group) ke <jid>: <error>` bila semua percobaan relay gagal.

## Edit relay rich: stanza tidak lagi ditandai edit

- Penyebab "unduh / verifikasi" yang masih muncul: zapo membuka bungkus `botForwardedMessage`, melihat `protocolMessage MESSAGE_EDIT`, lalu memberi stanza `edit="1"` dan `decrypt-fail="hide"`. Relay acuan (baileys) tidak menandai edit yang bersarang itu. Sekarang atribut tersebut dibuang otomatis pada edit bersarang (`client/wa/send.js` + `client/wa/stanza.js`); berlaku untuk rich-relay, `unified.edit`, dan `AIRich.sendEdit`.
- Kembalikan perilaku lama dengan env `RICH_EDIT_ATTR=1`.

## Builder: loadFrom lengkap + ukuran thumbnail lokasi

- `loadFrom(msg)` kini ada di `Button`, `ButtonV2`, `Carousel` (selain `AIRich`); `Toolkit.waitAllPromises`.
- Thumbnail header lokasi tombol: satu konstanta `LOCATION_THUMB` = 150 px (bisa diubah lewat env `LOCATION_THUMB`), dipakai `Button.setLocation`, `ButtonV2.setLocation`, dan resize otomatis di `serialize.js`.

## AIRich: API ID / edit / muat ulang (porting 4.7)

- `AIRich`: opsi `{ id, replace, insertAt }` di semua `add*` (mis. `addText("x", { id: "a" })`, `{ insertAt: ["a", 0] }`, `{ replace: "a" }`), `assignId`, `peek`, `getIds`, `hasId`, `delete`, getter `sections` / `items`.
- `loadFrom(msg)` (muat pesan rich lama), `buildEdit` / `sendEdit` (jid & id default = pesan terakhir yang dikirim), `setResponseId` / `refreshResponseId` / `setBotResponseId` / `refreshBotResponseId`, `createAlert`, `addFOAText`, `addMetadata`, `addWidget` (widget otomatis memakai unifiedResponse, bukan mode native).
- `Toolkit.stringifyEscaped` (dipakai unifiedResponse), `ButtonV2.setRawThumbnail`.
- Catatan: bot sudah berlabel versi builder 4.9.1; yang dibawa dari 4.7 hanya API di atas. Pemetaan `delete`/`replace` ke submessage hanya akurat bila jumlah section = jumlah submessage.

## Rich selalu di-edit, rich di chat pribadi, plugin lab, `.sc` demo, teks tombol dari web

- Relay rich (`client/wa/rich-relay.js`): SEMUA rich (native, unified, bloks) kini di-relay lalu di-edit susulan; isi edit = pesan di dalam `botForwardedMessage` (sama dengan kode acuan). Chat pribadi berjid `@lid` dipetakan ke nomor sebelum relay; kegagalan rung awal apa pun otomatis lanjut ke rung berikutnya.
- Plugin baru (`plugins/lab`): `.listmsg` (listMessage + node biz list), `.pollmedia` (poll gambar asli), `.tspk/.addtspk/.deltspk/.listtspk` (sticker pack kustom, termasuk lottie), `.sprem/.stattr/.setattr/.anticolong` (stiker berlabel AI/avatar, premium), `.lottie`, `.richwidget` (widget blocks geser), `.bloks` (im_a2ui), `.addai` (tambah Meta AI ke grup). Pembantu: `media/labkit.js`, `exifFromJson` di `media/exif.js`; `media/pack.js` mendukung item lottie.
- `.sc`: info repo + daftar demo (`.sc poll|quiz|pollimage|pollmedia|pack|lottie|ai|premium|rich|widget|bloks|list`).
- Web → Pengaturan → "Teks tombol": penempatan teks pesan bertombol global (bawaan / semua di body / teks di footer) dan per perintah; diterapkan di `ctx.send.cta` sehingga berlaku untuk semua plugin yang memakainya.

## RSS lebih rendah

- `npm start`: `MALLOC_ARENA_MAX=2` (glibc tidak menimbun arena per thread) dan `--max-semi-space-size=4` (dulu 16). Windows: `npm run start:win`. Diukur saat idle setelah boot: ±182 MB → ±169 MB; dengan `PLUGIN_WATCH=0` (matikan hot-reload plugin) ±163 MB.
- GC penuh sekali setelah 1700+ plugin selesai dimuat; penjaga RSS tiap 90 dtk (GC bila RSS > 230 MB, dulu 300 MB/5 menit).
- `PLUGIN_WATCH=0` mematikan pemantau berkas plugin (hot-reload) bila tak diperlukan.

## Rich: relay lebih tahan banting + jeda edit

- Relay rich (`client/wa/rich-relay.js`): bila server menolak relay pertama (negative ack, mis. `error=479` pada `ctx.send.html`), otomatis diulang tanpa node `<bot>`; mode yang berhasil diingat per jenis chat (grup/pribadi). Jeda **500 ms** sebelum edit susulan (`RICH_EDIT_DELAY` / opsi `editDelay`); edit yang ditolak diulang sekali dengan node `<bot>`.
- Log `[rich] relay signed ditolak … → coba tanpa signature` membantu melacak penyebabnya.

## Tombol: gagal unggah media

- `ctx.send.cta`: bila unggah media header gagal (status 400, aborted, timeout), tombol dikirim ulang tanpa media sebelum turun ke teks polos.

## Media: anotasi musik + audio ptt / bukan ptt

- Anotasi musik video/gambar sebelumnya TIDAK pernah terkirim: bentuknya salah (`embeddedMusic` datar). Kini `embeddedContent.embeddedMusic` + `embeddedAction` (diverifikasi encode→decode proto). Video biasa otomatis memakai anotasi "Original Audio • nama bot"; ubah lewat `{ music: { title, author } }`, matikan lewat `{ music: false }`, config `utils.musicNote=false`, atau env `MUSIC_NOTE=0`.
- Audio **ptt**: dipaksa ogg/opus (`audio/ogg; codecs=opus`) mono 48 kHz, waveform 64 titik + durasi; sumber bisa bytes, berkas hasil unduh URL, atau stream; cadangan ffmpeg bila media processor zapo tidak ada.
- Audio **bukan ptt**: dikirim apa adanya (mp3/m4a/…), mimetype dideteksi dari isi, `ptt:false` eksplisit, tanpa waveform, durasi tetap diisi.

## Rich gaya .sc

- `.runtime`, `.verified`, `.ban list`, `.riwayat` kini memakai `ctx.send.card` (judul + tabel/teks + footer) seperti `.sc`; bila kartu gagal otomatis jatuh ke `ctx.answer`.

## Pakai fungsi bawaan zapo-js (tanpa buat ulang manual)

- JID: `jidDecode` → `parseJidFull`; `isJidGroup/isStatusJid/isNewsletter/isLidUser/isPnUser` → `isGroupJid/isStatusBroadcastJid/isNewsletterJid/isLidJid/isUserJid`.
- `delay`/`sleep` → `delay` zapo; `getContentType` → `getContentType` zapo (+ `bloksWidget`).
- Bot jid rich → `WA_BOT_KNOWN_JIDS.HATCH_FBID`.
- Media: deteksi mime & thumbnail lewat media processor zapo (`detectMimetype`, `generateImageThumbnail`), unduh lewat `client.message.downloadBytes`; file-type/Jimp hanya cadangan.
- Tetap manual karena zapo-js tidak menyediakan padanannya: adapter `sendMessage` gaya Baileys → tipe zapo, `unwrap` berbasis bentuk pesan, builder rich (zapo hanya menerima proto mentah).


## Rich native (anti "WhatsApp tidak bisa memverifikasi keamanan media ini")

- Semua rich (`AIRich`, `ctx.card`, `ctx.answer`, `UnifiedRich`/`ctx.unified`) kini dikirim **native**: `botForwardedMessage → richResponseMessage.submessages` saja (`forwardOrigin: 5`, `botJid` acuan), **tanpa** `unifiedResponse`, `messageContextInfo/botMetadata`, node `<bot>`, maupun edit susulan — persis format `relayMessage` acuan yang tampil normal.
- Judul → baris tebal, footer → baris miring; tautan/CTA, saran, sumber, produk, post → teks; video → pesan video biasa setelah bubble; `UnifiedRich` → bubble teks + media biasa.
- Rich HTML (minigame, ping, yttest, `ctx.send.html`) tetap format lama karena tak punya padanan submessage.
- `ctaToSpec`: pesan ber-tombol tetap memakai tombol interaktif asli.
- Matikan: env `RICH_NATIVE=0`; ganti bot jid: `RICH_BOT_JID`.
- Perbaikan: `.listowner` (method `addCopyAction` tidak ada), `addLatex` menerima objek.


Ringkas, terbaru di atas.

## 2.1.22
- Relay rich disatukan di `client/wa/rich-relay.js` (`relayRichMessage`: relay lalu EDIT susulan `botForwardedMessage→MESSAGE_EDIT`): dipakai serialize (`relayUi`), msg-builder, unified/airich, a2ui (bloks), dan tersedia sebagai `sock.relayRichMessage(jid, fullMsg, opts)`. Signature hanya untuk richResponseMessage.

## 2.1.21

- Situs publik baru: **/docs** (katalog API sebagai pohon folder/file bertingkat sesuai path, tampilan grid/daftar, pencarian, pagination, panel detail, tombol "Coba" ke playground), **/playground?path=…** (form dari parameter, jalankan lewat proxy server, pratinjau JSON/gambar/audio/video), **/paste** + **/p/:kode** (berbagi kode, highlight, nomor baris, #L5, raw/unduh/kedaluwarsa), dan halaman **404** bertema.
- Meta/OG per halaman: setiap halaman dashboard, docs (per folder/endpoint), playground, paste, dan 404 punya judul, deskripsi, dan gambar OG 1200×630 sendiri (templat sama, warna/ikon berbeda). Paste menampilkan cuplikan kodenya di gambar pratinjau. Crawler (WhatsApp/Telegram/dll.) mendapat meta halaman login-wajib tanpa membocorkan isinya.
- Membuat paste dan menjalankan endpoint tetap wajib login dashboard; login mendukung `?next=`.
- Gambar OG dirender lewat ffmpeg (librsvg), cadangan jimp; tanpa sharp.

## 2.1.20

- Aset web dipisah ke `public/src/{css,js,img,vendor}` (sebelumnya `public/assets`); URL kini `/src/…`, server dan HTML diperbarui.

## 2.1.19

- Web: badge membungkus, tabel punya petunjuk gulir, input 16px di HP, tombol 40px, ringkasan user tidak menampilkan "undefined".

## 2.1.18

- Log `[GATE]` menjelaskan alasan pesan non-owner diabaikan (mode self, banchat/mute).

## 2.1.17

- Tombol: 2+ tombol balasan cepat otomatis dilipat jadi satu daftar single_select ("Pilih Aksi"); URL/salin tetap tombol biasa.
- Pesan level-up dipadatkan (tanpa dekorasi panjang, tanpa tombol Profile/Inventory ganda).
- Web: aturan anti keluar batas (media, tabel, kode, grid, tombol) dan perapian layar HP.

## 2.1.16 — Rich edit & View Once membaca file (zapo)

- **Rich**: `additionalNodes` (mis. `<bot biz_bot="1"/>`) selama ini diabaikan oleh `relayMessage`, jadi tanda tangan bot & edit susulan tidak sampai. Kini `src/client/wa/stanza.js` membungkus `WaMessageClient.publishNode` zapo (kelas asli, `zapo-js/message`) sehingga node tambahan benar-benar masuk ke stanza `<message>` (diuji lewat WaMessageClient dengan transport palsu). Berlaku untuk `relayMessage`/`sendMessage` dengan `additionalNodes`.
- **View Once**: vault mengunduh lewat `downloadMediaMessage` zapo (error kini tercatat, bukan diam), `ctx.readViewOnce` ikut mencari di store pesan persisten, dan `dlNode` menelusuri semua lapisan pembungkus (termasuk V2Extension).

## 2.1.15

- Perbaikan: audio di `.swgc` (status grup) tidak punya waveform. Jalur kirim mentah (status grup, relay) melewati pipeline media zapo; kini `prepMedia` memproses audio sendiri — normalisasi voice note ke opus/ogg, waveform 64 titik, dan durasi — dan `.swgc` mengirim audio sebagai voice note (`ptt`).

## 2.1.14

- Anti Link: **jenis link** bisa dipilih per grup — spesifik (grup/channel WhatsApp, Telegram, Discord, TikTok, Instagram, YouTube, Facebook, X/Twitter) atau **semua link**. Bawaan tetap hanya grup/channel WhatsApp. `.antilink type wa tele` · `.antilink type all` · `.antilink type reset`; di dashboard berupa kotak pilihan di bagian Proteksi. Daftar link/kata kunci kustom tetap berlaku di atasnya.
- Perbaikan: pesan peringatan Anti Link kini memuat judul dan menyebut jenis yang dilanggar.

## 2.1.13 — Anti Link kustom & Anti View Once

- Anti Link: selain link undangan grup/channel WhatsApp (selalu diblokir), admin bisa menambah daftar link/kata kunci sendiri per grup — `.antilink add <link…>`, `.antilink del <no|link>`, `.antilink list`, `.antilink set <banyak link>`, `.antilink reset` (boleh banyak, pisah baris/koma/spasi). Cocok sebagian & tidak peka huruf besar/kecil (modul `src/core/antilink.js`).
- Anti View Once kini bisa dinyalakan lewat `.antiviewonce on|off` (alias `.antivo`) dan ada di panel `.setgroup`.
- Dashboard → Grup → Kelola: bagian **Proteksi** (saklar Anti Link & Anti View Once + kotak teks link terlarang, satu per baris). API: `GET/POST /api/groups/:id/protect`.
- Perbaikan: alias `mute` di `.setgroup` dihapus agar tidak bentrok dengan perintah `.mute`.

## 2.1.12

- Event grup mengikuti saklarnya masing-masing: welcome (`welcome`), leave (`leave`/`goodbye`), **promote** (`promote`) dan **demote** (`demote`) kini punya saklar sendiri — sebelumnya keduanya ikut `detect`. `detect` hanya untuk perubahan info grup (nama, deskripsi, buka/tutup, dll.) dan permintaan bergabung; sapaan bot masuk memakai `botjoin`. Saklar per-event di dashboard (aktif/nonaktif) tetap berlaku.

## 2.1.11 — View Once penuh (zapo)

- Modul baru `src/client/viewonce.js`: deteksi View Once di lapisan mana pun (`viewOnceMessage`, V2, **V2Extension**, V3, di dalam ephemeral/dll, atau flag `viewOnce` pada node image/video/**ptv**/audio), unduh lewat `downloadMediaMessage` zapo, dan `wrap()` setara `wrapAsViewOnce` zapo. (zapo sendiri tidak membuka V2Extension; di sini tidak ada batas kedalaman.)
- `serialize`: `ctx.isViewOnce` memakai deteksi baru; helper baru `ctx.readViewOnce(target?)`, `ctx.quoted.readViewOnce()`, `ctx.viewOnceInfo()`, `ctx.sendViewOnce(jid, content)`.
- `.rvo` ditulis ulang di atas `ctx.readViewOnce` (vault → store → pesan → kutipan), mendukung video note & audio, opsi `--pm` kirim ke chat pribadi. `.tovo` kini menyetel flag `viewOnce` pada media (foto/video/video note/audio). Vault & anti-viewonce memakai deteksi yang sama.

## 2.1.10

- Pratinjau menu di dashboard benar-benar realtime: debounce 40 ms, semua kontrol memicu pembaruan, dan tema yang sedang diedit (belum disimpan) langsung tampil di pratinjau menu.
- Jadibot: kode pairing/QR kedaluwarsa otomatis setelah 3x percobaan tanpa dipakai — sesi dibatalkan, status **EXPIRED** tampil di dashboard (plus hitung mundur masa berlaku kode), dan pemilik nomor diberi tahu lewat WhatsApp.

## 2.1.9

- Dashboard: teks tidak lagi terpecah vertikal per huruf (header tabel, kolom sempit di HP). `overflow-wrap: anywhere` → `break-word`, tabel diberi lebar minimum dengan gulir horizontal, header/tombol/badge tidak dipecah.
- Dashboard: header kartu (judul + tombol aksi) rapi dan responsif di HP; grid tema 2 kolom, form tidak meluber.

## 2.1.8

- Perbaikan: pairing code jadibot tidak muncul di dashboard. Kode kini diminta langsung begitu koneksi tersambung (paralel dengan `connect()`, seperti bot utama) dengan retry, event `auth_pairing_required` jadi cadangan, dan kode diperbarui otomatis tiap ±3 menit (maks 3 percobaan).
- `relayRich`: tanda tangan rich hanya di relay pertama; edit susulan memakai opsi dasar.

## 2.1.7

- Perbaikan: `.stickeraudio` tidak lagi memakai nama perintah (isi pesan utuh) sebagai WM/pack stiker; hanya `Pack|Author` yang diketik setelah perintah, selain itu nama bot bawaan.
- Token Turso diganti; `.mode` memakai `import` statis (tanpa `await import`).

## 2.1.6 — Struktur folder ringkas

- Root proyek kini hanya berisi `src/`, `public/`, `scripts/`, `session/` (+ `index.js`, `package.json`, README, CHANGELOG).
- `plugins/` → `src/plugins/`, `web/` → `public/`, `docs/` → berkas root / `public/assets` / `scripts/plugin-template.js`.
- Sesi WhatsApp tetap di `session/` (root). Data runtime lain (`data`, `tmp`, `temporary`); sesi jadibot di `session/jadibot/` → `src/storage/`.
- Semua lokasi folder dipusatkan di `src/core/paths.js`; alias `@plugins/` menunjuk `src/plugins/`.

## 2.1.5

- Mode **public** (semua orang bisa memakai perintah) dan **self** (hanya owner): `.mode`, `.self`, `.public`; tersimpan setelah restart.
- Chat yang di-**banchat** atau di-**mute** tidak direspon sama sekali (termasuk admin/owner), kecuali `banchat/unbanchat/bangc/unbangc`, `mute/unmute`, dan `ban/unban`.
- Perintah baru: `.mute/.unmute`, `.ban/.unban` (pengguna, global, `.ban list`), `.runtime` / `.rt`.
- Pengguna yang diban atau mode maintenance hanya dibalas saat mengirim perintah (sebelumnya membalas setiap pesan).
- Timer banchat tetap bisa membuka kunci otomatis di chat yang terkunci.

## 2.1.4 — Menu gaya didyoumean, quote timeout game, HTML lebih bersih

- **Menu:** tombol kini punya label terlihat (⚡ All Menu, 📂 Lihat Kategori, 🧰 Menu Utama / 🧭 Navigasi, 🏠 Menu Utama) dengan bottom sheet seperti didyoumean. Bila ada 3 tombol nyata, otomatis ditambah 1 tombol bernama kosong (`name: ""`) = 4 tombol agar tampil mendatar.
- **Game:** pesan timeout/kedaluwarsa kini me-reply pesan game. Mekanisme: `src/core/scope.js` (AsyncLocalStorage) mencatat pesan terakhir yang dikirim bot per pesan masuk; `lastSent()` dipakai sebagai `quoted` (±30 titik di `plugins/game`).
- **HTML:** `.ping` ditulis ulang (kartu datar, data apa adanya, tanpa blur/gradien/animasi palsu); `ttsrich` dan kartu `cuaca` disederhanakan (tanpa kaca/blob/glow).

## 2.1.3 — Tema obrolan WhatsApp

- **Baru:** `src/client/chat-theme.js` (`setChatTheme`) — ganti tema/wallpaper OBROLAN WhatsApp (bukan tema bot) lewat `ProtocolMessage` type 34 (`CHAT_THEME_SETTING`): warna solid (preset/#hex terang+gelap), default (doodle), stock, gambar custom, reset.
- **Baru:** perintah `.chattheme` (alias `wallpaper`, `temachat`, `chatbg`). Catatan: dibuat dari spesifikasi proto zapo-js, belum diuji ke WhatsApp asli.

## 2.1.2 — Rich bermedia (unified) & unggah lebih tahan banting

- **Baru:** `src/client/unified.js` — `UnifiedRich` (teks + audio/gambar/video/dokumen dalam satu bubble rich, format `unifiedResponse` + `jarvis_envelope`). Dikirim lewat relay + edit susulan; `.edit(jid, key)` mengubah pesan yang sudah terkirim. Akses: `ctx.unified()`, `ctx.send.unified({title,text,items})`.
- **Baru:** perintah `.richmedia` (alias `unified`, `rmedia`): reply media / `url <link>` / `edit <teks>`.
- **Fix** `media upload failed with status 400` & `The operation was aborted`: unggah media memakai timeout longgar (2–5 menit), mengulang 3x untuk 400/timeout/koneksi, dan menyalin Buffer ke Uint8Array mandiri (Buffer berpool bisa merusak enkripsi). Pesan tombol tetap terkirim tanpa header media bila unggah tetap gagal.

## 2.1.1 — Fix mode self & respon semua orang

- **Bug utama:** deteksi "bot lain" berbasis ID pesan (`3EB0…`) salah menandai pengguna WhatsApp Web/Desktop biasa; jid mereka masuk `jidPool` lalu pesan berikutnya dibuang diam-diam. Heuristik kini hanya menandai ID `BAE5…`/`XYZ0…`.
- Pembuangan pesan dari `jidPool` kini hanya jika `ignoreBots: true` (default `false`).
- **Mode `self`:** hanya owner + akun bot sendiri (wajib berprefix, anti-loop) yang diproses; pengguna lain diabaikan. Mode publik: semua orang bisa kirim perintah.
- Hook `before` menerima `command`.
- **Struktur:** util dipusatkan di `src/helper/utils/` — `core/util.js` → `util.js`, `core/tools.js` → `tools.js`, `client/wa/utils.js` → `wa.js`; semua import (200+) disesuaikan.
- Tombol `inapp_signup` (native flow) dipakai kembali di semua balasan penolakan, di depan tombol kontekstual.
- Audit: 1703 perintah dijalankan dengan ctx tiruan, tidak ada `ReferenceError`/`is not defined`; `no-undef` bersih.

## 2.1 — Rapi & pintar

- **Edit pesan → perintah (diperbaiki):** edit kini selalu dijalankan sebagai perintah baru. Penyebab sebelumnya: kunci waktu 4 dtk per pesan dan jendela anti-spam 1,5 dtk membuang edit cepat. Sekarang dedup per versi teks (teks asli dicatat saat pesan masuk, jadi edit tanpa perubahan tidak diulang), cooldown/anti-spam dilewati untuk edit, dan setiap edit tercatat di store (`edits`).
- **Template menu modern (web + bot sinkron):** galeri _Tampilan › Template menu_ di dashboard dan `.setmenu <id>` di bot memakai satu sumber (`MENU_PRESETS`). Template baru: `loc.list`, `loc.doc`, `loc.image` (lokasi + thumbnail 150×150, + dokumen/gambar pendamping), `doc.button/list`, `a2ui.button/list`, `select.multi` (beberapa daftar), `select.grouped` (section per N kategori), `nested.list/loc` (daftar bertingkat kategori → perintah), `click.cta` (tombol URL/salin). Pengaturan baru: `menu.sidecar` (media dikirim sebelum menu), `menu.sub` (gaya sub-daftar: section, judul/deskripsi baris, navigasi), `layout.list.perSection`. Bot: `.setmenu media <jenis>`, `.setmenu sub <gaya> [N]`, `.setmenu subnav on|off`, `.setmenu section N`.
- **Respons otomatis seragam (`src/core/respond.js`):** `toCommand` (kenali perintah dengan/tanpa prefix), `once` (anti-ganda), `runAs` (jalankan sebagai pesan baru), dipakai plugin auto `pollresponse`, `editedcmd`, dan **`buttonres`** (baru: tombol, list, native flow). `buttonres` menjalankan tombol yang id-nya bukan perintah tetapi label/judulnya perintah, serta id pada kunci lain (`row_id`, `button_id`, `cmd`, …); ekstraksi id dipusatkan di `serialize.replyOf`. Matikan dengan `buttonResponse: false`. Hook `before` kini menerima `command` (perintah yang sudah dikenali handler).
- **`editedcmd` (plugin auto):** seperti `pollresponse` tetapi untuk edit — teks hasil edit yang merupakan perintah terdaftar (berprefix, atau nama perintah tanpa prefix; matikan dengan `editNoPrefix: false`) dijalankan ulang sebagai pesan baru (id baru, `ctx.isEditReplay`, `ctx.editOf`), dengan log `[ EDIT ]` berisi teks sebelumnya. Matikan dengan config `editResponse: false`.
- **Store pesan berurut tanggal:** tiap pesan menyimpan `ts` (waktu asli), `chat`, `text`, `type`. API baru `vault.query({ chat, sender, q, type, from, to, order, limit, offset, edited })`, `vault.recordEdit`, `vault.activity(chat)`. Muat ulang saat start diurutkan menurut waktu.
- **Fitur baru:** `.riwayat` (alias `.edits`) — riwayat pesan dikelompokkan per tanggal, filter `--hari --user --type --q --edited --asc --page`; `.sider` — member diam (belum pernah chat / lama tidak chat) dengan `--hari --top --never --tag`; `.verified` — nama terverifikasi akun bisnis (`fetchVerifiedNames`). Waktu chat terakhir kini dicatat per user per grup (`user.lastChat[grup]`).
- **Nama fungsi lebih singkat (gelombang 2):** 90 nama lagi (mis. `UpsertMsgHandle` → `onMsg`, `safeSendMessage` → `sendSafe`, `areJidsSameUser` → `sameUser`). Daftar di `docs/RENAMES.md`.

- **Thumbnail lokasi 150×150:** thumbnail tombol/pesan lokasi di-crop tengah ke 150×150 JPEG agar pas di WA. Resize memakai `src/media/thumb.js` (Jimp v1) — sebelumnya memakai API Jimp lama sehingga gambar sebenarnya tidak pernah di-resize.
- **Tema log lebih beragam:** tiap tema konsol punya gaya baris sendiri (`pill`, `curved` ╭─ │ ╰─, `arrow` ▸ ➜ ↳, `supreme` stempel merah, `brutalist` blok tebal, `bracket`, `dots`, `minimal`, `retro`). Tema baru: Curved, Supreme, Brutalist, Sunset, Ocean, Dracula, Nord, Matrix, Sakura. Paksa gaya tertentu dengan env `LOG_STYLE=<gaya>`.
- **Signature rich sesuai zapo-js:** relay rich + edit-nya kini menyertakan node `<bot biz_bot="1"/>` (`WA_BIZ_BOT_TYPES.ONE_P`), `messageContextInfo.messageSecret` 32 byte, dan `botMetadata.capabilityMetadata` (`WA_BOT_DEFAULT_CAPABILITIES`). Berlaku untuk `AIRich` dan `relayUi`. Matikan dengan `richSign:false` per-kirim atau env `RICH_SIGN=0`.
- **Auto media/wrapper:** `mediaEntries / mediaKeyOf / mediaName / isMediaType / unwrap / hasViewOnce` menggantikan daftar manual `mediaKeys`, `wrappers`, `POLL_KEYS`, dsb.

- **Nama fungsi lebih singkat:** 60 fungsi/konstanta panjang diganti nama modern (mis. `generateWAMessageFromContent` → `buildMsg`, `jidNormalizedUser` → `jidNorm`, `SerializeMessage` → `smsg`, `safeRelayInteractive` → `relayUi`). Daftar lengkap: `docs/RENAMES.md`.

- **Balasan API sesuai tipe & template bot:** hasil dikirim sebagai gambar/video/audio asli (kunci respons yang dikenal didahulukan), teks sebagai kartu jawaban (`ctx.answer`), daftar sebagai kartu bernomor, data datar sebagai kartu field (`ctx.card`); error/usage/proses lewat `ctx.fail`/`ctx.usage`/`ctx.wait`. JSON mentah hanya dengan `--raw`.
- **Fitur baru dari API wudysoft, satu plugin per fitur:** 1264 berkas `plugins/<kategori>/<nama>.js` (bertanda `@generated wudysoft-api`) dibuat dari kode `pages/api` — hanya endpoint yang belum punya plugin dan tidak butuh kredensial. 479 yang bentuk hasilnya dikenali tampil di menu; 785 sisanya `hidden: true` (tetap bisa dipakai). Tiap berkas memegang spesifikasinya sendiri (id, versi, param, wajib, action) dan memanggil `callApi` di `src/api/wudysoft.js`. Versi API dipilih dengan flag `--v` (`--v list` = daftar), param lain `--nama nilai`, `--action x`, `--raw`; media/URL/teks hasil dikirim otomatis. Buat ulang: `npm run gen:api <folder pages/api>` lalu `npm run gen:api-plugins`.
- **`ctx.flags({ v: 65, hd: false, scale: 2 })`:** flag bertipe + default dalam satu panggilan; hasil `{ v, hd, scale, …flagLain, _: teksBebas }`.
- Plugin bisa memakai `hidden: true` (dipakai tapi tidak tampil di menu). `Http.request` punya opsi `retries` per-request.

- **Data terstruktur:** `app` kini selalu punya semua cabang dengan nilai awal bertipe tetap (`caches.blocklist` Set, `caches.album`/`groupMeta` Map, `sessions.*` Map) dan header dokumentasi baru. `ctx.meta` (bukan `ctx.info`, yang tetap template balasan) = ringkasan terkelompok read-only: `chat · sender · bot · message · command` (nama lama tetap jalan).
- **Mesin lebih modern:** ±560 pola diganti (termasuk `|| ""`/`|| 0` → `?? …` dan `if (!x) x = y` → `x ||= y`) otomatis (AST) ke `??`, `?.`, `||=`/`??=`; ternary default → `??`. Class `Http` baru (`@/core/http.js`, axios, tanpa static/private, try/catch, error → `HttpError`, retry transient) — tersedia sebagai `ctx.axios`. Shutdown kini idempoten + pagar 10 dtk.
- **Semua import pakai alias:** tidak ada lagi `./` / `../` di `src`, `plugins`, `scripts`. `@/…` → `src/`, `@plugins/…` → `plugins/`. Skrip `migrate` & `codemod:globals` otomatis memakai `--import ./src/alias.js`.

- **AIRich (relay → edit):** pesan rich di-relay apa adanya, lalu dikirim **edit** (id baru, menunjuk id pesan pertama) agar verifikasi signature hilang — persis alur lama, di `relayRich` dan `relayUi`. Kegagalan edit dicatat sebagai peringatan. Opsi `richMode` dan mode placeholder dihapus.
- `parseFlags` bersama kini punya opsi `numbers`, `keepCase`, `single` (`-p`), `values`; hasil menyertakan `prompt`.

- **`db` bergaya objek & global** (tanpa impor, seperti `app`): `db.create/save/update/delete/get/has/inc/find/filter/count/all/clear/col/user/group/flush({ col, id, data })`. API lama (`db.write`, `ensureUser`, …) tetap.
- Bug diperbaiki: `rawSenderName` dipakai sebelum dideklarasikan di `handler.js` (galat "before initialization" pada pesan grup), kunci ganda di `custom.js`, referensi `metaQuoted`/`simpleQuoted` yang tak terdefinisi di `.limit`/`.levelup`; sisa kode mati di plugin dihapus.

- **Rapi:** import/fungsi tak terpakai dihapus; helper duplikat (`saveDB`, `sleep`, `formatSize`, `escapeHtml`, …) dipusatkan di `@/helper/utils/util.js`; urutan tiap berkas: import → konstanta → state (`let`) → fungsi → export.
- **Gabung file sejenis:** `core/util` (+msgtype, flags), `core/magic` (+subcmd), `client/wa/utils` (+jid, proto), `ui/console` (logger + tema), `ui/status` (loading + reaksi), `ui/style` (+wa-format), `client/voip`, `media/media` (+webp-frames).
- **Alias di `src/`:** satu berkas `src/alias.js` (menggantikan `alias.js` + `alias-hooks.js`). Skrip: `node --import ./src/alias.js <file>`.
- **Vault View Once & store pesan** (`src/db/vault.js`): tangkap otomatis, tahan restart; `.rvo` & `.vault`; `app.getMessage(id)`; `ctx.quoted.download()/original()/vault()`.
- **Dashboard:** menu dikelompokkan ulang; halaman baru `/vault` dan `/media`; `/commands` menampilkan `needs`/cooldown/contoh + filter akses.
- **Magic:** helper `ctx` pintar (`target`, `num`, `flag`, `getMedia`, `http`, `retry`, …); opsi plugin `needs`, `args`, `timeout`, `retry`; batas waktu perintah (`commandTimeout`).
- **Kompres media:** gambar (JPEG terverifikasi PSNR ≥ 38 dB, PNG lossless), video (x264 CRF 20), audio (FLAC / strip metadata); `.compress`, auto-kompres opsional.
- **Tanpa library gambar native:** `sharp` dan `@napi-rs/image` dihapus — semua lewat ffmpeg.
- `.sc` diperbaiki (kartu via `ctx.send.card`, repo dari `config.repo`); `.rvo` memakai vault.
- Modernisasi sintaks otomatis (`.at()`, `replaceAll`, `node:` protocol, dll.).
- Dokumen `README` & `CHANGELOG` disederhanakan; `CMD-AUDIT.md` (log audit sekali pakai) dihapus.

## 2.0 — ffmpeg & template

- ffmpeg: biner otomatis (sistem / `ffmpeg-static`), encoder otomatis, mode timing halus/asli, semua fitur media satu jalur; gagal → fallback API (MConverter).
- Template bot modern: `ctx.ok/fail/warn/info/usage/wait`, `.settemplate`, `.setmenu`, `.newplugin`.
- Dashboard modern: sidebar, pencarian ⌘K, tema; halaman grup/user/event/fitur.
- Kode: `execute({ … })`/`before({ … })` berbentuk objek, `export` di akhir berkas, label tipe pesan otomatis, `app` global tanpa impor, alias `@/`, impor statis & `import * as`.

## 1.x — Fondasi native zapo-js

- Pindah penuh ke **zapo-js** (tanpa Baileys): pesan masuk/keluar semua jenis, quote (normal/fake/random), poll, edit, reaksi, tombol, rich message, VoIP (audio/video/grup).
- Dashboard web tanpa framework: login nomor bot, QR/pairing, live log (SSE), jadibot, kelola grup & user, tema/menu/font.
- Database hybrid Turso + SQLite lokal; sesi & pairing instan; panggilan tanpa logout.
- Stiker (gambar/video/audio, durasi penuh), ttp/attp, TTS, game & RPG, `.getscript` (ekspor source), `npm run beautify`.
- Kategori plugin auto-detect (34 nama → 19 kanonik), log proses per perintah, konsol berkartu.
