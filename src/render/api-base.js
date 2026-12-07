// SATU sumber alamat API (Netlify / domain kustom). Diatur di src/core/config.js → `API_DOMAIN`
// (atau env WUDYSOFT_API). Boleh "wudysoft.my.id", "https://wudysoft.my.id/" atau domain *.netlify.app —
// selalu dinormalkan jadi "https://host" tanpa garis miring akhir. Semua fitur (render html2img, menu, game, 260+ plugin)
// membaca app.config.api.wudysoft yang sudah dinormalkan, atau memanggil apiBase().
import { app } from "@/core/state.js";

const DEFAULT_API_DOMAIN = "wudysoft.my.id";
/** "wudysoft.my.id" / "http://x/" / "https://x/api/" → "https://x" (skema http dipertahankan bila ditulis eksplisit). */
function normalizeBase(v, fallback = DEFAULT_API_DOMAIN) {
  let s = String(v ?? "")
    .trim()
    .replace(/\/+$/, "");
  if (!s) s = fallback;
  if (!/^https?:\/\//i.test(s)) s = "https://" + s;
  return s.replace(/\/api$/i, "").replace(/\/+$/, "");
}
function apiBase() {
  return normalizeBase(app.config?.api?.wudysoft);
}

export { DEFAULT_API_DOMAIN, normalizeBase, apiBase };
