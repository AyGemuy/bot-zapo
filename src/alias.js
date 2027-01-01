// Alias path: `@/` → folder src/, `@plugins/` → src/plugins/, `@web/` → web/, `@data/` → data/ (aset yang bisa diedit: data/html/*.html). Satu berkas: hook resolusi ESM disisipkan inline.
// Pakai: `import "@/…"` setelah modul ini didaftarkan — index.js memuatnya lebih dulu; skrip lain: node --import ./src/alias.js <file>
// Paket npm ber-scope (mis. "@zapo-js/voip") tidak terpengaruh: hanya awalan "@/" yang dialihkan.
import { register } from "node:module";

const hook = `
let SRC, PLUGINS, WEB, DATA;
export function initialize(data) { SRC = new URL(data.src); PLUGINS = new URL(data.plugins); WEB = new URL(data.web); DATA = new URL(data.data); }
export async function resolve(specifier, context, nextResolve) {
  if (specifier.startsWith("@/")) specifier = new URL(specifier.slice(2), SRC).href;
  else if (specifier.startsWith("@web/")) specifier = new URL(specifier.slice(5), WEB).href;
  else if (specifier.startsWith("@plugins/")) specifier = new URL(specifier.slice(9), PLUGINS).href;
  else if (specifier.startsWith("@data/")) specifier = new URL(specifier.slice(6), DATA).href;
  return nextResolve(specifier, context);
}`;

register(`data:text/javascript,${encodeURIComponent(hook)}`, {
  parentURL: import.meta.url,
  data: {
    src: new URL("./", import.meta.url).href,
    plugins: new URL("./plugins/", import.meta.url).href,
    web: new URL("../web/", import.meta.url).href,
    data: new URL("../data/", import.meta.url).href
  }
});
