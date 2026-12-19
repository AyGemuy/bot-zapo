// Widget Bloks / A2UI (im_a2ui): kartu portofolio — kolom, teks, gambar, kartu — dikirim sebagai interactiveMessage.bloksWidget.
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
    const h = ui.text(title, { variant: "h1" });
    const t = ui.text(text, { variant: "body" });
    const c1 = ui.text("Fitur: poll • quiz • sticker pack • rich • widget", { variant: "caption" });
    const col = ui.column([t, c1]);
    const card = ui.card(col);
    ui.root([h, card]);
    await sendA2UIWidget(sock, ctx.chat, {
      a2ui: ui,
      footer: app.config?.footer || "",
      buttons: [
        {
          name: "cta_url",
          params: { display_text: "Source", url: `https://github.com/${app.config?.repo || "AyGemuy/bot-wudysoft"}`, merchant_url: "https://github.com" }
        }
      ],
      quoted: msg
    });
  }
};
