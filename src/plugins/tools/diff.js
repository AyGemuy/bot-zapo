// Bandingkan dua teks per baris (LCS). Pisahkan dengan baris `---`, atau balas pesan lalu tulis teks kedua.
export function diffLines(a, b) {
  const x = a.split("\n"), y = b.split("\n");
  const dp = Array.from({ length: x.length + 1 }, () => new Uint16Array(y.length + 1));
  for (let i = x.length - 1; i >= 0; i--) for (let j = y.length - 1; j >= 0; j--) dp[i][j] = x[i] === y[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const out = [];
  let i = 0, j = 0;
  while (i < x.length && j < y.length) {
    if (x[i] === y[j]) { out.push(["=", x[i]]); i++; j++; }
    else if (dp[i + 1][j] >= dp[i][j + 1]) out.push(["-", x[i++]]);
    else out.push(["+", y[j++]]);
  }
  while (i < x.length) out.push(["-", x[i++]]);
  while (j < y.length) out.push(["+", y[j++]]);
  return out;
}

export default {
  name: "diff",
  aliases: ["bandingkan", "difftext"],
  description: "Bandingkan dua teks: .diff teks1 --- teks2  (atau balas pesan + .diff teks2)",
  example: ".diff halo dunia --- halo bumi",
  category: "Tools",
  async execute({ ctx, query }) {
    let a, b;
    if (query.includes("---")) [a, b] = query.split(/\n?---\n?/).map(s => s.trim());
    else if (ctx.quoted?.text && query.trim()) [a, b] = [ctx.quoted.text, query.trim()];
    if (a == null || b == null) return ctx.usage(".diff <teks1> --- <teks2>\natau balas pesan lalu .diff <teks2>");
    if (a.length + b.length > 6000) return ctx.fail("Teks terlalu panjang (maks 6000 karakter).");
    const d = diffLines(a, b);
    const add = d.filter(l => l[0] === "+").length, del = d.filter(l => l[0] === "-").length;
    if (!add && !del) return ctx.ok("Kedua teks identik.");
    const body = d.map(([t, s]) => `${t === "=" ? " " : t} ${s}`).join("\n");
    return ctx.reply(`*Perbedaan* (+${add} / -${del})\n\`\`\`\n${body.slice(0, 3000)}\n\`\`\``);
  }
};
