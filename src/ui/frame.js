// Satu bingkai pesan untuk SEMUA balasan bot (admin only, error, sukses, judul fitur, dst).
// Plugin cukup menulis "–  *J U D U L*\n\nisi" atau "❌ isi"; bentuk akhirnya mengikuti gaya pesan (.tema / .settemplate).
const SMALL = "ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ";
/** penanda tak terlihat: teks sudah dibingkai → jangan dibingkai dua kali */
const MARK = "\u2063";

const smallCaps = t => String(t).toLowerCase().replace(/[a-z]/g, c => SMALL[c.charCodeAt(0) - 97]);

// "J U D U L  K E D U A" → "Judul Kedua"
function plainTitle(t) {
  let s = String(t).trim();
  if (/^(\S )+\S?( {2,}(\S )*\S)*$/.test(s))
    s = s.split(/ {2,}/).map(w => w.replace(/ /g, "")).join(" ");
  return s.toLowerCase().replace(/(^|\s)(\S)/g, (_, a, b) => a + b.toUpperCase());
}

const STATUS_TITLE = { "❌": "Gagal", "⚠️": "Perhatian", "⚠": "Perhatian", "✅": "Berhasil", "ℹ️": "Info", "ℹ": "Info", "🚫": "Ditolak", "⏳": "Memproses", "💡": "Cara Pakai" };
const EMOJI = "(❌|⚠️|⚠|✅|ℹ️|ℹ|🚫|⏳|💡)️?";
const TITLE_LINE = /^\s*[–—]\s{1,3}\*([^*\n]{2,60})\*[ \t]*(?=\n|$)/;
const STATUS_HEAD = new RegExp(`^\\s*${EMOJI}[ \\t]*\\*([^*\\n]{2,40})\\*[ \\t]*(?=\\n)`, "u");
const STATUS_LINE = new RegExp(`^\\s*${EMOJI}[ \\t]*(?=\\S)`, "u");

function iconFor(title) {
  if (/denied|only|banned|disabled|not admin|ditolak|khusus/i.test(title)) return "🚫";
  if (/error|gagal|time ?out|invalid|out of|limit/i.test(title)) return "❌";
  if (/success|berhasil|sukses/i.test(title)) return "✅";
  if (/warning|peringatan|maintenance|unregistered/i.test(title)) return "⚠️";
  return "";
}

/** Kenali bentuk pesan → { icon, title, body } atau null (teks biasa dibiarkan). */
function parse(text) {
  let m = TITLE_LINE.exec(text);
  if (m) {
    const title = plainTitle(m[1]);
    return { icon: iconFor(title), title, body: text.slice(m[0].length) };
  }
  m = STATUS_HEAD.exec(text);
  if (m) return { icon: m[1], title: plainTitle(m[2]), body: text.slice(m[0].length) };
  m = STATUS_LINE.exec(text);
  if (m && text.length <= 700) {
    const body = text.slice(m[0].length);
    // daftar baris bertanda ✅/❌ (checklist) bukan pesan status
    if (new RegExp(`\\n\\s*${EMOJI}`, "u").test(body)) return null;
    return { icon: m[1], title: STATUS_TITLE[m[1]] || "Info", body, status: true };
  }
  return null;
}

/**
 * Susun pesan menurut gaya. style: pong | plain | modern | card
 * card = biarkan bentuk "–  *J U D U L*" (diatur tema garis).
 */
function compose(style, { icon, title, body, status }, { name = "Bot", footer = false, dash = "–" } = {}) {
  const content = String(body ?? "").trim();
  const mark = icon || dash || "•";
  if (style === "plain")
    return status ? `${icon} ${content}` : `${icon ? icon + " " : ""}*${title}*\n\n${content}`.trim();
  if (style === "modern") return `${mark} *${title}*\n${content}`.trim();
  // pong
  const foot = footer && content.length <= 900 && !content.includes("©") ? `\n\n© ${smallCaps(name)}` : "";
  return `${mark} ${smallCaps(title)}${content ? "\n\n" + content : ""}${foot}`;
}

function frame(text, { style, name, footer, dash } = {}) {
  if (typeof text !== "string" || !text || style === "card" || text.includes(MARK)) return text;
  const p = parse(text);
  if (!p) return text;
  return compose(style, p, { name, footer, dash }) + MARK;
}

export { MARK, smallCaps, plainTitle, parse, compose, frame };
