// Kulit tampilan game untuk layar RPG/Game yang belum memakai template gameui:
// bingkai oranye + permata sudut, font tebal, bayangan judul. Tidak mengubah susunan isi.
import { currentStyle } from "@/ui/style.js";

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Lilita+One&family=Nunito:wght@700;900&display=swap');
body{font-family:'Nunito','Segoe UI',Arial,sans-serif !important}
h1,h2,h3,.title,.header-title,.cat-title,.panel-header{font-family:'Lilita One','Archivo Black',Impact,sans-serif !important;letter-spacing:.5px;text-shadow:0 2px 0 rgba(0,0,0,.35)}
body::after{content:"";position:fixed;inset:6px;border:6px solid #f59a2a;border-radius:22px;box-shadow:inset 0 0 0 3px #c96a12,0 0 0 3px #3a2410;pointer-events:none;z-index:9999}
body::before{content:"";position:fixed;left:26px;top:-2px;width:16px;height:16px;background:#e0343a;border:3px solid #c96a12;transform:rotate(45deg);z-index:10000}
html::after{content:"";position:fixed;right:26px;top:-2px;width:16px;height:16px;background:#e0343a;border:3px solid #c96a12;transform:rotate(45deg);z-index:10000}
`;

/** Sisipkan kulit hanya untuk perintah RPG/Game dan halaman yang belum memakai gameui. */
function skinHtml(html = "") {
  const cat = String(currentStyle().category || "").toLowerCase();
  if (!["rpg", "game", "games"].includes(cat)) return html;
  const h = String(html);
  if (h.includes("gu-frame") || h.includes("data-gu-skin")) return h;
  const tag = `<style data-gu-skin>${CSS}</style>`;
  return /<\/head>/i.test(h) ? h.replace(/<\/head>/i, tag + "</head>") : tag + h;
}

export { skinHtml };
