// Rich message (AI Rich): pengurai markdown/format WhatsApp → blok rich, pembangun kartu, dan penjemput otomatis untuk pesan CTA.
// Semua fungsi murni kecuali sendRich; kegagalan apa pun dikembalikan sebagai null supaya pemanggil memakai tampilan lama.
import { app } from "@/core/state.js";

const KV = /^[┌│├└╭╰┃┣┗]\s*[◦•·]\s*\*?([^*:\n]{1,40}?)\*?\s*:\s*(.+)$/;
const FENCE = /^```(\w*)\s*$/;
const MAX_TEXT = 3500;

function richEnabled() {
  return app.config?.rich !== false;
}

/** Format WhatsApp (*tebal*, ~coret~) → markdown rich (**tebal**, ~~coret~~). Kode & tautan dibiarkan. */
function waToMd(text) {
  return String(text)
    .split(/(`[^`\n]+`)/g)
    .map((p, i) =>
      i % 2
        ? p
        : p
            .replace(/(?<![*\w])\*(?![\s*])([^*\n]+?)(?<![\s*])\*(?![*\w])/g, "**$1**")
            .replace(/(?<![~\w])~(?![\s~])([^~\n]+?)(?<![\s~])~(?![~\w])/g, "~~$1~~")
    )
    .join("");
}

function splitRow(line) {
  return line
    .trim()
    .replace(/^\||\|$/g, "")
    .split("|")
    .map(c => c.trim());
}
const isSep = l => /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(l);

/** Pecah teks jadi blok: text | heading | code | table | divider | kv (daftar "◦ Kunci : nilai"). */
function parseBlocks(input) {
  const lines = String(input ?? "")
    .replace(/\r/g, "")
    .split("\n");
  const out = [];
  let buf = [];
  const flush = () => {
    const t = buf.join("\n").trim();
    if (t) out.push({ type: "text", text: t });
    buf = [];
  };
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    const f = l.match(FENCE);
    if (f) {
      flush();
      const code = [];
      for (i++; i < lines.length && !FENCE.test(lines[i]); i++) code.push(lines[i]);
      out.push({ type: "code", lang: f[1] || "text", code: code.join("\n") });
      continue;
    }
    if (l.includes("|") && lines[i + 1] && isSep(lines[i + 1])) {
      flush();
      const rows = [splitRow(l)];
      for (i += 2; i < lines.length && lines[i].includes("|") && lines[i].trim(); i++)
        rows.push(splitRow(lines[i]));
      i--;
      out.push({ type: "table", rows });
      continue;
    }
    if (KV.test(l)) {
      const rows = [];
      let j = i;
      for (; j < lines.length && KV.test(lines[j]); j++) {
        const m = lines[j].match(KV);
        rows.push([m[1].trim(), m[2].trim().replace(/^`|`$/g, "")]);
      }
      if (rows.length >= 2) {
        flush();
        out.push({ type: "kv", rows });
        i = j - 1;
        continue;
      }
    }
    const sp = l.match(/^[–—-]\s+\*(.+?)\*\s*$/);
    if (sp && /^(?:\S ){2,}\S|  /.test(sp[1])) {
      flush();
      const words = sp[1].split(/ {2,}/).map(w => w.replace(/ /g, ""));
      out.push({
        type: "heading",
        text: words.map(w => w[0] + w.slice(1).toLowerCase()).join(" ")
      });
      continue;
    }
    const h = l.match(/^\s{0,3}#{1,3}\s+(.+?)\s*#*\s*$/);
    if (h) {
      flush();
      out.push({ type: "heading", text: h[1] });
      continue;
    }
    if (/^\s*(?:---+|___+|═{3,}|─{3,})\s*$/.test(l)) {
      flush();
      out.push({ type: "divider" });
      continue;
    }
    buf.push(l);
  }
  flush();
  return out;
}

/** Apakah isi punya struktur (kode/tabel/judul/daftar kunci) sehingga rich lebih baik daripada teks biasa? */
function isStructured(text) {
  return parseBlocks(text).some(b => b.type !== "text");
}

function chunk(text, size = MAX_TEXT) {
  const parts = [];
  let t = text;
  while (t.length > size) {
    let cut = t.lastIndexOf("\n", size);
    if (cut < size / 2) cut = size;
    parts.push(t.slice(0, cut));
    t = t.slice(cut);
  }
  if (t.trim()) parts.push(t);
  return parts;
}

/**
 * Bangun pesan rich dari spec:
 * { title, text|blocks, fields:[[k,v]], table, code:{lang,code}, images, video, product, post, tasks, reels, latex,
 *   sources:[[icon,url,teks]], tip, suggest:[...], links:[{text,url}], footer, heading }
 */
function buildRich(rich, spec = {}) {
  if (spec.title) rich.setTitle(String(spec.title));
  if (spec.heading) rich.addHeading(String(spec.heading));
  if (spec.images?.length) rich.addImage(spec.images);
  if (spec.video) rich.addVideo(spec.video);
  if (spec.product) rich.addProduct(spec.product);
  if (spec.post) rich.addPost(spec.post);
  const blocks = spec.blocks || (spec.text ? parseBlocks(spec.text) : []);
  for (const b of blocks) {
    if (b.type === "text") for (const c of chunk(waToMd(b.text))) rich.addText(c);
    else if (b.type === "heading") rich.addHeading(b.text);
    else if (b.type === "code") rich.addCode(b.lang || "text", b.code);
    else if (b.type === "table") rich.addTable(b.rows.map(r => r.map(String)));
    else if (b.type === "kv")
      rich.addTable([["Info", "Keterangan"], ...b.rows.map(r => r.map(x => waToMd(String(x))))]);
    else if (b.type === "divider") rich.addDivider();
  }
  if (spec.fields?.length)
    rich.addTable([
      ["Info", "Keterangan"],
      ...spec.fields.map(([k, v]) => [String(k), String(v ?? "-")])
    ]);
  if (spec.table?.length) rich.addTable(spec.table.map(r => r.map(String)));
  if (spec.code) rich.addCode(spec.code.lang || "text", String(spec.code.code ?? ""));
  if (spec.latex) rich.addLatex(spec.latex);
  for (const t of spec.tasks || []) rich.addTask(t);
  if (spec.reels?.length) rich.addReels(spec.reels);
  if (spec.sources?.length) rich.addSource(spec.sources);
  if (spec.tip) rich.addTip(String(spec.tip));
  if (spec.suggest?.length) rich.addSuggest(spec.suggest.map(String).slice(0, 6));
  const links = (spec.links || []).filter(l => l?.url && l?.text);
  if (links.length)
    rich.addFooterAction(
      links.slice(0, 5).map(l => ({ text: String(l.text), url: String(l.url) }))
    );
  if (spec.footer) rich.setFooter(String(spec.footer));
  return rich;
}

/** Ubah panggilan sendCta(body, footer, buttons, options) menjadi spec rich; null bila tidak cocok. */
function ctaToSpec(body, footer, buttons, options = {}) {
  if (!richEnabled() || options.rich === false) return null;
  if (options.video || options.document || options.location || options.locationMessage) return null;
  const img = options.media || options.image;
  if (img && !/^https?:\/\//i.test(String(img))) return null;
  if (options.mediaType && options.mediaType !== "image") return null;
  if (options.params || options.rawButtons) return null;
  const text = String(body || "").trim();
  if (!text || text.length > 6000) return null;
  const list = Array.isArray(buttons) ? buttons : [];
  const links = [],
    suggest = [];
  let copy = false;
  for (const b of list) {
    let p = b;
    try {
      p =
        typeof b?.buttonParamsJson === "string"
          ? { name: b.name, ...JSON.parse(b.buttonParamsJson) }
          : b;
    } catch {
      return null;
    }
    const name = p?.name;
    if (name === "cta_url" && p.url)
      links.push({ text: p.display_text || p.title || "Buka", url: p.url });
    else if (name === "quick_reply") {
      const t = String(p.id || "").trim();
      if (!/^[.!#/]\S/.test(t) || t.length > 40) return null; // pil saran mengirim TEKS: hanya cocok untuk id berupa perintah
      suggest.push(t);
    } else if (name === "cta_copy") copy = true;
    else return null; // list, panggilan, dll. tetap lewat tampilan tombol lama
  }
  const blocks = parseBlocks(text);
  if (copy && text.length < 300 && !blocks.some(b => b.type !== "text")) return null; // jawaban pendek: tombol salin dipertahankan
  if (links.length > 5 || suggest.length > 6) return null;
  return {
    title: options.title || options.header || "",
    images: img ? [img] : undefined,
    blocks,
    links,
    suggest,
    footer: footer ? String(footer) : ""
  };
}

/** Kirim spec lewat builder AIRich. Mengembalikan pesan terkirim, atau null bila gagal/dinonaktifkan. */
async function sendRich(Rich, sock, jid, spec, sendOpts = {}) {
  if (!richEnabled()) return null;
  try {
    const rich = buildRich(new Rich(sock), spec);
    if (sendOpts.contextInfo) rich.setContextInfo(sendOpts.contextInfo);
    return await rich.send(jid, sendOpts.quoted ? { quoted: sendOpts.quoted } : {});
  } catch (e) {
    console.error("[rich] gagal, pakai tampilan biasa:", e?.message || e);
    return null;
  }
}

export { richEnabled, waToMd, parseBlocks, isStructured, buildRich, ctaToSpec, sendRich };
