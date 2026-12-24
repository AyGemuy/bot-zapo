import axios from "axios";
export default {
  name: "countryinfo",
  aliases: ["country", "negara"],
  description: "Menampilkan informasi lengkap suatu negara",
  category: "Tools",
  example: "countryinfo Indonesia",
  async execute({ sock, ctx, msg, app }) {
    const prefix = ctx.prefix || ".";
    const botName = app.config?.name || "WudysoftBot";
    const footer = app.config.footer || app.config?.footer || `_${botName}_`;
    try {
      const countryInput = (ctx.query || ctx.args?.join(" ") || "").trim();
      if (!countryInput) {
        const helpText =
          `– *C O U N T R Y  I N F O*\n\n` +
          `┌ ◦ *Usage* : ${prefix}countryinfo <nama_negara>\n` +
          `└ ◦ *Example* : ${prefix}countryinfo Indonesia\n\n` +
          `${footer}`;
        return ctx.reply(helpText);
      }
      await ctx.react("⏳");
      const res = await axios.get("https://api.siputzx.my.id/api/tools/countryInfo", {
        params: {
          name: countryInput
        },
        timeout: 3e4
      });
      const data = res.data;
      if (!data || data.status !== true || !data.data) {
        await ctx.react("❌");
        return ctx.reply(
          `– *E R R O R*\n\n` +
            `┌ ◦ *Status* : Negara tidak ditemukan\n` +
            `└ ◦ *Query* : "${countryInput}"\n\n` +
            `${footer}`
        );
      }
      const c = data.data;
      const neighbors = c.neighbors?.length ? c.neighbors.map(v => v.name).join(", ") : "-";
      const languages = c.languages?.native?.join(", ") || c.languages?.official?.join(", ") || "-";
      const area = c.area?.squareKilometers
        ? `${c.area.squareKilometers.toLocaleString("id-ID")} km²`
        : "-";
      await ctx.respond(
        {
          title: `🌍 ${c.name}`,
          image: c.flag,
          fields: [
            ["Ibu kota", c.capital || "-"],
            ["Benua", `${c.continent?.name || "-"} ${c.continent?.emoji || ""}`.trim()],
            ["Kode telepon", c.phoneCode || "-"],
            ["Mata uang", c.currency || "-"],
            ["Bahasa", languages],
            ["Luas", area],
            ["Sisi jalan", c.drivingSide || "-"],
            ["Domain", c.internetTLD || "-"],
            ["Pemerintahan", c.constitutionalForm || "-"],
            ["Terkenal", c.famousFor || "-"],
            ["Tetangga", neighbors]
          ],
          links: c.googleMapsLink ? [{ text: "📍 Google Maps", url: c.googleMapsLink }] : undefined,
          footer
        },
        { quoted: msg }
      );
      await ctx.react("✅");
    } catch (error) {
      await ctx.react("❌");
      const errMsg = error.response?.data?.message || error.message;
      ctx.reply(
        `– *E R R O R*\n\n` +
          `┌ ◦ *Info* : ${errMsg}\n` +
          `└ ◦ *Command* : ${ctx.command || "countryinfo"}\n\n` +
          `${footer}`
      );
    }
  }
};
