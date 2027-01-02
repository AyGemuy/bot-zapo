// Kombinasi unicode: bingkai × butir × judul. Dipakai gaya pesan & menu "unicode".
// Pilih: .gaya uni <bingkai> <butir> <judul>  ·  .gaya uni acak
import { app } from "@/core/state.js";
import { pretty } from "@/ui/pro.js";

// [sudut atas, sisi, sudut bawah, penutup judul (opsional)]
export const BORDERS = {
  kartu: ["╭──༄", "│", "╰──────────༄"], sayap: ["╭─᚛", "│", "╰─━━━━━━᚜", "᚜─╮"], bersih: ["╭───", "│", "╰───────────"],
  bulat: ["╭─", "│", "╰────"], siku: ["┌─", "│", "└────"], tebal: ["┏━", "┃", "┗━━━━"], ganda: ["╔═", "║", "╚════"],
  putus: ["╭┄", "┊", "╰┄┄┄┄"], titik: ["┌┈", "┆", "└┈┈┈┈"], daun: ["╭──❀", "│", "╰──❀"], kotak: ["┌──۞", "│", "└──۞"],
  bintang: ["╭──✦", "│", "╰──✦"], permata: ["╭─࿎", "│", "╰─࿎"], ombak: ["╭﹏", "┊", "╰﹏﹏"], panah: ["┌─᚛", "│", "└─᚜"]
};
export const BULLETS = {
  ukir: "࿎", bulat: "◦", titik: "•", segitiga: "▸", anak: "↳", bintang: "ᛝ", wajik: "ᚔ", permata: "༴",
  bunga: "❀", bintang5: "★", berlian: "◆", kembang: "❖", petir: "⌁", tombak: "➠", bintang4: "✦", x: "乂", mata: "۞", silang: "༒", kosong: "ˣ", heksa: "᜶", runcing: "›", cabang: "├", panah: "᚜", kotak: "႟"
};
export const TITLES = {
  kartu: t => `༼ *${smallCaps(t)}* ༽`, sudut: t => `[ *${smallCaps(t)}* ]`,
  siku: t => `「 *${t}* 」`, ganda: t => `『 *${t}* 』`, tempurung: t => `〔 *${t}* 〕`, lensa: t => `【 *${t}* 】`,
  kotak: t => `۞ *${t}*`, berlian: t => `༒ *${t}* ༒`, silang: t => `乂 *${t}*`, panah: t => `᚛ *${t}* ᚜`,
  kapsul: t => `༼ *${t}* ༽`, bintang: t => `★ *${t}* ★`, kurung: t => `《 *${t}* 》`, kecil: t => `❖ *${smallCaps(t)}*`,
  tegas: t => bold(t), polos: t => `*${t}*`
};

const SC = "ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ";
/** ".ᴛᴏᴋᴇɴ" → ".token" (nama perintah yang disalin dari menu) */
export const plainCaps = s => Array.from(String(s ?? ""), c => {
  const i = SC.indexOf(c);
  return i < 0 ? c : String.fromCharCode(97 + i);
}).join("");
export const smallCaps = s => String(s).replace(/[a-z]/gi, c => SC[c.toLowerCase().charCodeAt(0) - 97]);
/** huruf tebal sans (𝗔𝗕𝗖) */
const bold = s => Array.from(String(s), c => {
  const n = c.charCodeAt(0);
  const base = /[A-Z]/.test(c) ? 0x1d5d4 - 65 : /[a-z]/.test(c) ? 0x1d5ee - 97 : /\d/.test(c) ? 0x1d7ec - 48 : 0;
  return base ? String.fromCodePoint(base + n) : c;
}).join("");

const DEFAULT = { border: "kartu", bullet: "ukir", title: "kartu" };
const valid = c => ({
  border: c?.border in BORDERS ? c.border : DEFAULT.border,
  bullet: c?.bullet in BULLETS ? c.bullet : DEFAULT.bullet,
  title: c?.title in TITLES ? c.title : DEFAULT.title
});
export const getUnicode = () => valid(app.db?.custom?.unicode);

const pickOne = o => Object.keys(o)[Math.floor(Math.random() * Object.keys(o).length)];
/** kata bebas ("tebal bintang ganda" / "acak") → kombinasi; null bila ada kata tak dikenal */
export function parseUnicode(words, current = getUnicode()) {
  if (words[0] === "acak") return { border: pickOne(BORDERS), bullet: pickOne(BULLETS), title: pickOne(TITLES) };
  const out = { ...current };
  const order = [["border", BORDERS], ["bullet", BULLETS], ["title", TITLES]];
  for (const [i, raw] of words.entries()) {
    // bentuk "butir=bintang" atau urutan: bingkai butir judul
    const [key, value] = raw.includes("=") ? raw.split("=") : [null, raw];
    const slot = key ? { bingkai: order[0], butir: order[1], judul: order[2] }[key] : order[i];
    if (!slot || !Object.hasOwn(slot[1], value)) return null;
    out[slot[0]] = value;
  }
  return out;
}

const side = (s, text = "") => `${s}${s && text ? " " : ""}${text}`;

/** baris kepala kartu */
const head = (title, combo, icon = "") => {
  const [top, , , cap] = BORDERS[combo.border];
  return title ? `${top} ${icon}${TITLES[combo.title](title)}${cap ? ` ${cap}` : ""}` : `${top}───`;
};

/** satu blok menu/pesan berbingkai */
export function box(title, rows, combo = getUnicode()) {
  const [, s, end] = BORDERS[combo.border];
  return [head(title, combo), ...rows.map(r => side(s, r)), end].join("\n");
}
export const footerOf = (name, combo = getUnicode()) => `${BORDERS[combo.border][2].slice(0, 2)}༄ ${name}`;

// simbol lawas di teks plugin diganti saat dikirim
const OLD = { "⫷": "᚛", "⫸": "᚜", "ϟ": "ᛝ", "◖": "༼", "◗": "༽", "⟡": "༒", "✧": "ᛝ", "❏": "۞" };
export const modernize = text => (typeof text === "string" ? text.replace(/[⫷⫸ϟ◖◗⟡✧❏]/g, c => OLD[c]) : text);

/** bingkai balasan plugin: rapikan dulu (gaya pro), lalu bungkus tiap bagian */
export function frameUnicode(text, { category } = {}, combo = getUnicode()) {
  const [top, s, end] = BORDERS[combo.border];
  if (typeof text !== "string" || text.startsWith(top)) return text; // sudah berbingkai
  const clean = pretty(text, { category });
  if (!clean.includes("\n")) return clean; // pesan satu baris tidak dibingkai
  if (/[⬛⬜🟥🟦🟩🟨]{3,}|[┬┼┴]/u.test(clean)) return clean; // papan permainan
  const out = [];
  let title = "", icon = "", rows = [], code = null;
  const flush = () => {
    while (rows.length && !rows[0]) rows.shift();
    while (rows.length && !rows.at(-1)) rows.pop();
    if (rows.length) out.push([head(title, combo, icon), ...rows.map(r => side(s, r)), end].join("\n"));
    else if (title) out.push(`${icon}${TITLES[combo.title](title)}`);
    title = icon = "";
    rows = [];
  };
  for (const line of clean.split("\n")) {
    // blok ```kode``` dikumpulkan jadi satu potongan utuh di luar bingkai
    if (code !== null || line.includes("```")) {
      if (code === null) { flush(); code = []; }
      code.push(line);
      if ((code.join("\n").split("```").length - 1) % 2 === 0) { out.push(code.join("\n")); code = null; }
      continue;
    }
    const head = line.match(/^((?:\p{Extended_Pictographic}️? )?)\*([^*\n:]{2,60})\*$/u);
    if (head) { flush(); [, icon, title] = head; continue; }
    if (line.startsWith("💡 ")) { flush(); out.push(line); continue; }
    rows.push(line.replace(/^ {2}[▸◦] /, `${BULLETS[combo.bullet]} `).trim());
  }
  flush();
  if (code) out.push(code.join("\n"));
  return out.join("\n\n");
}
