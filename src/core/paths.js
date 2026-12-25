// Lokasi folder terpusat. Root proyek hanya berisi: src/ (bot), web/ (server + public: html, src/{css,js,vendor,img}), scripts/, session/ (+ berkas konfigurasi).
// Sesi WhatsApp ada di session/ (root), sesi jadibot di session/jadibot/; data runtime lain (database, cache, tmp) di src/storage/; plugin di src/plugins/.
import path from "node:path";
import { fileURLToPath } from "node:url";

export const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const ROOT = path.resolve(SRC, "..");
export const PUBLIC = path.join(ROOT, "web", "public");
export const SCRIPTS = path.join(ROOT, "scripts");
export const PLUGINS = path.join(SRC, "plugins");
export const STORAGE = path.join(SRC, "storage");
export const DATA = path.join(STORAGE, "data");
export const SESSION = path.join(ROOT, "session");
// Sesi sub-bot (jadibot) ada di dalam session/jadibot/
export const SESSION_JADIBOT = path.join(SESSION, "jadibot");
export const TMP = path.join(STORAGE, "tmp");
export const TEMPORARY = path.join(STORAGE, "temporary");
