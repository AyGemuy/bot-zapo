// Audit gerbang akses plugin: khusus grup, khusus admin, khusus owner.
// Melaporkan plugin yang memeriksa sendiri (ctx.msg("group"|"admin"|"owner")) tetapi belum
// memasang flag deklaratifnya, lalu (dengan --write) memasangnya supaya pesan penolakan,
// batas limit, dan tombol "Khusus Grup/Owner" seragam dari handler.
//
// Pakai:
//   node --import ./src/alias.js scripts/audit-gate.mjs           # laporan
//   node --import ./src/alias.js scripts/audit-gate.mjs --write   # pasang flag

import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const WRITE = process.argv.includes("--write");

const ADA_FLAG = (src, flag) => new RegExp(`\\b${flag}\\s*:\\s*(true|false)`).test(src);
const CEK_GROUP = /ctx\.msg\(\s*["']group["']\s*\)|ctx\.msg\(\s*['"]group['"]/;
const CEK_ADMIN = /ctx\.msg\(\s*["']admin["']\s*\)/;
const CEK_OWNER = /ctx\.msg\(\s*["']owner["']\s*\)/;
const CEK_BOTADMIN = /ctx\.msg\(\s*["']botAdmin["']\s*\)/;

const ADMIN_NAMA =
  /^(kick|promote|demote|setgroup|groupsetting|gcset|mute|lockdown|slowmode|warn|hidetag|tagall|antilink|protect|rules|setwelcome|setleave|antibot|antitoxic|antitagall|antivirtex|antitagstory|getsider|total-chat|acc-join|groupmanager|group-tools)$/;

// Plugin yang sengaja TIDAK dipasangi flag otomatis: gerbangnya bergantung subperintah
// (mis. `.rules` boleh dilihat semua orang, `.mute` boleh dari chat pribadi oleh owner).
const LEWATI = new Set([
  "getsider",
  "reminder",
  "rules",
  "mute",
  "absensi",
  "banchat",
  "group-tools",
  "groupmanager",
  "setbot",
  "cfc",
  "cmd-stick"
]);

const files = [];
(function walk(dir) {
  for (const it of fs.readdirSync(dir, { withFileTypes: true })) {
    if (it.name.startsWith(".")) continue;
    const full = path.join(dir, it.name);
    if (it.isDirectory()) walk(full);
    else if (it.name.endsWith(".js")) files.push(full);
  }
})(path.join(ROOT, "src", "plugins"));

const perlu = [];
for (const file of files) {
  let src = fs.readFileSync(file, "utf8");
  if (!src.includes("export default")) continue;
  const nama = path.basename(file, ".js");
  const kategori = /category:\s*["']([^"']+)["']/.exec(src)?.[1] ?? "";
  const tambah = [];
  if (CEK_GROUP.test(src) && !ADA_FLAG(src, "group")) tambah.push("group");
  if (CEK_ADMIN.test(src) && !ADA_FLAG(src, "admin")) tambah.push("admin");
  if (CEK_BOTADMIN.test(src) && !ADA_FLAG(src, "botAdmin")) tambah.push("botAdmin");
  if (CEK_OWNER.test(src) && !ADA_FLAG(src, "owner")) tambah.push("owner");
  if (kategori === "Group" && ADMIN_NAMA.test(nama)) {
    if (!ADA_FLAG(src, "group")) tambah.push("group");
    if (!ADA_FLAG(src, "admin")) tambah.push("admin");
  }
  if (LEWATI.has(nama)) continue;
  const unik = [...new Set(tambah)];
  if (!unik.length) continue;
  perlu.push({ file, nama, kategori, flags: unik });
  if (!WRITE) continue;
  // sisipkan flag setelah baris category (atau setelah name bila tidak ada category)
  const anchor =
    /(\n\s*category:\s*["'][^"']+["'],)/.exec(src) || /(\n\s*name:\s*["'][^"']+["'],)/.exec(src);
  if (!anchor) continue;
  const sisip = unik.map(f => `\n  ${f}: true,`).join("");
  src = src.replace(anchor[1], `${anchor[1]}${sisip}`);
  fs.writeFileSync(file, src, "utf8");
}

console.log(`Plugin diperiksa : ${files.length}`);
console.log(`Perlu gerbang     : ${perlu.length}`);
for (const p of perlu)
  console.log(`  + ${p.nama.padEnd(22)} ${p.flags.join(", ").padEnd(22)} (${p.kategori || "-"})`);
if (!WRITE) console.log("\n(dry run — tambahkan --write untuk memasang flag)");
else console.log("\nFlag dipasang. Jalankan: npm run check");
