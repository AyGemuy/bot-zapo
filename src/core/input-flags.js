// Input bergaya --flag untuk plugin yang membaca teks biasa: `.cmd --text halo` sama dengan `.cmd halo`.
// Plugin yang sudah mengurus flag sendiri (file-nya memuat "--xxx" / "flag") dan perintah owner tidak diubah.
import fs from "node:fs";

const INPUT_FLAG = /(^|\s)--(?:text|teks|q|query|url|link|prompt|input)(?:=|\s+|$)/gi;
const cache = new Map();

function ownsFlags(filePath) {
  if (!filePath) return true;
  if (!cache.has(filePath)) {
    let own = true;
    try {
      own = /--[a-z]|flag/i.test(fs.readFileSync(filePath, "utf8"));
    } catch {}
    cache.set(filePath, own);
  }
  return cache.get(filePath);
}

function applyInputFlags(ctx, command) {
  const q = ctx.query;
  if (typeof q !== "string" || !q.includes("--")) return;
  if (command?.owner || command?.rowner || String(command?.category).toLowerCase() === "owner") return;
  INPUT_FLAG.lastIndex = 0;
  if (!INPUT_FLAG.test(q) || ownsFlags(command?.filePath)) return;
  ctx.query = q.replace(INPUT_FLAG, "$1").trim();
  ctx.args = ctx.query.match(/(?:[^\s"']+|"[^"]*"|'[^']*')+/g)?.map(p => p.replaceAll(/^["']|["']$/g, "")) ?? [];
}

export { applyInputFlags };
