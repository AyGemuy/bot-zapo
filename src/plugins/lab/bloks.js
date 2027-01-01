// Widget Bloks / A2UI (im_a2ui): contoh lengkap komponen katalog — teks, gambar, progres, pilihan, tab, tombol.
// Builder A2UI-nya sama dengan .builder a2ui; di sini bentuk ringkas untuk uji cepat.
import { sendA2UIWidget } from "@/ui/a2ui.js";

export default {
  name: "bloks",
  aliases: ["a2uidemo", "bloksdemo"],
  description: "Contoh widget Bloks/A2UI (im_a2ui): .bloks Judul | isi",
  category: "Tools",
  example: ".bloks Profil Bot | Halo dari widget",
  async execute({ ctx, sock, msg, app }) {
    const [title = app.config?.name || "Bot", text = "Widget Bloks (im_a2ui)"] = String(ctx.query || "")
      .split("|")
      .map(s => s.trim());
    const ui = ctx.a2ui();
    const head = ui.text(title, { variant: "title" });
    const body = ui.text(text, { variant: "body" });
    const bar = ui.progressBar(60);
    const pick = ui.choicePicker("Pilih", [
      { label: "Menu", value: "menu" },
      { label: "Semua fitur", value: "allmenu" }
    ]);
    const card = ui.card(ui.column([body, bar, pick]));
    ui.root([head, card]);
    await sendA2UIWidget(sock, ctx.chat, {
      a2ui: ui,
      bodyText: "",
      footer: app.config?.footer || "",
      buttons: [
        {
          name: "cta_url",
          params: { display_text: "Source", url: `https://github.com/${app.config?.repo || "AyGemuy/bot-zapo"}`, merchant_url: "https://github.com" }
        }
      ],
      quoted: msg
    });
  }
};
