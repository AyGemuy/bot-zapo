// Mode "AIRich penuh" (.tema rich on): balasan teks biasa dikirim sebagai pesan AIRich —
// judul, tabel untuk baris "Label : nilai", blok kode, dan teks. Gagal → pemanggil mengirim teks biasa.
import * as custom from "@/core/custom.js";
import { app } from "@/core/state.js";
import { parse, plainTitle } from "@/ui/frame.js";

const KV = /^\s*(?:[┌│└├╭╰]┈?\s*(?:[◦›•]\s*)?|[•◦]\s+)?\*?([^:*\n]{1,28}?)\*?\s*:\s+(\S.*)$/;

const isRich = () => custom.store().rich === true;
function setRich(on) {
  custom.store().rich = Boolean(on);
  custom.save();
}

/** teks plugin → data untuk sendRichFromObject */
function toRich(text) {
  const p = parse(text);
  const title = p ? `${p.icon ? p.icon + " " : ""}${plainTitle(p.title)}` : app.config?.name || "Bot";
  const parts = [];
  let buf = [], table = [];
  const flushText = () => {
    const t = buf.join("\n").trim();
    if (t) parts.push({ type: "text", text: t });
    buf = [];
  };
  const flushTable = () => {
    if (table.length > 1) parts.push({ type: "table", table: [["Keterangan", "Isi"], ...table] });
    else if (table.length) buf.push(`*${table[0][0]}* : ${table[0][1]}`);
    table = [];
  };
  String(p ? p.body : text)
    .split(/(```[\s\S]*?```)/g)
    .forEach((seg, i) => {
      if (i % 2) {
        flushTable();
        flushText();
        const m = seg.match(/^```(\w*)\n?([\s\S]*?)```$/);
        parts.push({ type: "code", language: m?.[1] || "text", code: (m?.[2] ?? seg).trimEnd() });
        return;
      }
      for (const line of seg.split("\n")) {
        const kv = line.match(KV);
        if (kv && !/^\s*https?$/i.test(kv[1])) {
          flushText();
          table.push([kv[1].trim(), kv[2].replace(/\*/g, "").trim()]);
        } else {
          flushTable();
          buf.push(line);
        }
      }
    });
  flushTable();
  flushText();
  parts.push({ type: "tip", text: `© ${app.config?.name || "Bot"}` });
  return { title, parts };
}

const EXTRA = ["footer", "buttons", "interactiveButtons", "mentions", "mentionedJid", "contextInfo", "noStyle", "image", "video", "document", "edit"];

/** true bila balasan ini layak dikirim sebagai AIRich (teks murni, tanpa mention/tombol/media) */
function canRich(text, options = {}, mentions = []) {
  if (!isRich() || mentions.length || typeof text !== "string") return false;
  if (!text.trim() || text.length > 4000) return false;
  return !EXTRA.some(k => (Array.isArray(options[k]) ? options[k].length : options[k]));
}

export { isRich, setRich, toRich, canRich };
