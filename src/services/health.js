// Kesehatan sesi + snapshot cadangan berkala. TIDAK pernah menampilkan isi kunci dan TIDAK menghapus/memulihkan sesi otomatis.
import fs from "node:fs";
import path from "node:path";
import { SESSION, STORAGE } from "@/core/paths.js";

const BACKUP = path.join(STORAGE, "backup");
const cfg = () => ({ enabled: true, everyMin: 360, keep: 3, ...(app.config?.services?.sessionBackup ?? {}) });

export function check() {
  const out = { dir: fs.existsSync(SESSION), files: 0, bytes: 0, sqlite: null, ok: false, notes: [] };
  if (!out.dir) return { ...out, notes: ["Folder session tidak ada (belum login)."] };
  const walk = d => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      if (e.name === "jadibot") continue;
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else {
        out.files++;
        out.bytes += fs.statSync(p).size;
      }
    }
  };
  try {
    walk(SESSION);
  } catch (e) {
    out.notes.push(`Gagal membaca: ${e.message}`);
  }
  const db = path.join(SESSION, "zapo.sqlite");
  if (fs.existsSync(db)) {
    try {
      const fd = fs.openSync(db, "r");
      const b = Buffer.alloc(16);
      fs.readSync(fd, b, 0, 16, 0);
      fs.closeSync(fd);
      out.sqlite = b.toString("latin1").startsWith("SQLite format 3");
      if (!out.sqlite) out.notes.push("Header zapo.sqlite tidak valid (kemungkinan rusak).");
    } catch (e) {
      out.sqlite = false;
      out.notes.push(`zapo.sqlite tidak terbaca: ${e.message}`);
    }
  } else out.notes.push("zapo.sqlite tidak ditemukan.");
  out.ok = out.files > 0 && out.sqlite !== false;
  out.backups = list();
  return out;
}

export function list() {
  try {
    return fs.readdirSync(BACKUP).filter(n => n.startsWith("session-")).sort();
  } catch {
    return [];
  }
}

/** Salin zapo.sqlite (+wal/shm) ke storage/backup/session-<ts>. Menyimpan `keep` terbaru. */
export function snapshot() {
  const c = cfg();
  const db = path.join(SESSION, "zapo.sqlite");
  if (!fs.existsSync(db)) return null;
  const name = `session-${new Date().toISOString().replace(/[:.]/g, "-")}`;
  const dir = path.join(BACKUP, name);
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  for (const s of ["", "-wal", "-shm"]) {
    const f = db + s;
    if (fs.existsSync(f)) fs.copyFileSync(f, path.join(dir, `zapo.sqlite${s}`));
  }
  for (const old of list().slice(0, -c.keep)) fs.rmSync(path.join(BACKUP, old), { recursive: true, force: true });
  return name;
}

let timer = null;
export function start() {
  const c = cfg();
  if (!c.enabled || timer) return;
  timer = setInterval(() => {
    try {
      if (check().ok) snapshot();
    } catch (e) {
      console.warn(`[HEALTH] snapshot gagal: ${e.message}`);
    }
  }, c.everyMin * 60e3);
  timer.unref?.();
}
