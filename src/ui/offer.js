// Label "offer" (limited_time_offer) di atas pesan bertombol — bisa on/off lewat `.tema offer …`
//   scope "menu"  : hanya menu
//   scope "semua" : menu dan semua pesan bertombol interaktif
import * as custom from "@/core/custom.js";
import { app } from "@/core/state.js";
import { registerOffer } from "@/client/msg-builder.js";

/* ======================= GAYA OFFER (kawai / cool / kustom) ======================= */
// preset menyiapkan teks + kode; "custom" memakai teks/kode yang ditulis sendiri (tidak ditimpa preset).
//   {name} = nama bot · {code} = kode otomatis · {link} = link channel
const OFFER_PRESETS = {
  kawai: {
    label: "Kawai 🌸",
    text: "🌸 Promo manis buat {name} 💕",
    code: "KAWAII",
    emoji: "🌸",
    desc: "Manis, banyak emoji bunga & hati"
  },
  cool: {
    label: "Cool ⚡",
    text: "⚡ LIMITED OFFER · {name}",
    code: "COOL",
    emoji: "⚡",
    desc: "Tegas, huruf kapital, kesan premium"
  },
  neon: {
    label: "Neon ✦",
    text: "✦ {name} PREMIUM ACCESS ✦",
    code: "NEON",
    emoji: "✦",
    desc: "Berkilau, ala bot neoxr"
  },
  minimal: {
    label: "Minimal",
    text: "Penawaran terbatas",
    code: "PROMO",
    emoji: "",
    desc: "Satu baris, tanpa hiasan"
  },
  custom: {
    label: "Kustom (tulis sendiri)",
    text: "",
    code: "",
    emoji: "",
    desc: "Pakai teks & kode buatan sendiri"
  }
};

const slugOf = name => String(name).toLowerCase().replaceAll(/\s+/g, "");

function presetOf(id) {
  const key = String(id ?? "").toLowerCase();
  return OFFER_PRESETS[key] ? key : "custom";
}

function fillOffer(tpl, name) {
  return String(tpl ?? "")
    .replaceAll("{name}", name)
    .replaceAll("{code}", slugOf(name))
    .replaceAll("{link}", app.config?.link || "");
}

function getOffer() {
  const o = custom.store().offer ?? {};
  const name = app.config?.name || "Bot";
  const preset = presetOf(o.preset);
  const p = OFFER_PRESETS[preset];
  // teks kustom menang; bila kosong & preset dipilih → teks preset
  const text = (o.text ? String(o.text) : preset === "custom" ? `${name} Support` : p.text) || `${name} Support`;
  const code = (o.code ? String(o.code) : preset === "custom" ? slugOf(name) : p.code) || slugOf(name);
  return {
    on: o.on === true,
    scope: o.scope === "semua" ? "semua" : "menu",
    preset,
    presets: OFFER_PRESETS,
    emoji: p.emoji || "",
    text: fillOffer(text, name),
    code: fillOffer(code, name).slice(0, 40),
    url: o.url || app.config?.link || "https://wa.me",
    days: Number(o.days) > 0 ? Math.min(365, Number(o.days)) : 0 // 0 = tanpa tanggal berakhir
  };
}

/** Ganti preset: teks & kode ikut preset kecuali preset "custom". */
function setOffer(patch = {}) {
  const cur = { ...getOffer() };
  const next = { ...cur, ...patch };
  if (patch.preset !== undefined) {
    next.preset = presetOf(patch.preset);
    const p = OFFER_PRESETS[next.preset];
    if (next.preset !== "custom") {
      const name = app.config?.name || "Bot";
      if (patch.text === undefined) next.text = fillOffer(p.text, name);
      if (patch.code === undefined) next.code = fillOffer(p.code, name);
      next.emoji = p.emoji || "";
    }
  }
  const store = custom.store();
  store.offer = {
    on: next.on === true,
    scope: next.scope === "semua" ? "semua" : "menu",
    preset: presetOf(next.preset),
    text: String(next.text ?? "").slice(0, 120),
    code: String(next.code ?? "").slice(0, 40),
    url: String(next.url ?? "").slice(0, 300),
    days: Math.max(0, Math.min(365, Number(next.days) || 0))
  };
  custom.save();
  return getOffer();
}

/** isi messageParamsJson.limited_time_offer */
function offerParams(o = getOffer()) {
  return {
    text: o.emoji && !o.text.startsWith(o.emoji) ? `${o.emoji} ${o.text}` : o.text,
    url: o.url,
    copy_code: o.code,
    ...(o.days ? { expiration_time: Math.floor(Date.now() / 1000) + o.days * 86_400 } : {}) // detik
  };
}

registerOffer(() => {
  const o = getOffer();
  return o.on && o.scope === "semua" ? offerParams(o) : null;
});

export { OFFER_PRESETS, getOffer, setOffer, offerParams };
