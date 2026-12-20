// Titik masuk tipis: seluruh kode bot ada di src/ (lihat README → "Struktur folder").
// Alias `@/` harus terdaftar sebelum graf modul dimuat, jadi app dimuat lewat import dinamis satu-satunya ini.
import "./src/alias.js";

// patch zapo-js (platform android) otomatis; gagal tidak menghentikan bot
try {
  (await import("./scripts/patch-zapo.mjs")).run({ quiet: true });
} catch {}

await import("./src/app.js");
