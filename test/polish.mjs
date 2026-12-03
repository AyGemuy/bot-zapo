// Uji perapian terpusat: sintaks WA, tombol, tema (termasuk sinkron konsol), brand/pesan bot, fake dokumen/gambar,
// plus audit statis plugin (id tombol harus menunjuk perintah yang ada; tak ada pesan penolakan hardcode).
import fs from "fs";
import os from "os";
import path from "path";
const work = fs.mkdtempSync(path.join(os.tmpdir(), "zapo-polish-"));
process.chdir(work);
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const I = f => import(`${root}/${f}`);
const { app } = await I("core/state.js");
await I("core/config.js");
app.db = { custom: {} };
let pass = 0,
  fail = 0;
const ok = (c, n) => (c ? (pass++, console.log("  ✓", n)) : (fail++, console.log("  ✗", n)));

console.log("== tidyWaText ==");
const { tidyWaText: tw } = await I("core/wa-format.js");
ok(tw("**a** __b__ ~~c~~") === "*a* _b_ ~c~", "markdown → sintaks WA");
ok(tw("# Judul\nisi") === "*Judul*\nisi", "# heading → *tebal*");
ok(tw("[situs](https://x.id/a_b__c__)") === "situs: https://x.id/a_b__c__", "tautan markdown");
ok(
  tw("🔥 *SELAMAT DATANG DI TOKO* 🔥") === "🔥 *Selamat Datang di Toko*",
  "judul KAPITAL → Title Case, emoji dobel dibuang"
);
ok(tw("*AI NSFW GENERATOR*") === "*AI NSFW Generator*", "singkatan tidak dirusak");
ok(tw("a\n\n\n\nb   \n") === "a\n\nb", "baris kosong & spasi akhir");
ok(tw("wah!!!! serius???") === "wah! serius?", "tanda baca berlebih");
ok(
  tw("⬜⬜⬜\n🟥🟥🟥\nHP ❤️❤️❤️❤️") === "⬜⬜⬜\n🟥🟥🟥\nHP ❤️❤️❤️❤️",
  "papan game & hitungan emoji utuh"
);
const code = "```\n**x**   \n\n\n\ny\n```\n`**z**` https://a.b/**c**";
ok(tw(code) === code, "blok kode, `kode`, URL tidak disentuh");
ok(tw("*J U D U L  B E S A R*") === "*Judul Besar*", "judul berspasi dirapikan");

console.log("== tidyButtons ==");
const { tidyButtons: tb } = await I("core/buttons.js");
const L = r => r.map(b => JSON.parse(b.buttonParamsJson));
ok(tb(["A|.a", "B|.b", "C|.c"]).length === 3, "3 tombol dibiarkan");
let r = tb(["A|.a", "B|.b", "C|.c", "D|.d", "E|.e"]);
ok(
  r.length === 3 && r[2].name === "single_select" && L(r)[2].sections[0].rows.length === 3,
  "5 tombol → 2 inline + daftar 'Pilihan Lain' (3 baris)"
);
ok(tb(["A|.a", "A|.a", "B|.b"]).length === 2, "duplikat dibuang");
ok(
  [...L(tb(["Ini label yang panjang sekali sekali|.a"]))[0].display_text].length <= 24,
  "label ≤ 24 karakter"
);
r = tb(["url:Web|https://x.id", "copy:Salin|K", "A|.a", "B|.b"]);
ok(
  r.map(x => x.name).join() === "cta_url,cta_copy,single_select",
  "CTA tidak dilipat; quick masuk daftar"
);
r = tb(["list:L|S>" + Array.from({ length: 14 }, (_, i) => `r${i}=.r${i}`).join(",")]);
ok(L(r)[0].sections.flatMap(s => s.rows).length === 10, "daftar maks 10 baris");
r = tb(["A|.a", "B|.b", "C|.c", "D|.d", "E|.e"], { fold: false });
ok(
  r.length === 5 && r.every(x => x.name === "quick_reply"),
  "fold:false (bottom_sheet) → tidak dilipat"
);
let threw = false;
try {
  tb(["url:Web|bukan-url"]);
} catch {
  threw = true;
}
ok(threw, "format salah tetap dilaporkan");

console.log("== tema ==");
const cu = await I("core/custom.js");
const { applyTheme } = await I("core/style.js");
const T = Object.fromEntries(cu.listThemes().map(t => [t.id, t]));
const src =
  "–  *M I N I N G*\n┌  ◦  *A* : 1\n├ ◦ *B* : 2\n└  ◦  *C* : 3\n• item\n───  *J U D U L*  ───";
const out = applyTheme(src, T.modern);
ok(
  out.includes("◆  *Mining*") &&
    out.includes("╭  ›  *A*") &&
    out.includes("├  ›  *B*") &&
    out.includes("╰  ›  *C*"),
  "tema modern: judul, kotak, cabut ├ (spasi tunggal ikut)"
);
ok(
  out.includes("›  item") && out.includes("◆  *Judul*") && !out.includes("───"),
  "bullet • & judul berhias ikut tema"
);
ok(applyTheme(src, T.classic) === src, "klasik tidak mengubah");
const tx = cu.textStyler("**tebal**\n\n\n\n–  *T E S*");
ok(tx.startsWith("*tebal*\n\n"), "textStyler memakai tidy");
cu.setStyle({ tidyText: false });
ok(cu.textStyler("**tebal**").includes("**tebal**"), "tidy bisa dimatikan");
cu.setStyle({ tidyText: true });

console.log("== sinkron tema konsol ==");
const { getConsoleTheme, CONSOLE_THEME_IDS } = await I("core/console-theme.js");
ok(
  Object.keys(T)
    .filter(id => id !== "minimal")
    .every(id => CONSOLE_THEME_IDS.includes(id)),
  "tiap tema bot punya tema konsol pasangan"
);
cu.setActiveTheme("neon");
ok(
  getConsoleTheme().id === "neon" && cu.getStyle().consoleTheme === "neon",
  "aktifkan tema neon → konsol neon"
);
cu.setActiveTheme("minimal");
ok(getConsoleTheme().id === "mono", "minimal → konsol monokrom");
cu.setActiveTheme("cyber");
ok(getConsoleTheme().id === "cyber", "cyber → konsol cyber");
cu.setStyle({ consoleTheme: "classic" });
ok(
  cu.getStyle().syncConsole === false && getConsoleTheme().id === "classic",
  "pilih konsol manual melepas sinkron"
);
cu.setActiveTheme("royal");
ok(getConsoleTheme().id === "classic", "sinkron mati → ganti tema bot tidak mengubah konsol");
cu.setStyle({ syncConsole: true });
ok(getConsoleTheme().id === "royal", "sinkron dinyalakan lagi → konsol mengikuti");
cu.setActiveTheme("classic");

console.log("== brand & pesan bot ==");
const br = await I("core/brand.js");
app.config.name = "Zeta";
ok(
  br.normalizeFooter("Wudysoft • Armory") === "Zeta • Armory",
  "footer plugin lama mengikuti nama bot"
);
ok(br.normalizeFooter("– wudysoft • multi-device") === "– Zeta • multi-device", "footer berdash");
ok(
  br.normalizeFooter("api-wudysoft.netlify.app") === "api-wudysoft.netlify.app",
  "URL/teks lain tidak disentuh"
);
cu.setProfileCfg({ name: "Nova", footer: "Nova • Siap bantu" });
ok(
  app.config.watermark === "© Nova" &&
    app.config.utils.title === "– Nova • assistant" &&
    app.config.sticker.packname === "Nova" &&
    app.config.utils.footer === "Nova • Siap bantu",
  "profil dashboard menurunkan watermark/judul/packname/footer"
);
ok(br.brandFooter("Shop") === "Nova • Shop", "brandFooter(sub)");
ok(
  /\{prefix\}/.test(br.MSG_DEFAULTS.unreg) &&
    br.botMsg("unreg", { prefix: "!" }).includes("```!register <nama>```"),
  "pesan unreg: placeholder + monospace"
);
ok(
  br.botMsg("banned", { reason: "spam" }).includes("*Alasan* : spam"),
  "pesan banned memuat alasan"
);
app.config.msg.admin = "–  *X*\n\nKhusus admin ya";
ok(br.botMsg("admin") === "–  *X*\n\nKhusus admin ya", "config.msg menimpa bawaan");
delete app.config.msg.admin;
ok(br.botMsg("admin") === br.MSG_DEFAULTS.admin, "kunci kosong → bawaan");
app.config.msg.admin = br.MSG_DEFAULTS.admin;
ok(
  [
    "owner",
    "premium",
    "group",
    "private",
    "admin",
    "botAdmin",
    "unreg",
    "limit",
    "nsfw",
    "banned",
    "maintenance",
    "error",
    "invalid",
    "wait",
    "success"
  ].every(k => app.config.msg[k] && br.MSG_DEFAULTS[k]),
  "config.msg lengkap"
);

console.log("== fake dokumen / gambar ==");
const ft = await I("lib/fake-thumb.js");
await ft.warmThumbs();
ok(ft.isReady(), "thumbnail bawaan semua ekstensi siap");
const isJpg = b => Buffer.isBuffer(b) && b[0] === 0xff && b[1] === 0xd8;
ok(
  ft.EXTS.every(e => isJpg(ft.thumbFor(e))),
  "thumbnail JPEG valid per ekstensi"
);
ok(
  ft.mimeForExt("docx").includes("wordprocessingml") &&
    ft.mimeForExt("xlsx").includes("spreadsheetml") &&
    ft.mimeForExt("zip") === "application/zip",
  "mimetype per ekstensi"
);
const q = await I("lib/quoted.js");
const kinds = new Set();
const exts = new Set();
for (let i = 0; i < 400; i++) {
  const m = q.simpleQuoted({ pushname: "Eko" }).message;
  kinds.add(Object.keys(m)[0]);
  if (m.documentMessage) exts.add(m.documentMessage.fileName.split(".").pop());
}
ok(
  kinds.has("imageMessage") && kinds.has("documentMessage"),
  "simpleQuoted: ada fake gambar & dokumen"
);
ok(
  exts.size >= 4 && [...exts].every(e => ft.EXTS.includes(e)),
  `dokumen tidak hanya pdf (${[...exts].join(",")})`
);
const di = q.documentImageQuoted({ pushname: "Eko" }).message.documentMessage;
ok(
  isJpg(di.jpegThumbnail) && /\.(pdf|docx|pptx)$/.test(di.fileName) && di.caption.includes("Eko"),
  "dokumen berpreview gambar"
);
const iq = q.imageQuoted({}).message.imageMessage;
ok(
  isJpg(iq.jpegThumbnail) && iq.mimetype === "image/jpeg" && iq.caption,
  "fake gambar berpreview + caption"
);
cu.setQuote({
  mode: "fake",
  fakes: [
    {
      id: "d",
      name: "{bot} Laporan",
      kind: "document",
      ext: "XLSX",
      thumb: "javascript:alert(1)",
      text: "cap",
      enabled: true
    },
    { id: "i", name: "Foto", kind: "image", thumb: "ftp://x", text: "{name}", enabled: true },
    { id: "z", name: "Z", kind: "document", ext: "exe", enabled: true }
  ]
});
const gq = cu.getQuote();
ok(
  gq.fakes[0].ext === "xlsx" && gq.fakes[0].thumb === "" && gq.fakes[2].ext === "pdf",
  "sanitasi ext/thumb (ext tak dikenal → pdf, thumb non-http dibuang)"
);
const orig = {
  key: { remoteJid: "1@g.us", fromMe: false, participant: "6281@s.whatsapp.net" },
  pushName: "Eko",
  message: { conversation: ".menu" }
};
const dq = cu.buildFakeQuote(gq.fakes[0], orig, "1@g.us").message.documentMessage;
ok(
  dq.fileName === "Nova Laporan.xlsx" &&
    dq.mimetype.includes("spreadsheetml") &&
    isJpg(dq.jpegThumbnail) &&
    dq.caption === "cap",
  "preset dokumen → documentMessage lengkap"
);
const iqq = cu.buildFakeQuote(gq.fakes[1], orig, "1@g.us").message.imageMessage;
ok(iqq.caption === "Eko" && isJpg(iqq.jpegThumbnail), "preset gambar → imageMessage berpreview");
cu.setQuote({ mode: "normal" });
ok(
  cu.getQuote().kinds.document && cu.getQuote().kinds.image && cu.getQuote().exts.includes("docx"),
  "kinds & exts tersedia untuk dashboard"
);

console.log("== audit statis plugin ==");
const files = [];
(function walk(d) {
  for (const f of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, f.name);
    f.isDirectory() ? walk(p) : p.endsWith(".js") && files.push(p);
  }
})(`${root}/plugins`);
const cmds = new Set();
const srcs = files.map(f => [f, fs.readFileSync(f, "utf8")]);
for (const [, s] of srcs) {
  const i = s.indexOf("export default"),
    blk = i >= 0 ? s.slice(i, i + 3000) : s;
  const n = blk.match(/\bname:\s*["'`]([^"'`]+)["'`]/);
  if (n) cmds.add(n[1].toLowerCase());
  const a = blk.match(/aliases:\s*\[([^\]]*)\]/s);
  if (a) for (const m of a[1].matchAll(/["'`]([^"'`]+)["'`]/g)) cmds.add(m[1].toLowerCase());
}
const dead = [];
for (const [f, s] of srcs)
  for (const m of s.matchAll(
    /(?:id|command):\s*[`"']\$\{(?:prefix|p|P|ctx\.prefix(?:\s*\|\|\s*"\.")?)\}([a-zA-Z0-9_-]+)/g
  ))
    if (!cmds.has(m[1].toLowerCase())) dead.push(`${path.relative(root, f)} → ${m[1]}`);
ok(
  dead.length === 0,
  "semua id tombol plugin menunjuk perintah yang ada" + (dead.length ? ": " + dead.join("; ") : "")
);
const hard = [];
for (const [f, s] of srcs)
  if (/ctx\.reply\(\s*"❌[^"]*(hanya|khusus)[^"]*(Owner Bot|Admin Grup|di dalam [Gg]rup)/.test(s))
    hard.push(path.relative(root, f));
ok(
  hard.length === 0,
  "tak ada pesan owner/admin/grup-only hardcode (pakai ctx.msg)" +
    (hard.length ? ": " + hard.join(", ") : "")
);
const h = fs.readFileSync(`${root}/core/handler.js`, "utf8");
const ri = h.indexOf("const replyInApp");
ok(
  !/title:\s*title/.test(h.slice(ri, ri + 400)),
  "penolakan tidak memasang judul dobel (header + badan)"
);
console.log(`\nHASIL: ${pass} lulus, ${fail} gagal`);
process.exit(fail ? 1 : 0);
