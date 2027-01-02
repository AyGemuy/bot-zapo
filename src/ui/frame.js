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

/** penanda kedua: bingkai punya garis sendiri → tema garis tidak boleh mengubahnya */
const RAILS = "\u2064";

/** daftar bentuk pesan (dipakai .tema, .settemplate) */
const FRAMES = {
  unicode: "Unicode: bingkai ╭╰┏╔, butir, dan judul bisa dipadukan",
  pro: "Pro: terstruktur, ikon, label tebal, perintah ber-backtick",
  polos: "Tanpa gaya: teks apa adanya",
  pong: "Judul huruf kecil-kapital + footer",
  plain: "Polos: ikon + teks",
  modern: "Judul tebal, isi rapat",
  card: "Ikut garis & judul tema",
  welcome: "╭─〔 judul 〕 bergaris samping",
  yz: "乂 J U D U L dengan ╭┈ ›",
  daftar: "━━ JUDUL ━━",
  tree: "◇ pohon bercabang ├─",
  nexray: "Semua huruf kecil-kapital",
  kotak: "╭┈┈⬡「 judul 」",
  elegan: "╔═══ ≪ JUDUL ≫",
  neon: "▛▀▀ ⚡ JUDUL",
  sakura: "❀ ── judul ── ❀",
  bulat: "╭─❍ JUDUL",
  bintang: "✦━━『 judul 』━━✦",
  kutip: "Judul tebal + garis kutipan",
  terminal: "Monospace ala terminal",
  kapsul: "◖ JUDUL ◗",
  istana: "┏━━━ ♔ JUDUL",
  gelombang: "﹏ judul ﹏",
  panah: "➠ JUDUL",
  monokrom: "▮ 𝙹𝚄𝙳𝚄𝙻",
  klasik: "┌─「 JUDUL 」",
  ninja: "⫷ judul ⫸",
  awan: "☁︎ JUDUL",
  petir: "⚡━━ JUDUL ━━⚡",
  permata: "◆━━━ judul ━━━◆",
  // ── desain tambahan (inspirasi SUKUNA_MD: crimson … freeway) — semuanya beda bentuk ──
  crimson: "╭━━ ❖ JUDUL ━━╮ merah tegas",
  oracle: "✧ ⟡ judul ⟡ ✧",
  glitch: "▚▞ JUDUL ▞▚",
  runic: "ᚱᚢᚾ judul ᚾᚢᚱ",
  obsidian: "▬▬ JUDUL ▬▬",
  vapor: "⌁⌁ judul ⌁⌁ bergaris titik",
  mirage: "⟢ judul ⟣",
  eclipse: "◐━━ JUDUL ━━◑",
  phantom: "⌗ judul ⌗ samar",
  monolith: "█▌JUDUL▐█",
  void: "⦿ judul ⦿",
  titanium: "▣━━ JUDUL ━━▣",
  inferno: "🔥━━ JUDUL ━━🔥",
  codex: "⟦ judul ⟧",
  onyx: "◆◆ JUDUL ◆◆",
  kord: "⌇ judul ⌇",
  arcade: "▛▀▀▀ JUDUL ▀▀▀▜",
  matrix: "ᛗ judul ᛗ hijau kode",
  samurai: "【 JUDUL 】",
  ghost: "░▒ judul ▒░",
  classy: "✧ JUDUL ✧",
  freeway: "▰▰ judul ▰▰"
};

const spacedUp = t => String(t).toUpperCase().split(/\s+/).map(w => [...w].join(" ")).join("  ");
const fancy = (up, low) => t =>
  Array.from(String(t), c => {
    const n = c.charCodeAt(0);
    if (n >= 65 && n <= 90) return String.fromCodePoint(up + n - 65);
    if (n >= 97 && n <= 122) return String.fromCodePoint(low + n - 97);
    return c;
  }).join("");
const bold = fancy(0x1d5d4, 0x1d5ee);
const mono = fancy(0x1d670, 0x1d68a);

/** bagian yang tidak boleh diubah huruf: kode, URL, mention, perintah, placeholder */
const KEEP = /```[\s\S]*?```|`[^`\n]+`|https?:\/\/\S+|@\d+|\S+@\S+|(?<![\w])[.!#\/][a-zA-Z][\w-]*|\{\w+\}/g;
function capsKeep(text) {
  let out = "", last = 0;
  for (const m of text.matchAll(KEEP)) {
    out += smallCaps(text.slice(last, m.index)) + m[0];
    last = m.index + m[0].length;
  }
  return out + smallCaps(text.slice(last));
}

const ITEM = /^\s*(?:[┌│└├╭╰]┈?\s*(?:[◦›•➤]\s*)?|[•◦]\s+)/;

/** isi → baris; "┌ ◦ x" bawaan plugin jadi butir bergaya, blok kode dibiarkan utuh */
function rows(content, bullet) {
  let code = false;
  return content.split("\n").map(line => {
    const fence = (line.match(/```/g) || []).length;
    const inside = code || fence > 0;
    if (fence % 2) code = !code;
    if (inside) return { raw: line };
    const t = line.trim();
    if (!t) return { blank: true };
    if (ITEM.test(line)) {
      const v = line.replace(ITEM, "").trim();
      return v ? { text: (bullet ? bullet + " " : "") + v, item: true } : { blank: true };
    }
    return { text: line };
  });
}

/** head + isi ber-prefix + penutup */
function railed(head, content, { rail, bullet, end, blank = rail.trimEnd() }) {
  const body = rows(content, bullet).map(r => (r.raw !== undefined ? r.raw : r.blank ? blank : rail + r.text));
  return [head, ...body, end].filter(x => x !== undefined && x !== null && x !== false).join("\n");
}

const LAYOUTS = {
  welcome: (i, t, c) =>
    railed(`╭─〔 ${i} *${t.toUpperCase()}* 〕`, c, { rail: "┊  ", bullet: "◆", end: "╰──────────────" }),
  yz: (i, t, c) => {
    const list = rows(c, "›");
    const items = list.filter(r => r.item);
    let n = 0;
    const body = list.map(r => {
      if (r.raw !== undefined) return r.raw;
      if (r.blank) return "";
      if (!r.item) return r.text;
      const mark = items.length === 1 || n === items.length - 1 ? "╰┈" : n === 0 ? "╭┈" : "┊ ";
      n++;
      return `${mark}  ${r.text}`;
    });
    return `乂  *${spacedUp(t)}*\n\n${body.join("\n")}`;
  },
  daftar: (i, t, c) =>
    `━━ *${t.toUpperCase()}* ━━\n${rows(c, "▸").map(r => r.raw ?? (r.blank ? "" : r.text)).join("\n")}\n━━━━━━━━━━━━━━`,
  tree: (i, t, c) =>
    railed(`┊ 〔 ${i} *${t}* 〕`, c, { rail: "┊  ├─ ", bullet: "◇", end: "┊", blank: "┊" }),
  nexray: (i, t, c) => `${i} ${smallCaps(t)}\n\n${capsKeep(c)}`,
  kotak: (i, t, c) => railed(`╭┈┈⬡「 ${i} ${smallCaps(t)} 」`, c, { rail: "┃ ", bullet: "✧", end: "╰┈┈┈┈┈┈┈┈┈⬡" }),
  elegan: (i, t, c) => railed(`╔═══ ≪ ${i} ${bold(t.toUpperCase())} ≫`, c, { rail: "║ ", bullet: "◈", end: "╚═════════════" }),
  neon: (i, t, c) => railed(`▛▀▀ ${i} ${mono(t.toUpperCase())}`, c, { rail: "▌ ", bullet: "▸", end: "▙▄▄▄▄▄▄▄▄▄▄" }),
  sakura: (i, t, c) => railed(`❀ ───── ${i} *${smallCaps(t)}* ───── ❀`, c, { rail: "  ", bullet: "✿", end: "❀ ─────────────── ❀", blank: "" }),
  bulat: (i, t, c) => railed(`╭─❍ ${i} *${bold(t.toUpperCase())}*`, c, { rail: "┊ ", bullet: "○", end: "╰────────────❍" }),
  bintang: (i, t, c) => railed(`✦━━『 ${i} *${smallCaps(t)}* 』━━✦`, c, { rail: "  ", bullet: "➤", end: "✦━━━━━━━━━━━━━━✦", blank: "" }),
  kutip: (i, t, c) => railed(`${i} *${bold(t.toUpperCase())}*`, c, { rail: "> ", bullet: "•", end: null, blank: "" }),
  kapsul: (i, t, c) => railed(`◖ ${i} *${t.toUpperCase()}* ◗`, c, { rail: "  ", bullet: "⬤", end: null, blank: "" }),
  istana: (i, t, c) => railed(`┏━━━ ♔ ${i} *${t.toUpperCase()}*`, c, { rail: "┃ ", bullet: "♢", end: "┗━━━━━━━━━━━" }),
  gelombang: (i, t, c) => railed(`﹏﹏ ${i} *${smallCaps(t)}* ﹏﹏`, c, { rail: "〰 ", bullet: "", end: "﹏﹏﹏﹏﹏﹏﹏﹏", blank: "〰" }),
  panah: (i, t, c) => railed(`➠ ${i} *${t.toUpperCase()}*`, c, { rail: "  ", bullet: "↳", end: null, blank: "" }),
  monokrom: (i, t, c) => railed(`▮ ${i} *${mono(t.toUpperCase())}*`, c, { rail: "▯ ", bullet: "", end: null }),
  klasik: (i, t, c) => railed(`┌─「 ${i} *${t.toUpperCase()}* 」`, c, { rail: "│ ", bullet: "•", end: "└────" }),
  ninja: (i, t, c) => railed(`⫷ ${i} *${smallCaps(t)}* ⫸`, c, { rail: "⌁ ", bullet: "", end: null, blank: "" }),
  awan: (i, t, c) => railed(`☁︎ ${i} *${t.toUpperCase()}*`, c, { rail: "  ", bullet: "◌", end: "☁︎ ☁︎ ☁︎", blank: "" }),
  petir: (i, t, c) => railed(`⚡━━ ${i} *${bold(t.toUpperCase())}* ━━⚡`, c, { rail: "ϟ ", bullet: "", end: null, blank: "" }),
  permata: (i, t, c) => railed(`◆━━━ ${i} *${smallCaps(t)}* ━━━◆`, c, { rail: "◇ ", bullet: "", end: "◆━━━━━━━━━━◆", blank: "" }),
  crimson: (i, t, c) =>
    railed(`╭━━ ❖ ${i} *${bold(t.toUpperCase())}* ━━╮`, c, { rail: "┃ ", bullet: "▸", end: "╰━━━━━━❖━━━━━━╯" }),
  oracle: (i, t, c) => railed(`✧ ⟡ ${i} *${smallCaps(t)}* ⟡ ✧`, c, { rail: "┆ ", bullet: "◦", end: "✧ ───────────── ✧", blank: "┆" }),
  glitch: (i, t, c) => railed(`▚▞ ${i} *${mono(t.toUpperCase())}* ▞▚`, c, { rail: "▌ ", bullet: "▚", end: "▚▞▚▞▚▞▚▞▚▞▚▞" }),
  runic: (i, t, c) => railed(`ᚱᚢᚾ ${i} *${smallCaps(t)}* ᚾᚢᚱ`, c, { rail: "᛫ ", bullet: "᛫", end: "ᚱᚢᚾ᛫ᚾᚢᚱ", blank: "᛫" }),
  obsidian: (i, t, c) => railed(`▬▬ ${i} *${bold(t.toUpperCase())}* ▬▬`, c, { rail: "▪ ", bullet: "", end: "▬▬▬▬▬▬▬▬▬▬", blank: "" }),
  vapor: (i, t, c) => railed(`⌁⌁ ${i} *${smallCaps(t)}* ⌁⌁`, c, { rail: "  ", bullet: "◇", end: "░░░░░░░░░░░", blank: "" }),
  mirage: (i, t, c) => railed(`⟢ ${i} *${t.toUpperCase()}* ⟣`, c, { rail: "╎ ", bullet: "∙", end: null, blank: "╎" }),
  eclipse: (i, t, c) => railed(`◐━━ ${i} *${bold(t.toUpperCase())}* ━━◑`, c, { rail: "│ ", bullet: "◍", end: "◐━━━━━━━━━━━◑" }),
  phantom: (i, t, c) => railed(`⌗ ${i} *${smallCaps(t)}* ⌗`, c, { rail: "  ", bullet: "▫", end: "⌗ ⌗ ⌗", blank: "" }),
  monolith: (i, t, c) => railed(`█▌ ${i} *${mono(t.toUpperCase())}* ▐█`, c, { rail: "▌ ", bullet: "■", end: "█▌▐█▌▐█▌▐█" }),
  void: (i, t, c) => railed(`⦿ ${i} *${smallCaps(t)}* ⦿`, c, { rail: "  ", bullet: "∙", end: "⦿ ─────────── ⦿", blank: "" }),
  titanium: (i, t, c) => railed(`▣━━ ${i} *${bold(t.toUpperCase())}* ━━▣`, c, { rail: "▏ ", bullet: "▪", end: "▣━━━━━━━━━━━━▣" }),
  inferno: (i, t, c) => railed(`🔥━━ ${i} *${bold(t.toUpperCase())}* ━━🔥`, c, { rail: "▏ ", bullet: "▸", end: "🔥━━━━━━━━━━🔥" }),
  codex: (i, t, c) => railed(`⟦ ${i} *${smallCaps(t)}* ⟧`, c, { rail: "⟡ ", bullet: "·", end: "⟦ ────────── ⟧", blank: "⟡" }),
  onyx: (i, t, c) => railed(`◆◆ ${i} *${bold(t.toUpperCase())}* ◆◆`, c, { rail: "▮ ", bullet: "◆", end: "◆◆◆◆◆◆◆◆◆◆" }),
  kord: (i, t, c) => railed(`⌇ ${i} *${smallCaps(t)}* ⌇`, c, { rail: "⌇ ", bullet: "⌁", end: "⌇⌇⌇⌇⌇⌇⌇⌇⌇" }),
  arcade: (i, t, c) => railed(`▛▀▀▀ ${i} *${mono(t.toUpperCase())}* ▀▀▀▜`, c, { rail: "▌ ", bullet: "►", end: "▙▄▄▄▄▄▄▄▄▄▄▄▄▟" }),
  matrix: (i, t, c) => railed(`ᛗ ${i} *${mono(t.toUpperCase())}* ᛗ`, c, { rail: "▮ ", bullet: "»", end: "ᛗ 01001101 ᛗ" }),
  samurai: (i, t, c) => railed(`【 ${i} *${t.toUpperCase()}* 】`, c, { rail: "｜ ", bullet: "・", end: "【 ────────── 】", blank: "｜" }),
  ghost: (i, t, c) => railed(`░▒ ${i} *${smallCaps(t)}* ▒░`, c, { rail: "░ ", bullet: "∙", end: "░▒░▒░▒░▒░▒░▒", blank: "░" }),
  classy: (i, t, c) => railed(`✧ ${i} *${bold(t.toUpperCase())}* ✧`, c, { rail: "│ ", bullet: "❖", end: "✧━━━━━━━━━━✧" }),
  freeway: (i, t, c) => railed(`▰▰ ${i} *${smallCaps(t)}* ▰▰`, c, { rail: "▏ ", bullet: "▹", end: "▰▰▰▰▰▰▰▰▰▰" }),
  terminal: (i, t, c) =>
    c.includes("```") || /(?<![\w])[.][a-z]\w/i.test(c) || /(?<![\w])[*_~](?=\S)/.test(c)
      ? `\`$ ${t.toLowerCase()}\`\n${rows(c, "-").map(r => r.raw ?? (r.blank ? "" : r.text)).join("\n")}`
      : "```\n$ " + t.toLowerCase() + "\n" + rows(c.replace(/[*_]/g, ""), "-").map(r => (r.blank ? "" : "  " + r.text)).join("\n") + "\n```"
};

/**
 * Susun pesan menurut gaya (lihat FRAMES). card = biarkan "–  *J U D U L*" (diatur tema garis).
 */
function compose(style, { icon, title, body, status }, { name = "Bot", footer = false, dash = "–" } = {}) {
  const content = String(body ?? "").trim();
  const mark = icon || dash || "•";
  if (style === "unicode") return status || !title ? `${icon ? icon + " " : ""}${content}` : `${icon ? icon + " " : ""}*${title}*\n\n${content}`.trim();
  if (style === "pro") return status || !title ? `${icon ? icon + " " : ""}${content}` : `${icon || "✨"} *${title}*\n\n${content}`.trim();
  if (style === "polos") return status || !title ? `${icon ? icon + " " : ""}${content}` : `${icon ? icon + " " : ""}*${title}*\n\n${content}`.trim();
  if (LAYOUTS[style]) return LAYOUTS[style](mark, title, content) + RAILS;
  if (style === "plain")
    return status ? `${icon} ${content}` : `${icon ? icon + " " : ""}*${title}*\n\n${content}`.trim();
  if (style === "modern") return `${mark} *${title}*${content ? "\n\n" + content : ""}`.trim();
  // pong
  // tanpa "© bot" otomatis: watermark cukup dari footer pesan (menghindari tanda ganda)
  return `${mark} ${smallCaps(title)}${content ? "\n\n" + content : ""}`;
}

function frame(text, { style, name, footer, dash } = {}) {
  if (typeof text !== "string" || !text || style === "card" || style === "polos" || text.includes(MARK)) return text;
  const p = parse(text);
  if (!p) return text;
  return compose(style, p, { name, footer, dash }) + MARK;
}

export { MARK, RAILS, FRAMES, smallCaps, plainTitle, parse, compose, frame };
