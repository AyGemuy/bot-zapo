// Angka → kata (terbilang Indonesia) dan angka Romawi dua arah.
const S = ["", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan", "sepuluh", "sebelas"];
export function terbilang(n) {
  n = Math.floor(Math.abs(n));
  if (n < 12) return S[n];
  if (n < 20) return `${terbilang(n - 10)} belas`;
  if (n < 100) return `${terbilang(Math.floor(n / 10))} puluh ${terbilang(n % 10)}`.trim();
  if (n < 200) return `seratus ${terbilang(n - 100)}`.trim();
  if (n < 1000) return `${terbilang(Math.floor(n / 100))} ratus ${terbilang(n % 100)}`.trim();
  if (n < 2000) return `seribu ${terbilang(n - 1000)}`.trim();
  if (n < 1e6) return `${terbilang(Math.floor(n / 1e3))} ribu ${terbilang(n % 1e3)}`.trim();
  if (n < 1e9) return `${terbilang(Math.floor(n / 1e6))} juta ${terbilang(n % 1e6)}`.trim();
  if (n < 1e12) return `${terbilang(Math.floor(n / 1e9))} miliar ${terbilang(n % 1e9)}`.trim();
  return `${terbilang(Math.floor(n / 1e12))} triliun ${terbilang(n % 1e12)}`.trim();
}
const R = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
export const toRoman = n => R.reduce((s, [v, r]) => { while (n >= v) { s += r; n -= v; } return s; }, "");
export const fromRoman = s => {
  const m = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
  let t = 0;
  for (let i = 0; i < s.length; i++) t += m[s[i]] < (m[s[i + 1]] ?? 0) ? -m[s[i]] : m[s[i]];
  return t;
};

export default {
  name: "terbilang",
  aliases: ["roman", "romawi", "angkakata"],
  description: "Angka ke kata Indonesia & Romawi: .terbilang 1250000 · .roman 2024 · .roman MCMXC",
  example: ".terbilang 1250000",
  category: "Tools",
  async execute({ ctx }) {
    const a = String(ctx.arg(0)).trim();
    if (/^[ivxlcdm]+$/i.test(a)) {
      const up = a.toUpperCase();
      const n = fromRoman(up);
      return toRoman(n) === up ? ctx.reply(`*${up}* = *${n}*`) : ctx.fail("Angka Romawi tidak valid.");
    }
    const n = Number(a.replace(/[.,](?=\d{3}\b)/g, ""));
    if (!Number.isFinite(n) || n < 0 || n >= 1e15) return ctx.usage(".terbilang <angka 0–999 triliun> | .roman <1–3999 | Romawi>");
    const word = n === 0 ? "nol" : terbilang(n);
    const rom = n >= 1 && n <= 3999 && Number.isInteger(n) ? `\n*Romawi* : ${toRoman(n)}` : "";
    return ctx.reply(`*${n.toLocaleString("id-ID")}*\n_${word} ${String(ctx.cmd).startsWith("terbilang") || true ? "rupiah" : ""}_`.replace(" rupiah_", " rupiah_") + rom);
  }
};
