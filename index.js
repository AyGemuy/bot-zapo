// Titik masuk tipis: seluruh kode bot ada di src/ (lihat README → "Struktur folder").
// Alias `@/` harus terdaftar sebelum graf modul dimuat, jadi app dimuat lewat import dinamis satu-satunya ini.
import "./src/alias.js";

await import("./src/app.js");
