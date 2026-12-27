// Label "offer" (limited_time_offer) di atas pesan bertombol — bisa on/off lewat `.tema offer …`
//   scope "menu"  : hanya menu
//   scope "semua" : menu dan semua pesan bertombol interaktif
import * as custom from "@/core/custom.js";
import { app } from "@/core/state.js";
import { registerOffer } from "@/client/msg-builder.js";

function getOffer() {
  const o = custom.store().offer ?? {};
  const name = app.config?.name || "Bot";
  return {
    on: o.on === true,
    scope: o.scope === "semua" ? "semua" : "menu",
    text: o.text || `${name} Support`,
    code: o.code || String(name).toLowerCase().replace(/\s+/g, ""),
    url: o.url || app.config?.link || "https://wa.me",
    days: Number(o.days) > 0 ? Math.min(365, Number(o.days)) : 0 // 0 = tanpa tanggal berakhir
  };
}

function setOffer(patch) {
  custom.store().offer = { ...getOffer(), ...custom.store().offer, ...patch };
  custom.save();
  return getOffer();
}

/** isi messageParamsJson.limited_time_offer */
function offerParams(o = getOffer()) {
  return {
    text: o.text,
    url: o.url,
    copy_code: o.code,
    ...(o.days ? { expiration_time: Math.floor(Date.now() / 1000) + o.days * 86_400 } : {}) // detik
  };
}

registerOffer(() => {
  const o = getOffer();
  return o.on && o.scope === "semua" ? offerParams(o) : null;
});

export { getOffer, setOffer, offerParams };
