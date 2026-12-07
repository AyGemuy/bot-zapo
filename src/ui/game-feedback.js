// Umpan balik jawaban game yang terasa "real": Benar / Dikit lagi / Hangat / Salah — dengan petunjuk bertahap & hitungan percobaan.
import { BoundedMap } from "@/core/state.js";

function norm(s) {
  return String(s ?? "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
function lev(a, b) {
  if (a === b) return 0;
  const m = a.length,
    n = b.length;
  if (!m || !n) return Math.max(m, n);
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++)
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[n];
}
/** 0..1 — kemiripan teks (Levenshtein + tumpang tindih kata). */
function similarity(guess, answer) {
  const g = norm(guess),
    a = norm(answer);
  if (!g || !a) return 0;
  if (g === a) return 1;
  const ls = 1 - lev(g, a) / Math.max(g.length, a.length);
  const gw = new Set(g.split(" ")),
    aw = a.split(" ");
  const overlap = aw.filter(w => gw.has(w)).length / aw.length;
  const sub =
    a.includes(g) || g.includes(a)
      ? Math.min(g.length, a.length) / Math.max(g.length, a.length)
      : 0;
  return Math.max(ls, overlap * 0.9, sub);
}
/** "Benar / dikit lagi / hangat / salah" untuk jawaban teks, angka, atau pilihan. */
function judge(guess, answer, { kind = "text" } = {}) {
  if (kind === "number") {
    const g = Number(String(guess).replace(",", ".")),
      a = Number(answer);
    if (!Number.isFinite(g) || !Number.isFinite(a)) return { verdict: "wrong", score: 0 };
    if (Math.abs(g - a) < 0.01) return { verdict: "correct", score: 1 };
    const rel = Math.abs(g - a) / Math.max(Math.abs(a), 1);
    return {
      verdict: rel <= 0.1 ? "close" : rel <= 0.35 ? "warm" : "wrong",
      score: Math.max(0, 1 - rel),
      direction: g < a ? "lebih besar" : "lebih kecil"
    };
  }
  const s = similarity(guess, answer);
  if (kind === "choice") return { verdict: s === 1 ? "correct" : "wrong", score: s };
  return {
    verdict: s === 1 ? "correct" : s >= 0.7 ? "close" : s >= 0.5 ? "warm" : "wrong",
    score: s
  };
}
function mask(answer, reveal) {
  const chars = [...String(answer)];
  const idx = chars.map((c, i) => (/\s/.test(c) ? -1 : i)).filter(i => i >= 0);
  const show = new Set(
    idx
      .slice(0, 1)
      .concat(idx.slice(-Math.max(0, reveal - 1)))
      .slice(0, reveal)
  );
  return chars.map((c, i) => (/\s/.test(c) ? "  " : show.has(i) ? c.toUpperCase() : "_")).join(" ");
}
const attempts = new BoundedMap(500, 30 * 60e3);
function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}
const WRONG = [
  "Belum tepat, coba lagi!",
  "Masih salah, jangan menyerah!",
  "Bukan itu jawabannya.",
  "Hmm, belum pas. Pikirkan lagi!",
  "Salah nih — ayo tebak lagi!"
];
const CLOSE = ["Dikit lagi! 🔥", "Hampir benar! 🔥", "Tinggal selangkah lagi! 🔥"];
const WARM = ["Lumayan dekat… 🤏", "Mulai hangat 🌡️", "Arahnya sudah benar, teruskan!"];

/** Bangun teks + reaksi untuk jawaban yang salah. */
function wrongFeedback({
  chatId,
  sender,
  guess,
  answer,
  kind = "text",
  name = "Pemain",
  hintAfter = 3
} = {}) {
  const key = `${chatId}:${sender}`;
  const n = (attempts.get(key) || 0) + 1;
  attempts.set(key, n);
  const j = judge(guess, answer, { kind });
  const head =
    j.verdict === "close"
      ? `🔥 *DIKIT LAGI!*`
      : j.verdict === "warm"
        ? `🌡️ *HANGAT*`
        : `❌ *SALAH!*`;
  const line =
    j.verdict === "close" ? pick(CLOSE) : j.verdict === "warm" ? pick(WARM) : pick(WRONG);
  const bar = "▰".repeat(Math.round(j.score * 8)).padEnd(8, "▱");
  const rows = [
    `${head}  _percobaan ke-${n}_`,
    "",
    `Hi ${name}! "${String(guess).slice(0, 40)}" — ${line}`
  ];
  if (kind === "number" && j.direction)
    rows.push(`Petunjuk: jawabannya *${j.direction}* dari tebakanmu.`);
  if (kind !== "choice" && kind !== "number")
    rows.push(`Kedekatan: ${bar} ${Math.round(j.score * 100)}%`);
  if (kind !== "number" && answer && n >= hintAfter)
    rows.push(
      `Hint: \`${mask(answer, Math.min(n - hintAfter + 1, Math.ceil(String(answer).length / 3)))}\``
    );
  return {
    text: rows.join("\n"),
    emoji: j.verdict === "close" ? "🔥" : j.verdict === "warm" ? "🌡️" : "❌",
    verdict: j.verdict,
    attempt: n
  };
}
/** Panggil saat jawaban benar agar hitungan percobaan pemain direset. */
function resetAttempts(chatId, sender) {
  return attempts.delete(`${chatId}:${sender}`);
}

export { similarity, judge, wrongFeedback, resetAttempts };
