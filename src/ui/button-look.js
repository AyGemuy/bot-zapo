// Tampilan tombol seluruh bot, diterapkan di titik akhir pengiriman (msg-builder), jadi berlaku untuk semua fitur.
//   layout : horizontal = tombol pertama { name: "" } agar WhatsApp menjajarkan tombol · vertical = tanpa penanda
//   labels : bersih = tanpa emoji/simbol di teks tombol (ikon memakai bawaan WhatsApp) · asli = apa adanya
import * as custom from "@/core/custom.js";
import { registerButtonLook } from "@/client/msg-builder.js";

const LAYOUTS = { horizontal: "Mendatar (horizontal)", vertical: "Menurun (vertikal)" };
const LABELS = { bersih: "Tanpa ikon/simbol", asli: "Teks asli" };

function getLook() {
  const l = custom.store().look ?? {};
  return { layout: l.layout in LAYOUTS ? l.layout : "horizontal", labels: l.labels in LABELS ? l.labels : "bersih" };
}

function setLook(patch = {}) {
  const next = { ...getLook() };
  if (patch.layout in LAYOUTS) next.layout = patch.layout;
  if (patch.labels in LABELS) next.labels = patch.labels;
  custom.store().look = next;
  custom.save();
  return next;
}

// buang simbol/emoji di awal dan emoji di akhir; bila habis (tombol hanya berisi simbol, mis. panah game) teks dipertahankan
function cleanLabel(text, look = getLook()) {
  const s = String(text ?? "");
  if (look.labels !== "bersih") return s;
  const out = s
    .replace(/^(?![0-9#*]\uFE0F?\u20E3)(?:[\p{So}\p{Sm}\p{Sk}\p{Pd}\p{Po}\p{Extended_Pictographic}\p{Emoji_Modifier}\p{Regional_Indicator}\uFE0F\u200D\s](?<![.#!/@?"'*%]))+/u, "")
    .replace(/(?:[\p{Extended_Pictographic}\p{Emoji_Modifier}\p{Regional_Indicator}\uFE0F\u200D\s](?<![0-9#*©®™]))+$/u, "")
    .trim();
  return out || s;
}

function cleanParams(json, look) {
  let p;
  try {
    p = JSON.parse(json);
  } catch {
    return json;
  }
  if (typeof p.display_text === "string") p.display_text = cleanLabel(p.display_text, look);
  if (typeof p.title === "string") p.title = cleanLabel(p.title, look);
  for (const sec of p.sections ?? []) for (const row of sec.rows ?? []) if (typeof row.title === "string") row.title = cleanLabel(row.title, look);
  return JSON.stringify(p);
}

// Penanda mendatar WhatsApp: tombol pertama bernama kosong DENGAN buttonParamsJson "{}".
// Tanpa params, penanda diabaikan dan semua tombol turun vertikal.
const FLAT = () => ({ name: "", buttonParamsJson: "{}" });
const isFlat = b => b && b.name === "";
const isInApp = b => b?.name === "inapp_signup";

function styleButtons(buttons = [], look = getLook()) {
  const list = Array.isArray(buttons) ? buttons.filter(Boolean) : [];
  const hasBlank = list.some(isFlat); // penanda dari pemanggil (mis. layout menu dengan daftar ikon) dihormati apa pun tata letaknya
  const real = list.filter(b => b.name).map(b => (look.labels === "bersih" && !isInApp(b) ? { ...b, buttonParamsJson: cleanParams(b.buttonParamsJson, look) } : b));
  if (!real.length) return real;
  const onlyInApp = real.every(isInApp); // tombol in-app sendirian: tanpa penanda kosong
  const multi = String(real[0].buttonParamsJson ?? "").includes("has_multiple_buttons");
  const hasSelect = real.some(b => b.name === "single_select");
  // 1–3 tombol biasa: penanda ditambahkan otomatis. Daftar pilihan tanpa penanda dari pemanggil tidak diberi penanda.
  const flat = hasBlank || (look.layout === "horizontal" && !hasSelect && !multi);
  return flat && !onlyInApp ? [FLAT(), ...real] : real;
}

registerButtonLook({ buttons: styleButtons, label: cleanLabel });

export { LAYOUTS, LABELS, getLook, setLook, cleanLabel, styleButtons };
