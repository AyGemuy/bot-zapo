// Mendaftarkan alias `@/` (lihat alias-hooks.js). Dipakai index.js; untuk skrip lain: node --import ./alias.js <file>
import { register } from "node:module";

register("./alias-hooks.js", import.meta.url);
