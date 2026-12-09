// Alias path `@/` → folder src/  (mis. "@/core/state.js" = src/core/state.js). Satu berkas: hook resolusi ESM disisipkan inline.
// Pakai: `import "@/…"` setelah modul ini didaftarkan — index.js memuatnya lebih dulu; skrip lain: node --import ./src/alias.js <file>
// Paket npm ber-scope (mis. "@zapo-js/voip") tidak terpengaruh: hanya awalan "@/" yang dialihkan.
import { register } from "node:module";

const hook = `
let SRC;
export function initialize(data) { SRC = new URL(data.src); }
export async function resolve(specifier, context, nextResolve) {
  return nextResolve(specifier.startsWith("@/") ? new URL(specifier.slice(2), SRC).href : specifier, context);
}`;

register(`data:text/javascript,${encodeURIComponent(hook)}`, {
  parentURL: import.meta.url,
  data: { src: new URL("./", import.meta.url).href }
});
