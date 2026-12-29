// Tic-tac-toe melawan bot: .tic-tac-toe lalu balas angka 1-9 (atau .tic-tac-toe 5).
const games = new Map(); // chat:pemain -> papan
const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
const NUM = ["1️⃣", "2️⃣", "3️⃣", "4️⃣", "5️⃣", "6️⃣", "7️⃣", "8️⃣", "9️⃣"];

const draw = b => [0, 3, 6].map(i => [0, 1, 2].map(j => (b[i + j] === "X" ? "❌" : b[i + j] === "O" ? "⭕" : NUM[i + j])).join("")).join("\n");
const winner = b => LINES.find(l => b[l[0]] && l.every(i => b[i] === b[l[0]])) && true;
const free = b => [...b.keys()].filter(i => !b[i]);
/** bot: menang bila bisa, blokir lawan, tengah, lalu acak */
function botMove(b) {
  for (const mark of ["O", "X"])
    for (const i of free(b)) {
      b[i] = mark;
      const w = winner(b);
      b[i] = "";
      if (w) return i;
    }
  const f = free(b);
  return !b[4] ? 4 : f[Math.floor(Math.random() * f.length)];
}

const again = (ctx, text, cmd, opts) =>
  ctx.send.cta(text, app.config?.footer || "", [{ name: "quick_reply", params: { display_text: "Main lagi", id: `${ctx.prefix || "."}${cmd}` } }], opts);
const record = new Map(); // chat:pemain -> { menang, kalah, seri }

async function play(ctx, key, pos) {
  const b = games.get(key);
  if (b[pos]) return ctx.reply("Kotak itu sudah terisi.");
  b[pos] = "X";
  let result = winner(b) ? "Kamu menang! 🎉" : "";
  if (!result && free(b).length) {
    b[botMove(b)] = "O";
    if (winner(b)) result = "Bot menang 🤖";
  }
  if (!result && !free(b).length) result = "Seri 🤝";
  if (!result) return ctx.reply(`${draw(b)}\n\nGiliranmu: balas angka 1-9 (nyerah untuk berhenti)`);
  games.delete(key);
  const r = record.get(key) ?? { menang: 0, kalah: 0, seri: 0 };
  r[result.startsWith("Kamu") ? "menang" : result.startsWith("Bot") ? "kalah" : "seri"]++;
  record.set(key, r);
  return again(ctx, `${draw(b)}\n\n${result}\nRekor: ${r.menang} menang · ${r.kalah} kalah · ${r.seri} seri`, "tic-tac-toe");
}

export default {
  name: "tic-tac-toe",
  aliases: ["tictactoe"],
  description: "Tic-tac-toe melawan bot",
  example: "tic-tac-toe",
  category: "Game",
  cooldown: 2,
  async execute({ ctx }) {
    const key = `${ctx.id}:${ctx.sender}`;
    const pos = Number(ctx.args?.[0]) - 1;
    if (!games.has(key)) games.set(key, Array(9).fill(""));
    if (pos >= 0 && pos < 9) return play(ctx, key, pos);
    return ctx.reply(`*Tic-Tac-Toe* — kamu ❌\n\n${draw(games.get(key))}\n\nBalas angka 1-9 (nyerah untuk berhenti)`);
  },
  async before({ ctx }) {
    const key = `${ctx.id}:${ctx.sender}`;
    if (!games.has(key)) return false;
    const text = String(ctx.body ?? ctx.text ?? "").trim().toLowerCase();
    if (text === "nyerah") {
      games.delete(key);
      await ctx.reply("Permainan dihentikan.");
      return true;
    }
    if (!/^[1-9]$/.test(text)) return false;
    await play(ctx, key, Number(text) - 1);
    return true;
  }
};
