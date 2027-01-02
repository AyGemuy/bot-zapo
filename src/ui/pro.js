// Gaya "pro": satu penata untuk SEMUA balasan plugin. Dipanggil dari textStyler (core/custom.js),
// jadi plugin tidak perlu diubah. Aman dijalankan berulang (hasil kedua sama dengan hasil pertama).
// Yang tidak disentuh: blok ```kode```, URL, papan permainan, dan isi yang dikirim dengan noStyle.

// emoji dipakai hemat: satu per pesan (judul atau status), dipilih dari isi judul lalu kategori; tak cocok = tanpa emoji
const TOPICS = [
  [/tiktok|youtube|video|film|movie|reels?\b/i, "🎬"], [/musik|music|lagu|song|audio|spotify|lirik|lyrics/i, "🎵"],
  [/gambar|image|foto|photo|wallpaper|pinterest/i, "🖼️"], [/stiker|sticker/i, "🎨"], [/cuaca|weather|gempa|bmkg/i, "🌦️"],
  [/berita|news/i, "📰"], [/saldo|harga|bank|transaksi|topup|market|shop|toko/i, "💰"], [/profil|profile|biodata|user/i, "👤"],
  [/rank|leaderboard|peringkat/i, "🏆"], [/quran|surah|ayat|doa|sholat|shalat/i, "🕌"], [/download|unduh/i, "📥"],
  [/cari|search|hasil pencarian/i, "🔎"], [/aturan|rules|peringatan|warn/i, "⚠️"], [/tebak|kuis|quiz|game/i, "🎮"],
  [/ping|speed|server|status|runtime/i, "📊"], [/owner/i, "👑"], [/admin|grup|group/i, "👥"]
];
const ICONS = {
  ai: "🤖", downloader: "📥", download: "📥", game: "🎮", games: "🎮", rpg: "⚔️", group: "👥", owner: "👑", admin: "👥",
  sticker: "🎨", maker: "🖌️", tools: "🛠️", search: "🔎", internet: "🌐", info: "ℹ️", anime: "🌸",
  audio: "🎵", sound: "🎵", islam: "🕌", quran: "🕌", religion: "🕌", stalk: "🔎", stalker: "🔎", premium: "💎", news: "📰", berita: "📰"
};
const EMOJI = /^\s*[*_~`]*\p{Extended_Pictographic}/u;
const BOARD = /[⬛⬜🟥🟦🟩🟨🟧🟪🟫]{3,}|(?:[1-9]️⃣\s*){3,}|[┌├└]?[─━]*[┬┼┴]/u;
const HINT = /^(ketik|balas|gunakan|klik|tekan|tap|ketuk|pilih|contoh|tips?|catatan|note)\b/i;

const iconOf = (category, title = "") =>
  TOPICS.find(([re]) => re.test(title))?.[1] ?? ICONS[String(category || "").toLowerCase()] ?? "";

/** hiasan khas teks AI (✨ ✦ 🚀 🔥 …) di sekitar judul dibuang */
const DECOR = /^(?:[✨✦✧⭐🌟🚀🔥💫]\uFE0F?\s*)+|(?:\s*[✨✦✧⭐🌟🚀🔥💫]\uFE0F?)+$/gu;

/** "T E B A K  L O G O" → "TEBAK LOGO" */
const unspace = s =>
  /^(?:\S ){2,}\S(?:\s{2,}(?:\S ?)+)*$/u.test(s) ? s.split(/\s{2,}/).map(w => w.replace(/ /g, "")).join(" ") : s;

const titleCase = s => (s === s.toUpperCase() ? s.toLowerCase().replace(/(^|\s)(\p{L})/gu, (_, a, b) => a + b.toUpperCase()) : s);

/** teks judul dari semua bentuk judul yang dipakai plugin, atau null */
function headingOf(line) {
  const m =
    line.match(/^\s*[–—]\s*\*?([^*\n]{2,60}?)\*?\s*$/u) ||
    line.match(/^\s*乂\s*\*?([^*\n]{2,60}?)\*?\s*$/u) ||
    line.match(/^\s*[┌╭][─┈]*[⬡❖]?\s*[「〔『]\s*([^」〕』]{2,60}?)\s*[」〕』].*$/u) ||
    line.match(/^\s*[✦❀◆⚡━]{1,3}\s*\*([^*\n]{2,60})\*\s*[✦❀◆⚡━]{0,3}\s*$/u) ||
    line.match(/^\s*\*([^*\n:]{2,48})\*\s*$/u);
  return m ? titleCase(unspace(m[1].replace(/\*/g, "").replace(DECOR, "").trim())) || null : null;
}

/** `.perintah` diberi backtick (bukan di dalam backtick, URL, atau angka desimal) */
const codeCommands = s =>
  s.replace(/(^|[\s(])(\.[a-z][\w-]{1,30})(?=$|[\s),!?]|\.(?:\s|$))/gi, "$1`$2`");

function formatLine(line) {
  const raw = line.replace(/\t/g, "  ").replace(/\s+$/, "");
  if (!raw.trim()) return "";
  // baris yang sudah ditata penata ini dibiarkan
  if (/^ {2}(?:[▸◦]|\d{1,3}\.)/u.test(raw)) return raw;
  // garis bingkai kosong / penutup
  if (/^\s*[┌│├└╭╰┊┃╔║╚▛▌▙]?[─━┈═▄▀\s]*[⬡❍]?\s*$/u.test(raw) && /[┌│├└╭╰┊┃╔║╚▛▌▙─━┈═]/u.test(raw)) return null;
  const head = headingOf(raw);
  if (head) return { head };
  let body = raw.replace(/^\s*[┌│├└╭╰┊┃║▌]+[─┈]*\s*/u, "");
  const framed = body !== raw;
  const bulleted = /^\s*[◦•▸›➤✧◇○⬤♢↳⌁ϟ◌·✦✧࿎]\s+|^\s*-\s+/u.test(body);
  body = body.replace(/^\s*(?:[◦•▸›➤✧◇○⬤♢↳⌁ϟ◌·✦✧࿎]|-)\s+/u, "").trim();
  if (!body) return null;
  const kv = body.match(/^\*?([\p{L}][\p{L}\p{N} ./()_-]{0,23}?)\*?\s*:(?!\/\/)\s*\*?\s*(\S.*)$/u);
  if (kv && !/^(https?|wa)$/i.test(kv[1])) {
    const [, key, value] = kv;
    return `  ▸ *${key.trim()}* : ${codeCommands(value.trim())}`;
  }
  if (bulleted || framed) return `  ◦ ${codeCommands(body)}`;
  const numbered = body.match(/^(\d{1,3})[.)]\s+(.*)$/);
  if (numbered) return `  ${numbered[1]}. ${codeCommands(numbered[2])}`;
  const plain = body.replace(/^_(.*)_$/u, "$1").replace(/^💡\s*/u, "");
  if (HINT.test(plain) && !/[*_~]/.test(plain)) return `💡 _${codeCommands(plain)}_`;
  return codeCommands(body);
}

/** status singkat diberi emoji bila belum punya */
function statusIcon(text) {
  if (/\p{Extended_Pictographic}/u.test(text)) return text;
  if (/^(gagal|error|maaf|tidak (bisa|dapat|ditemukan|valid)|salah)\b/i.test(text)) return `❌ ${text}`;
  if (/^(berhasil|sukses|selesai)\b/i.test(text)) return `✅ ${text}`;
  if (/^(tunggu|sedang|memproses|loading|mencari|mengunduh)\b/i.test(text)) return `⏳ ${text}`;
  return text;
}

function pretty(text, { category } = {}) {
  if (typeof text !== "string" || !text.trim() || BOARD.test(text)) return text;
  // blok kode disisihkan utuh
  const blocks = [];
  const masked = text.replace(/```[\s\S]*?```/g, m => `\u0001${blocks.push(m) - 1}\u0001`);
  const out = [];
  // sudah ada emoji dari plugin → tidak ditambah lagi
  let decorated = /\p{Extended_Pictographic}/u.test(masked.replace(/💡|ℹ️/gu, ""));
  for (const line of masked.split("\n")) {
    if (line.includes("\u0001")) { out.push(line); continue; }
    const f = formatLine(line);
    if (f === null) continue;
    if (typeof f === "object") {
      if (out.length && out.at(-1) !== "") out.push("");
      const icon = decorated || EMOJI.test(f.head) ? "" : iconOf(category, f.head);
      if (icon) decorated = true;
      out.push(`${icon ? `${icon} ` : ""}*${f.head}*`, "");
    } else if (f.startsWith("💡 ") && out.length && out.at(-1) !== "") out.push("", f);
    else if (f !== "" || (out.length && out.at(-1) !== "")) out.push(f);
  }
  let result = out.join("\n").replace(/\n{3,}/g, "\n\n").trim();
  // pesan status (gagal / berhasil / memproses) cukup satu emoji di depan
  if (!decorated) result = statusIcon(result);
  return result.replace(/\u0001(\d+)\u0001/g, (_, i) => blocks[+i]);
}

export { pretty, iconOf };
