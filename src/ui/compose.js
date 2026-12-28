// Rakit menu — semua bagian dipadukan sekaligus. Dipakai `.setmenu` dan dashboard web, jadi selalu sinkron.
//   .setmenu loc+offer+doc+list+footer
//   .setmenu --header loc --offer on --media doc --tombol list --teks footer
import * as custom from "@/core/custom.js";
import { getOffer, setOffer } from "@/ui/offer.js";
import { getFormat, setFormat } from "@/ui/button-format.js";
import { LAYOUTS, LABELS, getLook, setLook } from "@/ui/button-look.js";

const PARTS = {
  header: { label: "Header", options: { location: "Lokasi", legacy: "Lokasi legacy (buttonsMessage)", image: "Gambar", document: "Dokumen", video: "Video / GIF", a2ui: "Kartu A2UI", none: "Tanpa header" } },
  media: { label: "Media tambahan (dikirim sebelum menu)", options: { none: "Tanpa", document: "Dokumen", image: "Gambar", video: "Video" } },
  mode: { label: "Tombol", options: { list: "Single list", button: "Tombol cepat", poll: "Poll", text: "Teks saja" } },
  offer: { label: "Offer", options: { off: "Mati", on: "Aktif" } },
  textIn: { label: "Isi menu di", options: { body: "Body", footer: "Footer" } },
  susunan: { label: "Susunan tombol", options: LAYOUTS },
  ikon: { label: "Teks tombol", options: LABELS },
  tema: { label: "Tema (garis & judul)", get options() { return Object.fromEntries(custom.listThemes().map(t => [t.id, t.name])); } },
  format: { label: "Jenis tombol", options: { auto: "Otomatis", cta: "CTA", legacy: "Legacy" } },
  gaya: { label: "Gaya teks", options: Object.fromEntries(Object.entries(custom.MENU_VARIANTS).filter(([k]) => k !== "teks").map(([k, v]) => [k, k === "custom" ? "Ikut tema aktif" : v.split(" — ")[0]])) }
};

const MEDIA = { loc: "location", lokasi: "location", location: "location", legacy: "legacy", img: "image", image: "image", gambar: "image", doc: "document", dokumen: "document", document: "document", video: "video", gif: "video", a2ui: "a2ui", none: "none", noheader: "none", tanpa: "none" };
const MODE = { list: "list", singlelist: "list", single: "list", select: "list", button: "button", tombol: "button", quick: "button", poll: "poll", text: "text", teks: "text" };
const KEYS = { header: "header", media: "media", sidecar: "media", offer: "offer", tombol: "mode", mode: "mode", teks: "textIn", textin: "textIn", isi: "textIn", format: "format", btn: "format", gaya: "gaya", style: "gaya", susunan: "susunan", layout: "susunan", ikon: "ikon", label: "ikon", tema: "tema", theme: "tema" };

/** "loc+offer+doc+list+footer" / "--header loc --offer on" / "media=doc" → { header, media, offer, … }; null bila ada kata tak dikenal. */
function parseCombo(args) {
  const words = [args].flat().join(" ").toLowerCase().replace(/[+,|&]/g, " ").replace(/--/g, " ").split(/\s+/).filter(Boolean);
  const out = {};
  const media = [];
  for (let i = 0; i < words.length; i++) {
    let [w, v] = words[i].split("=");
    const key = KEYS[w];
    // "offer" sendirian = aktif; kunci lain butuh nilai ("--header loc" atau "header=loc")
    if (key && v === undefined) {
      const next = words[i + 1];
      if (key === "offer") v = next === "off" || next === "on" ? words[++i] : "on";
      else if (next !== undefined && !(key === "mode" && !MODE[next])) v = words[++i];
      else if (w === "tombol") { out.mode = "button"; continue; }
      else if (w === "teks") { out.mode = "text"; continue; }
      else return null;
    }
    if (key) {
      const val = key === "header" || key === "media" ? MEDIA[v] : key === "mode" ? MODE[v] : v;
      if (!val || !(val in PARTS[key].options)) return null;
      out[key] = val;
    } else if (w in PARTS.gaya.options) out.gaya = w;
    else if (MEDIA[w]) media.push(MEDIA[w]);
    else if (MODE[w]) out.mode = MODE[w];
    else if (w === "horizontal" || w === "vertical") out.susunan = w;
    else if (w === "nooffer") out.offer = "off";
    else if (w === "body" || w === "footer") out.textIn = w;
    else if (w === "cta" || w === "auto") out.format = w;
    else return null;
  }
  if (media.length) {
    // lokasi/a2ui/tanpa selalu jadi header; sisanya jadi media tambahan
    // "loc+legacy" = lokasi dengan tombol legacy
    if (media.includes("legacy")) for (let i = media.length - 1; i >= 0; i--) if (media[i] === "location") media.splice(i, 1);
    const head = media.find(m => ["location", "legacy", "a2ui", "none"].includes(m)) ?? media[0];
    out.header ??= head;
    const extra = media.find(m => m !== head && m in PARTS.media.options && m !== "none");
    if (extra) out.media ??= extra;
  }
  return Object.keys(out).length ? out : null;
}

function getCombo() {
  const m = custom.getMenu();
  const styled = !m.compose && m.variant !== "custom"; // gaya siap pakai = header lokasi + single list
  return {
    header: styled ? (m.variant === "teks" ? "none" : "location") : m.header in PARTS.header.options ? m.header : "image",
    media: styled ? "none" : (m.sidecar?.kind ?? "none"),
    mode: styled ? (m.variant === "teks" ? "text" : "list") : m.mode,
    offer: getOffer().on ? "on" : "off",
    textIn: m.textIn ?? "body",
    format: getFormat(),
    susunan: getLook().layout,
    ikon: getLook().labels,
    tema: custom.activeThemeId(),
    gaya: m.variant in PARTS.gaya.options ? m.variant : "rapi"
  };
}

/** Terapkan kombinasi. full=true: bagian yang tidak disebut kembali ke bawaan (offer mati, tanpa media, isi di body). */
function applyCombo(patch, { full = false } = {}) {
  const cur = custom.getMenu();
  const next = { ...getCombo(), ...(full ? { media: "none", offer: "off", textIn: "body", format: "auto" } : {}), ...patch };
  for (const [k, part] of Object.entries(PARTS)) if (!(next[k] in part.options)) next[k] = Object.keys(part.options)[0];
  custom.setMenu({
    ...cur,
    compose: true,
    variant: next.gaya,
    style: "",
    theme: "",
    header: next.header,
    showBanner: next.header !== "none",
    mode: next.mode,
    textIn: next.textIn,
    sidecar: { ...cur.sidecar, kind: next.media },
    layout: { ...cur.layout, enabled: false }
  });
  custom.store().pack = "";
  setOffer({ on: next.offer === "on" });
  setFormat(next.format);
  setLook({ layout: next.susunan, labels: next.ikon });
  custom.setButtons({ ...custom.getButtons(), horizontal: next.susunan === "horizontal" });
  if (next.tema !== custom.activeThemeId()) custom.setActiveTheme(next.tema);
  return next;
}

const comboText = c => Object.entries(PARTS).map(([k, p]) => `• ${p.label.split(" (")[0]}: *${p.options[c[k]] ?? c[k]}*`).join("\n");

/** Semua kombinasi untuk satu header: media × tombol × offer × posisi teks. */
function comboRows(header, prefix = ".") {
  const P = PARTS;
  return Object.entries(P.media.options).map(([media, mediaLabel]) => ({
    title: (media === "none" ? "Tanpa media tambahan" : `+ ${mediaLabel}`).slice(0, 24),
    rows: ["list", "button"].flatMap(mode =>
      ["off", "on"].flatMap(offer =>
        ["body", "footer"].map(textIn => ({
          title: `${mode === "list" ? "List" : "Tombol"}${offer === "on" ? " + Offer" : ""} · ${P.textIn.options[textIn]}`.slice(0, 24),
          description: `${P.header.options[header]} · media ${mediaLabel.toLowerCase()} · isi di ${textIn}`.slice(0, 72),
          id: `${prefix}setmenu header=${header} media=${media} tombol=${mode} offer=${offer} teks=${textIn}`
        }))
      )
    )
  }));
}

export { comboRows, PARTS, parseCombo, getCombo, applyCombo, comboText };
