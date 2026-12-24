// SQLite bawaan Node (node:sqlite, Node ≥ 22.13) dengan antarmuka mirip better-sqlite3 yang dipakai bot:
//   new Database(file, { readonly, fileMustExist }), .prepare().run/get/all/iterate, .exec(), .pragma(), .backup(file), .close()
// Menggantikan paket native better-sqlite3 (≈27 MB, perlu kompilasi).
import fs from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

/** Muat node:sqlite tanpa mencetak ExperimentalWarning. */
function loadSqlite() {
  const orig = process.emitWarning;
  process.emitWarning = (w, ...a) => {
    const type = typeof a[0] === "string" ? a[0] : a[0]?.type;
    const msg = typeof w === "string" ? w : w?.message;
    if (type === "ExperimentalWarning" && /sqlite/i.test(msg || "")) return;
    return orig.call(process, w, ...a);
  };
  try {
    return require("node:sqlite");
  } finally {
    process.emitWarning = orig;
  }
}

/** Driver terpakai: "better-sqlite3" (utama) atau "node" (node:sqlite bawaan, cadangan). Di-cache. */
let driverName = null;
function sqliteDriver() {
  if (driverName) return driverName;
  // better-sqlite3 (native, tercepat) bila terpasang & bisa dimuat; cadangan node:sqlite bawaan Node
  try {
    require("better-sqlite3");
    return (driverName = "better-sqlite3");
  } catch {}
  try {
    if (typeof loadSqlite().DatabaseSync === "function") return (driverName = "node");
  } catch {}
  return (driverName = "node"); // biar gagal dengan pesan jelas saat dibuka
}

class Database {
  constructor(file, { readonly = false, fileMustExist = false } = {}) {
    if (fileMustExist && file !== ":memory:" && !fs.existsSync(file)) throw new Error(`Database tidak ada: ${file}`);
    this.file = file;
    this.driver = sqliteDriver();
    if (this.driver === "better-sqlite3") {
      const Better = require("better-sqlite3");
      this.db = new Better(file, { readonly, fileMustExist });
    } else {
      const { DatabaseSync } = loadSqlite();
      this.db = new DatabaseSync(file, { readOnly: readonly });
    }
  }

  prepare(sql) {
    return this.db.prepare(sql);
  }

  exec(sql) {
    this.db.exec(sql);
    return this;
  }

  /** PRAGMA x = y / PRAGMA x; mengembalikan baris bila ada. */
  pragma(text) {
    if (this.driver === "better-sqlite3") return this.db.pragma(text);
    const rows = this.db.prepare(`PRAGMA ${text}`).all();
    return rows;
  }

  /** Seperti better-sqlite3: mengembalikan fungsi yang menjalankan fn dalam satu transaksi (rollback bila melempar). */
  transaction(fn) {
    if (this.driver === "better-sqlite3") return this.db.transaction(fn);
    return (...args) => {
      this.db.exec("BEGIN");
      try {
        const r = fn(...args);
        this.db.exec("COMMIT");
        return r;
      } catch (e) {
        try {
          this.db.exec("ROLLBACK");
        } catch {}
        throw e;
      }
    };
  }

  /** Salinan konsisten ke berkas baru (VACUUM INTO; berlaku untuk semua versi node:sqlite). */
  async backup(dest) {
    if (this.driver === "better-sqlite3") return this.db.backup(dest);
    fs.rmSync(dest, { force: true });
    this.db.exec(`VACUUM INTO '${String(dest).replaceAll("'", "''")}'`);
    return { totalPages: 0, remainingPages: 0 };
  }

  close() {
    this.db.close();
  }
}

export default Database;
export { Database, sqliteDriver };
