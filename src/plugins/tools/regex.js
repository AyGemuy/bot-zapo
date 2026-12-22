// Uji regex aman: dijalankan di sandbox vm dengan batas waktu agar tidak menggantung (ReDoS).
import vm from "node:vm";

export default {
  name: "regex",
  aliases: ["regextest", "rx"],
  description: "Uji regex: .regex /pola/flag | teks uji (atau balas pesan)",
  example: ".regex /(\\d+)-(\\w+)/g | 12-ab 34-cd",
  category: "Tools",
  async execute({ ctx, query }) {
    const [pat, ...tail] = query.split("|");
    const text = tail.join("|").trim() || ctx.quoted?.text;
    const m = pat.trim().match(/^\/(.+)\/([a-z]*)$/s);
    if (!m || !text) return ctx.usage(".regex /pola/flag | teks uji");
    let out;
    try {
      const sandbox = { src: m[1], fl: m[2].includes("g") ? m[2] : m[2] + "g", text: text.slice(0, 5000), res: null };
      vm.runInNewContext(
        `const re = new RegExp(src, fl); const r = []; let x; while ((x = re.exec(text)) && r.length < 50) { r.push({ i: x.index, m: x[0], g: x.slice(1), n: x.groups ?? null }); if (x[0] === "") re.lastIndex++; } res = r;`,
        sandbox,
        { timeout: 300 }
      );
      out = sandbox.res;
    } catch (e) {
      return ctx.fail(/timed out/i.test(e.message) ? "Regex terlalu lambat (dihentikan setelah 300 ms)." : `Regex tidak valid: ${e.message}`);
    }
    if (!out.length) return ctx.reply("Tidak ada yang cocok.");
    const lines = out.slice(0, 15).map((r, i) => `${i + 1}. \`${r.m}\` @${r.i}${r.g.length ? ` · grup: ${r.g.map(x => `\`${x ?? "-"}\``).join(" ")}` : ""}`);
    return ctx.reply(`*${out.length} cocok*\n\n${lines.join("\n")}${out.length > 15 ? "\n…" : ""}`);
  }
};
