// npm run migrate — impor data/database.json (dan snapshot Turso bila ada) ke SQLite data/database.sqlite.
// Aman dijalankan berulang: bila SQLite sudah berisi data, tidak ditimpa (pakai --force untuk menimpa).
import "../src/core/config.js";
import { migrateToSqlite } from "../src/db/index.js";

const force = process.argv.includes("--force");
const r = await migrateToSqlite({ force });
console.log(
  r.migrated
    ? `✔ Migrasi selesai dari ${r.from}: ${r.rows} baris → data/database.sqlite`
    : `– Dilewati: ${r.reason}${r.rows ? ` (${r.rows} baris)` : ""}`
);
process.exit(0);
