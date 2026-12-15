// Daftar kategori hasil auto-detect vs deklarasi plugin:  node scripts/audit-categories.mjs
import { CommandLoader } from "../src/core/loader.js";
const l = new CommandLoader({ dir: "./src/plugins" });
await l.loadAll();
const by = {};
for (const c of new Set(l.commandMap.values())) (by[c.category] ??= []).push(c.name);
for (const [k, v] of Object.entries(by).sort((a, b) => b[1].length - a[1].length))
  console.log(k.padEnd(12), String(v.length).padStart(4), v.slice(0, 6).join(", "));
process.exit(0);
