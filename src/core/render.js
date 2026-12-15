// Render HTML → gambar (satu implementasi untuk semua plugin game/rpg/maker).
// Menambahkan viewport + auto-fit agar konten tidak melebar/keluar layar, membatasi render serentak, dan memakai satu axios keep-alive.
import axios from "axios";
import https from "node:https";
import { app } from "./state.js";

const agent = new https.Agent({ keepAlive: true, maxSockets: 6 });
const VERSIONS = ["v5", "v1", "v2", "v3", "v4", "v6", "v7", "v8", "v9", "v10"];
const BASE_CSS =
  "*,*::before,*::after{box-sizing:border-box}html,body{margin:0;max-width:100vw;overflow-x:hidden;-webkit-font-smoothing:antialiased}img,canvas,svg,video{max-width:100%;height:auto}";
// Bila konten lebih lebar dari layar, kecilkan proporsional (zoom) — mencegah teks/tabel terpotong.
const FIT_JS =
  "(function(){function f(){var b=document.body,w=window.innerWidth,s=Math.max(b.scrollWidth,document.documentElement.scrollWidth);if(s>w+2){b.style.zoom=(w/s).toFixed(4);}}if(document.readyState==='complete')f();else addEventListener('load',f);setTimeout(f,150);})();";

export function fitHtml(html = "") {
  let h = String(html);
  if (h.includes("data-wd-fit")) return h;
  const head = `<meta name="viewport" content="width=device-width,initial-scale=1"><style data-wd-fit>${BASE_CSS}</style>`;
  const tail = `<script>${FIT_JS}</script>`;
  h = /<head[^>]*>/i.test(h)
    ? h.replace(/<head[^>]*>/i, m => m + head)
    : /<html[^>]*>/i.test(h)
      ? h.replace(/<html[^>]*>/i, m => m + `<head>${head}</head>`)
      : head + h;
  return /<\/body>/i.test(h) ? h.replace(/<\/body>/i, tail + "</body>") : h + tail;
}

// Antrean sederhana: maksimal 2 render serentak supaya RAM/CPU tidak melonjak saat banyak pemain.
let active = 0;
const waiters = [];
const acquire = () =>
  active < 2 ? (active++, Promise.resolve()) : new Promise(r => waiters.push(r));
const release = () => {
  const n = waiters.shift();
  n ? n() : active--;
};

export async function renderHtml(
  html,
  { fullPage = true, quality = 100, fit = true, timeout = 15e3, wantBuffer = true } = {}
) {
  const base = `https://${String(app.config?.api?.wudysoft || "")
    .replace(/^https?:\/\//i, "")
    .replace(/\/+$/, "")}/api/tools/html2img/`;
  const payload = { html: fit ? fitHtml(html) : html, fullPage, quality };
  await acquire();
  try {
    for (const ver of VERSIONS) {
      try {
        const res = await axios.post(base + ver, payload, {
          headers: { "Content-Type": "application/json", "User-Agent": "Mozilla/5.0" },
          timeout,
          httpsAgent: agent
        });
        const url =
          res.data?.url || res.data?.result || (typeof res.data === "string" ? res.data : null);
        if (!url || !/^https?:\/\//i.test(url)) continue;
        let buffer = null;
        if (wantBuffer)
          try {
            buffer = Buffer.from(
              (
                await axios.get(url, {
                  responseType: "arraybuffer",
                  timeout: 12e3,
                  httpsAgent: agent
                })
              ).data
            );
          } catch {}
        return { url, buffer };
      } catch {
        /* coba versi berikutnya */
      }
    }
    return { url: null, buffer: null };
  } finally {
    release();
  }
}
export default renderHtml;
