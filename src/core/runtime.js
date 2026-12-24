// Pengaturan runtime TERPUSAT & hardcoded (tanpa environment variable). Ubah nilai di sini.
// Tanpa import → aman dipakai modul mana pun (tidak ada siklus). Disalin juga ke config.runtime.
export const RT = {
  // log / konsol
  logClear: true, // bersihkan layar saat panel startup
  logBanner: true,
  logCommands: true,
  logStyle: "", // "" = ikut tema konsol
  logTheme: "", // "" = trending
  consoleWidth: 0, // 0 = otomatis
  noColor: false,
  botName: "WUDYSOFT",
  // plugin
  pluginWatch: true,
  loaderWatch: "chokidar", // "chokidar" (utama, cadangan fs.watch) | "fs" (hanya fs.watch bawaan Node)
  // media
  mediaDebug: false,
  locationThumb: 240, // sisi thumbnail lokasi/header (px); 150 = buram, 400 = kebesaran (tidak tampil)
  locationThumbMaxKB: 16, // batas ukuran berkas thumbnail lokasi
  thumb: { media: 320, quality: 88, video: 320 }, // thumbnail gambar/video/dokumen (px, kualitas JPEG)
  ffmpeg: { path: "", probePath: "", timeoutMs: 6e5, hw: true, jobs: 0, threads: 0 }, // 0 = otomatis
  // pesan
  musicNote: true,
  rich: { botMetadata: null, verification: null, sign: true, native: true, botJid: "", editInner: false, editAttr: false, editDelay: 500, debug: true },
  debugEvents: false
};
export default RT;
