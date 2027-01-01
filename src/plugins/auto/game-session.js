// Sesi game yang sudah berakhir: ketika seseorang membalas pesan game lama (yang sesinya sudah
// tidak aktif), bot menjelaskan keadaannya + tombol untuk mulai lagi, bukan diam saja.
// Berlaku untuk semua game (kategori Game & RPG) tanpa perlu diubah satu per satu.
import { sessions as quizSessions } from "@/game/quiz.js";

// perintah yang menyimpan sesinya dengan nama lain di app.db
const STORES = {
  "tebak-logo": "tebak", "tebak-gambar": "tebak", "tebak-hewan": "tebak", "tebak-kabupaten": "tebak",
  "tebak-hero-ml": "tebak", "tebak-hero-genshin": "tebak",
  connect: "connect4", catur: "chess", bomb: "bombs", dadu: "dice", "suit-pvp": "suit",
  "ular-tangga": "snakes", mathgame: "mathAdventure", monopoli: "monopoly"
};

const SMALL = {
  "ᴀ": "a", "ʙ": "b", "ᴄ": "c", "ᴅ": "d", "ᴇ": "e", "ꜰ": "f", "ɢ": "g", "ʜ": "h", "ɪ": "i", "ᴊ": "j",
  "ᴋ": "k", "ʟ": "l", "ᴍ": "m", "ɴ": "n", "ᴏ": "o", "ᴘ": "p", "ǫ": "q", "ʀ": "r", "ꜱ": "s", "ᴛ": "t",
  "ᴜ": "u", "ᴠ": "v", "ᴡ": "w", "x": "x", "ʏ": "y", "ᴢ": "z", "ꜱ": "s"
};

/** "–  *C O N N E C T  4*" → "connect4" (huruf kecil-kapital ikut dibaca) */
function flat(s) {
  return [...String(s ?? "").toLowerCase()]
    .map(c => SMALL[c] ?? c)
    .join("")
    .replace(/[^\p{L}\p{N}]/gu, "");
}

/** Daftar perintah game: [{ name, aliases }] */
function gameCommands() {
  try {
    const cats = app.runtime?.loader?.getCommandsByCategory?.() ?? {};
    return Object.entries(cats)
      .filter(([k]) => /^(game|rpg|minigame|petualangan)$/i.test(k))
      .flatMap(([, list]) => list)
      .map(c => ({ name: String(c.name || "").toLowerCase(), aliases: (c.aliases ?? []).map(a => String(a).toLowerCase()) }))
      .filter(c => c.name);
  } catch {
    return [];
  }
}

/** Sesi game masih hidup? Cek wadah app.db bernama perintahnya (pola semua game: db.<game>[chatId]). */
function stillRunning(chat, cmd) {
  // mesin kuis (quizGame) menyimpan sesinya di memori, bukan di app.db
  if (quizSessions.has(chat)) return true;
  const db = app.db ?? {};
  const wanted = [STORES[cmd], cmd, cmd.replaceAll(/\W/g, "")].filter(Boolean).map(k => k.toLowerCase());
  for (const key of Object.keys(db).filter(k => wanted.includes(k.toLowerCase()))) {
    const store = db[key];
    if (!store || typeof store !== "object" || Array.isArray(store)) continue;
    const entry =
      store[chat] ??
      Object.values(store).find(v => v && typeof v === "object" && (v.chatId === chat || v.chat === chat || v.id === chat));
    if (!entry || typeof entry !== "object") continue;
    const end = Number(entry.expireTime ?? entry.expiresAt ?? entry.expiredAt ?? 0);
    if (!end || end > Date.now()) return true;
  }
  return false;
}

export default {
  name: "gamesessionguard",
  description: "Beri tahu bila sesi game yang dibalas sudah berakhir",
  category: "Auto",
  hidden: true,
  // jalan PALING AKHIR: hanya bila tidak ada game yang menangani balasan ini
  fallback: true,
  before({ msg, ctx }) {
    if (msg?.key?.fromMe || ctx?.isFromMe) return false;
    if (!ctx?.quoted?.fromMe) return false; // hanya balasan ke pesan bot
    const text = String(ctx.text || ctx.body || "").trim();
    if (!text || text.startsWith(ctx.prefix ?? ".")) return false; // perintah tetap jalan normal
    const chat = ctx.id ?? ctx.chat;
    const head = flat(String(ctx.quoted.text || "").split("\n").slice(0, 3).join(" ")).slice(0, 60);
    if (!head) return false;
    // cocokkan judul pesan game yang dibalas dengan nama/alias perintahnya (nama terpanjang menang)
    const hit = gameCommands()
      .flatMap(c => [c.name, ...c.aliases].map(n => ({ cmd: c.name, n })))
      .filter(x => x.n.length >= 4 && head.includes(flat(x.n)))
      .sort((a, b) => b.n.length - a.n.length)[0];
    if (!hit || stillRunning(chat, hit.cmd)) return false;
    const prefix = ctx.prefix ?? ".";
    const body = `Sesi game *${hit.cmd}* di chat ini sudah berakhir, jadi balasanmu tidak diteruskan ke game lama.

Mulai ronde baru dengan \`${prefix}${hit.cmd}\`.`;
    const buttons = [
      { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "🔄 Mulai Lagi", id: `${prefix}${hit.cmd}` }) },
      { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "🎮 Game Lain", id: `${prefix}minigame` }) },
      { name: "quick_reply", buttonParamsJson: JSON.stringify({ display_text: "📋 Menu", id: `${prefix}menu` }) }
    ];
    const send = typeof ctx.send?.cta === "function"
      ? () => ctx.send.cta(body, `${app.config?.name || "bot-zapo"} • Game Center`, buttons, { quoted: msg })
      : () => ctx.reply(body, { quoted: msg });
    Promise.resolve()
      .then(send)
      .catch(() => {});
    return true;
  }
};
