// Ambil tautan dari kalimat: "tolong dong https://vt.tiktok.com/xx/ makasih" → plugin menerima tautannya saja.
// Berlaku untuk plugin yang masukannya tautan (downloader, `primary: url`, contoh memakai <url>/<link>).
// Banyak tautan: diambil yang domainnya cocok dengan nama perintah, selain itu yang pertama.
import fs from "node:fs";

const LINK = /(?:https?:\/\/|www\.|(?<![\w@.\/-])(?:vt\.tiktok\.com|vm\.tiktok\.com|tiktok\.com|youtu\.be|youtube\.com|instagram\.com|pin\.it|fb\.watch)\/)[^\s<>"'`|]+/gi;
const PARAM = /^(\d{2,4}p?|\d{2,3}k|mp3|mp4|audio|video|hd|sd)$/i;
const BOOL_FLAGS = new Set(["raw", "post", "list", "hd", "sd", "audio", "video", "nowm", "mp3", "mp4", "doc"]);

/** Semua tautan pada teks, tanpa tanda baca / tanda format WhatsApp di ujungnya. */
function extractLinks(text) {
  const out = [];
  for (let [u] of String(text ?? "").matchAll(LINK)) {
    u = u.replace(/[.,;:!?*_~…]+$/g, "");
    // ")" / "]" penutup kalimat dibuang, yang memang bagian dari tautan dipertahankan
    while (/[)\]}]$/.test(u) && u.split(/[([{]/).length < u.split(/[)\]}]/).length) u = u.slice(0, -1).replace(/[.,;:!?]+$/, "");
    if (!/^https?:\/\//i.test(u)) u = `https://${u}`;
    if (!out.includes(u)) out.push(u);
  }
  return out;
}

const cache = new Map();
function source(command) {
  const file = command?.filePath;
  if (!file) return "";
  if (!cache.has(file)) {
    let text = "";
    try {
      text = fs.readFileSync(file, "utf8");
    } catch {}
    cache.set(file, text);
  }
  return cache.get(file);
}

function wantsLink(command) {
  if (!command || command.owner || command.rowner) return false;
  if (command.urlInput != null) return command.urlInput === true;
  if (String(command.category).toLowerCase() === "downloader") return true;
  // contoh berbentuk "<nama> <url>" saja; plugin yang juga menerima teks bebas (prompt, judul, dsb.) dibiarkan utuh
  if (/^\.?[\w-]+ <(url|link|tautan)[^>]*>(\s+--?\w+(\s+[\w<>]+)?)*$/i.test(String(command.example ?? "").trim())) return true;
  return /"primary":"(url|link)"/.test(source(command));
}

function pickLink(links, name) {
  const stem = String(name ?? "").toLowerCase().replace(/(dl|down|downloader|download)$/g, "").replace(/[^a-z]/g, "");
  return (stem.length > 2 && links.find(u => u.toLowerCase().split("/")[2]?.replaceAll(/[^a-z]/g, "").includes(stem))) || links[0];
}

function applyLinkInput(ctx, command) {
  if (!wantsLink(command)) return;
  const raw = String(ctx.query ?? "").trim();
  const words = raw ? raw.split(/\s+/) : [];
  // "-u <tautan>" / "--url <tautan>" sudah jelas: jangan diubah
  if (words.some((w, i) => /^(-u|-d|--url|--link)$/i.test(w) && extractLinks(words[i + 1]).length)) return;
  const flags = [];
  const rest = [];
  for (let i = 0; i < words.length; i++) {
    if (!/^--?[a-z]/i.test(words[i])) {
      rest.push(words[i]);
      continue;
    }
    const key = words[i].replace(/^--?/, "").split("=")[0].toLowerCase();
    flags.push(words[i]);
    const next = words[i + 1];
    if (!words[i].includes("=") && !BOOL_FLAGS.has(key) && next && !next.startsWith("-") && !extractLinks(next).length) flags.push(words[++i]);
  }
  let links = extractLinks(rest.length ? raw : "");
  if (!links.length && !rest.length) links = extractLinks(ctx.quoted?.text);
  if (!links.length) return;
  const link = pickLink(links, command.name);
  // sub-perintah ("mp3 <tautan>") dan pilihan pendek ("720p") tetap dibawa
  const src = source(command);
  const first = rest[0]?.toLowerCase();
  const sub = first && /^[a-z]{2,12}$/.test(first) && (src.includes(`"${first}"`) || src.includes(`'${first}'`)) ? [rest[0]] : [];
  const params = rest.filter(w => PARAM.test(w) && w !== sub[0]);
  ctx.args = [...sub, link, ...params, ...flags];
  ctx.query = ctx.args.join(" ");
}

export { extractLinks, wantsLink, applyLinkInput };
