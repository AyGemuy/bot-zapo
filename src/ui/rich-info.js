// Satu pintu untuk balasan "unified response rich" (format respons bot WhatsApp): judul, teks,
// tabel, kode, gambar, dan layar HTML — dikirim lewat relay + edit susulan seperti .ping & .sc.
// Dipakai plugin supaya tampilan seragam dan tidak ada banner verifikasi unduhan.
//
//   const sent = await richReport(ctx, {
//     title: "⏱️ Runtime",
//     text: "Bot aktif & siap melayani",
//     tables: [[["Bot", "Nilai"], ["Uptime", "2j"]]],
//     code: { language: "bash", content: ".ping" },
//     html: "<b>Halo</b>",                     // opsional: layar HTML di dalam bubble rich
//     htmlTitle: "Preview", htmlUrl: "https://…", trustedSources: ["example.com"],
//     image: "https://…/banner.jpg",            // gambar utama (hero)
//     links: [{ text: "GitHub", url: "https://…" }],
//     copy: { text: "npm start", label: "Salin" },
//     suggest: [".menu", ".ping"],
//     tip: "Ketuk saran di bawah",
//     footer: "bot-zapo"
//   });
//   if (!sent) return ctx.reply("..."); // teks cadangan bila rich gagal
//
// Tiga pintu:
//   richReport      → hanya rich, kembalikan true/false (pemanggil siapkan cadangan sendiri)
//   richOrText      → rich, otomatis jatuh ke teks rapi bila gagal
//   richWithButtons → rich + tombol pilihan (single_select / CTA) dalam satu panggilan

import { renderCard, shrink, linesFromSpec, themeOf } from "@/ui/card-image.js";

function table(rows) {
  if (!Array.isArray(rows) || !rows.length) return null;
  return rows.map(r => (Array.isArray(r) ? r.map(c => String(c ?? "")) : [String(r ?? "")]));
}

/** HTML → teks biasa (cadangan bila layar HTML tidak didukung penerima). */
function htmlToPlainText(html) {
  return String(html ?? "")
    .replaceAll(/<script[\s\S]*?<\/script>/gi, "")
    .replaceAll(/<style[\s\S]*?<\/style>/gi, "")
    .replaceAll(/<br\s*\/?>/gi, "\n")
    .replaceAll(/<\/(div|p|section|h[1-6]|li|tr)>/gi, "\n")
    .replaceAll(/<[^>]+>/g, "")
    .replaceAll("&nbsp;", " ")
    .replaceAll("&amp;", "&")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'")
    .replaceAll(/[ \t]+\n/g, "\n")
    .replaceAll(/\n{3,}/g, "\n\n")
    .trim();
}

function esc(value) {
  return String(value ?? "").replaceAll(/[&<>"']/g, c =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]
  );
}

/**
 * Kartu HTML bertema (layar HTML di dalam bubble rich) — gaya modern seperti kartu bot premium.
 * Warna bisa diatur: accent (garis & judul), bg1/bg2 (gradasi latar), warna teks tetap kontras.
 */
function htmlCard({
  title = "",
  text = "",
  footer = "",
  accent = "#b9954d",
  bg1 = "#0a2e22",
  bg2 = "#061812",
  ink = "#e8f4e5",
  label = ""
} = {}) {
  return `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>
*{box-sizing:border-box}html,body{margin:0;background:transparent;font-family:Arial,Helvetica,sans-serif}
body{padding:6px;background:radial-gradient(circle at 50% 4%,${esc(bg1)},${esc(bg2)} 72%)}
.card{padding:14px;border:2px solid ${esc(accent)};border-radius:16px;background:linear-gradient(145deg,${esc(bg1)},${esc(bg2)} 60%);color:${esc(ink)};box-shadow:inset 0 0 0 3px rgba(255,255,255,.04),0 7px 18px #000b}
.title{text-align:center;color:${esc(accent)};font:bold 16px Arial Black,Arial,sans-serif;letter-spacing:.6px}
.rule{height:2px;margin:9px 0;background:linear-gradient(90deg,transparent,${esc(accent)},transparent)}
.body{white-space:pre-wrap;overflow-wrap:anywhere;font:13px/1.45 monospace}
.footer{margin-top:11px;text-align:center;color:${esc(accent)};opacity:.8;font:10px monospace}
</style></head><body><div class="card">
${title ? `<div class="title">${esc(title)}</div><div class="rule"></div>` : ""}
<div class="body">${esc(text)}</div>
${footer ? `<div class="footer">${esc(footer)}</div>` : ""}
</div>${label ? `<!-- ${esc(label)} -->` : ""}</body></html>`;
}

/** Spesifikasi rich → teks WhatsApp rapi (dipakai sebagai cadangan). */
function specToText(spec = {}) {
  const out = [];
  if (spec.title) out.push(`*${spec.title}*`);
  for (const t of [spec.text].flat().filter(Boolean)) out.push(String(t));
  for (const tb of [spec.tables ?? spec.table].flat().filter(Boolean)) {
    const rows = table(tb) ?? [];
    if (rows.length) out.push(rows.map(r => r.join(" : ")).join("\n"));
  }
  for (const c of [spec.codes ?? spec.code].flat().filter(Boolean)) {
    const code = typeof c === "string" ? c : (c.content ?? c.code ?? "");
    if (code) out.push("```" + String(code) + "```");
  }
  if (spec.html && typeof spec.html === "string") {
    const t = htmlToPlainText(spec.html);
    if (t) out.push(t);
  }
  for (const l of [spec.links].flat().filter(Boolean))
    out.push(`🔗 ${l.text ? `${l.text}: ` : ""}${l.url ?? l}`);
  if (spec.copy) out.push(`📋 ${spec.copy.text ?? spec.copy}`);
  if (spec.tip) out.push(`_${spec.tip}_`);
  if (spec.footer) out.push(`_${spec.footer}_`);
  return out.join("\n\n").trim();
}

/** Susun AIRich (unified response) dari satu objek spesifikasi. */
function buildRich(ctx, spec = {}) {
  const rich = ctx.rich?.() ?? ctx.card?.();
  if (!rich || typeof rich.addTable !== "function") return null;
  const r = rich;
  if (spec.title) r.setTitle?.(String(spec.title));
  const hero = spec.image ?? spec.hero;
  if (hero) r.addImage?.(hero);
  for (const t of [spec.text].flat().filter(Boolean)) r.addText(String(t));
  for (const tb of [spec.tables ?? spec.table].flat().filter(Boolean)) {
    const rows = table(tb);
    if (rows) r.addTable(rows);
  }
  for (const c of [spec.codes ?? spec.code].flat().filter(Boolean)) {
    const code = typeof c === "string" ? c : (c.content ?? c.code ?? "");
    if (code)
      r.addCode(
        typeof c === "string" ? (spec.language ?? "") : (c.language ?? spec.language ?? ""),
        String(code)
      );
  }
  if (spec.html) {
    if (Array.isArray(spec.html) || (typeof spec.html === "object" && spec.html !== null))
      r.addRichHtml?.(spec.html, spec.htmlTitle ?? "Preview");
    else
      r.addHtml?.(
        String(spec.html),
        spec.trustedSources ?? [],
        spec.htmlTitle ?? "",
        spec.htmlUrl ?? ""
      );
  }
  if (spec.links?.length)
    r.addSource?.(spec.links.map(l => [l.favicon ?? "", l.url ?? l, l.title ?? l.text ?? ""]));
  if (spec.copy)
    r.addCopyAction?.(
      String(spec.copy.text ?? spec.copy),
      spec.copy.label ?? "Salin",
      spec.copy.alignment ?? "RIGHT"
    );
  if (spec.suggest?.length) r.addSuggest?.(spec.suggest);
  if (spec.tip) r.addTip?.(String(spec.tip));
  if (spec.footer) r.addFOAText?.(String(spec.footer));
  return r;
}

/**
 * Kirim balasan rich. Mengembalikan true bila terkirim, false bila gagal (pemanggil menyiapkan teks cadangan).
 */
async function richReport(ctx, spec = {}, options = {}) {
  try {
    const r = buildRich(ctx, spec);
    if (!r) return false;
    await r.send(options.jid || ctx.chat || ctx.id, {
      quoted: options.quoted ?? ctx.msg,
      // unified response: pakai `unifiedResponse` (bukan submessage native), tanpa banner verifikasi
      native: options.native ?? false,
      ...options
    });
    return true;
  } catch (e) {
    console.warn("[rich] gagal kirim:", e?.message || e);
    return false;
  }
}

/** Rich dulu; kalau gagal, kirim teks rapi hasil specToText(). */
async function richOrText(ctx, spec = {}, options = {}) {
  const ok = await richReport(ctx, spec, options);
  if (ok) return true;
  // cadangan gambar (jimp/ffmpeg) sebelum jatuh ke teks biasa
  if (options.card === true) {
    const img = await sendCardImage(ctx, spec, { ...options, buttons: null });
    if (img) return "image";
  }
  const text = specToText(spec);
  if (!text) return false;
  await ctx.reply(text, { noButtons: true, quoted: options.quoted ?? ctx.msg });
  return "text";
}

/**
 * Kirim spesifikasi rich sebagai KARTU GAMBAR (PNG/JPEG) — cadangan untuk penerima yang
 * tidak mendukung layar HTML/rich, dan dipakai fitur .kartu. Tanpa sharp: jimp + ffmpeg.
 * Opsi: { theme, width, quoted, caption, buttons, jpeg=true, selectTitle, sections }
 */
async function sendCardImage(ctx, spec = {}, options = {}) {
  try {
    const theme = themeOf(options.theme ?? spec.theme);
    const png = await renderCard({
      title: spec.title ?? "",
      lines: linesFromSpec(spec),
      footer: spec.footer ?? "",
      theme: options.theme ?? spec.theme,
      width: options.width,
      accent: spec.accent ?? theme.accent,
      bg1: spec.bg1 ?? theme.bg1,
      bg2: spec.bg2 ?? theme.bg2,
      ink: spec.ink ?? theme.ink
    });
    if (!png) return false;
    const jpeg = options.jpeg === false ? null : await shrink(png, options.quality ?? 4);
    const media = jpeg ?? png;
    const jid = options.jid || ctx.chat || ctx.id;
    const caption = String(options.caption ?? spec.caption ?? spec.title ?? "").trim();
    await ctx.send.to(
      jid,
      {
        image: media,
        mimetype: jpeg ? "image/jpeg" : "image/png",
        caption
      },
      { quoted: options.quoted ?? ctx.msg }
    );
    let list = options.buttons;
    if (!list && Array.isArray(options.sections) && options.sections.length) {
      list = [
        {
          name: "single_select",
          buttonParamsJson: JSON.stringify({
            title: String(options.selectTitle ?? "Pilih").slice(0, 24),
            sections: options.sections
          })
        }
      ];
    }
    if (list?.length && typeof ctx.sendCta === "function")
      await ctx
        .sendCta(String(options.buttonBody ?? caption ?? "Pilih salah satu."), spec.footer ?? "", list, {
          quoted: options.quoted ?? ctx.msg
        })
        .catch(() => null);
    return true;
  } catch (e) {
    console.warn("[kartu] kirim gagal:", e?.message || e);
    return false;
  }
}

/**
 * Rich + tombol dalam satu panggilan.
 * buttons: daftar tombol nativeFlow (mis. hasil ctx.pickList) atau null.
 * Opsi `sections`/`selectTitle` membangun single_select otomatis.
 */
async function richWithButtons(ctx, spec = {}, buttons = null, options = {}) {
  const ok = await richOrText(ctx, spec, options);
  let list = buttons;
  if (!list && Array.isArray(options.sections) && options.sections.length) {
    list = [
      {
        name: "single_select",
        buttonParamsJson: JSON.stringify({
          title: String(options.selectTitle ?? "Pilih").slice(0, 24),
          sections: options.sections
        })
      }
    ];
  }
  if (list?.length && typeof ctx.sendCta === "function") {
    const body = String(options.buttonBody ?? spec.title ?? "").trim() || "Pilih salah satu.";
    try {
      await ctx.sendCta(body, spec.footer ?? "", list, { quoted: options.quoted ?? ctx.msg });
    } catch (e) {
      console.warn("[rich] tombol gagal:", e?.message || e);
    }
  }
  return ok;
}

export {
  buildRich,
  sendCardImage,
  richReport,
  richOrText,
  richWithButtons,
  specToText,
  htmlToPlainText,
  htmlCard
};
export default richReport;
