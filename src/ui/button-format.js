// Format tombol seluruh bot — `.tema tombol <auto|cta|legacy>`
//   auto   : sesuai tulisan plugin (menu utama legacy; jadi CTA bila offer aktif)
//   cta    : semua dikirim sebagai interactiveMessage.nativeFlowMessage
//   legacy : buttonsMessage bila isinya hanya tombol balasan (maks 3) dan daftar; selain itu tetap CTA
import * as custom from "@/core/custom.js";
import { registerButtonFormat } from "@/client/msg-builder.js";

const FORMATS = {
  auto: "Sesuai plugin",
  cta: "CTA (interactiveMessage)",
  legacy: "Legacy (buttonsMessage)"
};

function getFormat() {
  const f = custom.store().buttonFormat;
  return Object.hasOwn(FORMATS, f) ? f : "auto";
}

function setFormat(f) {
  if (!Object.hasOwn(FORMATS, f)) return false;
  custom.store().buttonFormat = f;
  custom.save();
  return true;
}

registerButtonFormat(getFormat);

export { FORMATS, getFormat, setFormat };
