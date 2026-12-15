import { getQuote, setQuote, QUOTE_MODES } from "../../core/custom.js";

// .setquote normal|fake|random — atur gaya kutipan balasan bot (juga tersedia di dashboard › Tampilan)
export default {
  name: "setquote",
  aliases: ["quotemode", "setreply", "modequote"],
  description: "Atur reply bot: normal / fake quote / random",
  category: "Owner",
  owner: true,
  example: ".setquote normal | fake | random | status",
  execute: async (sock, ctx) => {
    const a = String(ctx.args?.[0] || "status").toLowerCase();
    const cur = getQuote();
    if (a in QUOTE_MODES) {
      const q = setQuote({ ...cur, mode: a });
      return ctx.reply(`✅ Mode reply: *${q.mode}* — ${QUOTE_MODES[q.mode]}`);
    }
    const act =
      cur.fakes
        .filter(f => f.enabled)
        .map(f => `${f.name} (${f.kind})`)
        .join(", ") || "—";
    return ctx.reply(
      `– *S E T Q U O T E*\n\n┌ ◦ *Mode* : ${cur.mode}\n│ ◦ *Fake aktif* : ${act}\n└ ◦ *Ubah* : .setquote normal | fake | random\n\n_Tambah/edit fake quote di dashboard › Tampilan._`
    );
  }
};
