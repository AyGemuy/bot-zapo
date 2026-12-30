// Cakupan "semua": header dan panel Menu dari template ikut dipakai SEMUA pesan bertombol, bukan hanya menu.
// Dipasang ke builder Button, jadi plugin tidak perlu diubah. Pesan yang sudah punya media/judul sendiri tidak disentuh.
import * as custom from "@/core/custom.js";
import { app } from "@/core/state.js";
import { registerDecorator } from "@/client/msg-builder.js";
import { getOffer } from "@/ui/offer.js";

async function decorate(btn) {
  if (getOffer().scope !== "semua") return;
  const menu = custom.getMenu();
  const name = app.config?.name || "Bot";
  if (menu.sheet && btn._buttons.length > 1 && !btn._params?.bottom_sheet)
    btn._params = { ...btn._params, bottom_sheet: { in_thread_buttons_limit: 1, divider_indices: [1], list_title: name, button_title: menu.listTitle } };
  const media = app.config?.media?.banner1 || app.config?.media?.thumb;
  if (btn._data || btn._title || !media) return;
  try {
    if (menu.header === "location") await btn.setLocation(media, name, app.config?.footer || "");
    else if (menu.header === "image") btn.setImage(media);
    else if (menu.header === "document") btn.setDocument(media, { fileName: menu.docName, mimetype: "application/pdf" });
  } catch (e) {
    console.warn("[tema] header template gagal dipasang:", e?.message || e);
  }
}

registerDecorator(decorate);
export { decorate };
