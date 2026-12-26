export default {
  name: "infosaluran",
  aliases: ["mysaluran"],
  description: "Tautan saluran resmi bot",
  category: "Main",
  async execute({ ctx, app }) {
    const link = app.config?.link;
    if (!link) return ctx.reply("Saluran belum diatur.");
    return ctx.send.cta(`Saluran resmi *${app.config?.name || "bot"}*`, app.config?.footer || "", [
      { name: "cta_url", params: { display_text: "⌕ buka saluran", url: link, merchant_url: link } }
    ]);
  }
};
