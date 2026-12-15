// Mode bot: public (semua orang boleh memakai perintah) atau self (hanya owner).
export default {
  name: "mode",
  aliases: ["self", "public", "modeself", "modepublic"],
  description: "Atur mode bot: public (semua orang) atau self (hanya owner)",
  category: "Owner",
  owner: true,
  example: ".mode self | .mode public | .self | .public | .mode",
  async execute({ ctx, app }) {
    const cmd = String(ctx.cmd || "").toLowerCase();
    const arg = String(ctx.args?.[0] ?? "").toLowerCase();
    const want =
      /self/.test(cmd) || arg === "self"
        ? "self"
        : /public/.test(cmd) || arg === "public"
          ? "public"
          : null;
    const now = app.config?.self === true ? "self" : "public";
    if (!want) {
      return ctx.info(
        `Mode saat ini: *${now}*\n\n• *public* — semua orang bisa memakai perintah\n• *self* — hanya owner\n\nGanti: ${ctx.prefix || "."}mode self / ${ctx.prefix || "."}mode public`
      );
    }
    if (want === now) return ctx.info(`Bot sudah dalam mode *${want}*.`);
    app.config.self = want === "self";
    try {
      const { saveSetting } = await import("@/server/api.js");
      saveSetting("self", app.config.self);
    } catch {}
    return ctx.ok(
      want === "self"
        ? "Mode *self* aktif: hanya owner yang dilayani."
        : "Mode *public* aktif: semua orang bisa memakai perintah."
    );
  }
};
