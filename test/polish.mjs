// Uji perapian terpusat: sintaks WA, tombol, tema (termasuk sinkron konsol), brand/pesan bot, fake dokumen/gambar,
// plus audit statis plugin (id tombol harus menunjuk perintah yang ada; tak ada pesan penolakan hardcode).
import fs from "fs";
import os from "os";
import path from "path";
const work = fs.mkdtempSync(path.join(os.tmpdir(), "zapo-polish-"));
process.chdir(work);
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const I = f => import(`${root}/${f}`);
const { app } = await I("src/core/state.js");
await I("src/core/config.js");
app.db = { custom: {} };
let pass = 0,
  fail = 0;
const ok = (c, n) => (c ? (pass++, console.log("  ✓", n)) : (fail++, console.log("  ✗", n)));

console.log("== tidyWaText ==");
const { tidyWaText: tw } = await I("src/ui/wa-format.js");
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

const box = "┏━━━〔 RANDOM 〕━━━┓\n┃        🎀        ┃\n┗━━━━━━━━━━━━━━━━━━━━━┛";
ok(tw(box) === box, "sisi bawah kotak (┗━━━┛) tidak diperpendek");
ok(
  tw("=".repeat(30)) === "=".repeat(14) &&
    tw("a\n" + "─".repeat(25) + "\nb") === "a\n" + "─".repeat(14) + "\nb",
  "baris pemisah kepanjangan tetap dibatasi"
);
console.log("== tidyButtons ==");
const { tidyButtons: tb } = await I("src/ui/buttons.js");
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
const cu = await I("src/core/custom.js");
const { applyTheme } = await I("src/ui/style.js");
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
const { getConsoleTheme, CONSOLE_THEME_IDS } = await I("src/ui/console-theme.js");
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
const br = await I("src/ui/brand.js");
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
const ft = await I("src/media/fake-thumb.js");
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
const q = await I("src/media/quoted.js");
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

console.log("== reaksi status ==");
const rx = await I("src/ui/reactions.js");
ok(
  rx.mapReaction("⏳") === "⏳" && rx.mapReaction("🔥") === "🔥" && rx.mapReaction("") === "",
  "bawaan: emoji kanonik tetap, emoji lain & '' (hapus) apa adanya"
);
cu.setReactions({ wait: "🕒", success: "☑️", error: "💥", warn: "❗" });
ok(
  rx.mapReaction("⏳") === "🕒" &&
    rx.mapReaction("⌛") === "🕒" &&
    rx.mapReaction("✅") === "☑️" &&
    rx.mapReaction("❌") === "💥" &&
    rx.mapReaction("⚠️") === "❗",
  "emoji kanonik dipetakan ke pilihan owner"
);
ok(
  rx.mapReaction("wait") === "🕒" && rx.mapReaction("error") === "💥",
  "nama status (wait/error) juga diterima"
);
ok(rx.mapReaction("🔥") === "🔥", "emoji lain tidak diubah");
cu.setReactions({ enabled: false });
ok(
  rx.mapReaction("⏳") === null && rx.mapReaction("🔥") === null && rx.mapReaction("") === "",
  'dimatikan: semua reaksi → null (hapus reaksi "" tetap lewat)'
);
cu.setReactions({ enabled: true });
let bad = 0;
for (const v of ["abc", "", "😀😀", "x😀", "<b>"]) {
  try {
    cu.setReactions({ wait: v });
  } catch (e) {
    if (e.status === 400) bad++;
  }
}
ok(bad === 5, "input bukan satu emoji ditolak (400)");
cu.setReactions({ wait: "👨‍👩‍👧", success: "👍🏽" });
ok(
  cu.getReactions().wait === "👨‍👩‍👧" && cu.getReactions().success === "👍🏽",
  "emoji ZWJ & skin-tone diterima"
);
cu.setReactions({ reset: true });
ok(cu.getReactions().wait === "⏳" && cu.getReactions().auto === false, "reset → bawaan");
ok(rx.isEmoji("🎉") && !rx.isEmoji("a") && !rx.isEmoji("🎉🎉"), "isEmoji");

console.log("== merek di pesan ==");
app.config.name = "Zeta";
app.config.footer = "– Zeta • multi-device";
app.config.utils = { ...(app.config.utils || {}), footer: "– Zeta • multi-device" };
ok(
  br.brandSettings().footer === true &&
    br.brandSettings().title === false &&
    br.brandSettings().forwarded === false,
  "bawaan minimal: footer saja"
);
const fwd = {
  isForwarded: true,
  forwardingScore: 999,
  forwardedNewsletterMessageInfo: { newsletterName: "x" },
  mentionedJid: ["a@s.whatsapp.net"]
};
const st = br.stripForwardBranding(fwd);
ok(
  !("isForwarded" in st) &&
    !("forwardingScore" in st) &&
    !("forwardedNewsletterMessageInfo" in st) &&
    st.mentionedJid.length === 1,
  "penanda diteruskan dibuang, mention tetap"
);
ok(fwd.isForwarded === true, "objek asli tidak dimutasi");
ok(
  br.normalizeFooter("Pilih salah satu opsi") === "Pilih salah satu opsi" &&
    br.normalizeFooter("Wudysoft • Armory") === "Zeta • Armory",
  "footer ada → ikut nama bot; footer petunjuk utuh"
);
cu.setBrandOpts({ footer: false });
ok(
  br.normalizeFooter("Wudysoft • Armory") === "" &&
    br.normalizeFooter("– Zeta • multi-device") === "" &&
    br.normalizeFooter("Zeta • Shop") === "",
  "footer bermerek dikosongkan saat dimatikan"
);
ok(
  br.normalizeFooter("Pilih salah satu opsi") === "Pilih salah satu opsi" &&
    br.normalizeFooter("Harga belum termasuk pajak") === "Harga belum termasuk pajak",
  "footer petunjuk tetap ada saat merek dimatikan"
);
cu.setBrandOpts({ forwarded: true });
ok(br.stripForwardBranding(fwd) === fwd, "forwarded diaktifkan → tidak dibuang");
cu.setBrandOpts({ reset: true });
ok(br.brandSettings().footer === true && br.brandSettings().forwarded === false, "reset merek");
cu.setBrandOpts({ title: "ya", nope: true });
ok(
  br.brandSettings().title === false && !("nope" in br.brandSettings()),
  "input bukan boolean / kunci asing diabaikan"
);

console.log("== keterbacaan teks panjang ==");
const prose =
  "Bot ini membantu mengelola grup dengan cepat. Anda dapat menambah anggota, mengeluarkan anggota, dan mengubah pengaturan tanpa membuka aplikasi lain. " +
  "Semua perintah memakai awalan titik sehingga mudah diingat. Untuk melihat daftar lengkap, ketik menu kapan saja. Jika ada kendala, hubungi owner melalui perintah yang tersedia. " +
  "Fitur premium membuka batas harian yang lebih besar serta akses lebih awal ke fitur baru.";
const sp = tw(prose);
const paras = sp.split("\n\n");
ok(
  paras.length >= 2 && paras.every(p => p.length <= 330),
  `paragraf padat (${prose.length} huruf) dipecah jadi ${paras.length} paragraf`
);
ok(sp.replace(/\s+/g, " ") === prose, "isi tidak berubah, hanya jeda paragraf");
ok(
  tw("Kalimat pendek satu. Dua. Tiga.") === "Kalimat pendek satu. Dua. Tiga.",
  "teks pendek tidak dipecah"
);
const listy = "• " + prose;
ok(tw(listy) === listy, "baris berbentuk daftar tidak dipecah");
ok(tw("┌  ◦  *Info* : " + prose) === "┌  ◦  *Info* : " + prose, "baris kotak tema tidak dipecah");
ok(tw("–  *T E S*\nisi") === "–  *T E S*\n\nisi", "judul diikuti baris kosong");
ok(tw("–  *T E S*\n\nisi") === "–  *T E S*\n\nisi", "judul yang sudah berjarak tidak digandakan");
const longMsg = Array.from(
  { length: 10 },
  (_, i) =>
    `*Seksi ${i}*\nbaris isi ${i} yang cukup panjang untuk membuat pesan jadi panjang\nbaris lain ${i}`
).join("\n");
ok(
  tw(longMsg).includes("lain 0\n\n*Seksi 1*") && tw(longMsg).startsWith("*Seksi 0*\nbaris"),
  "pesan panjang: label tebal diberi jarak dari isi di atasnya"
);
const shortMsg = "*Nama*\nBudi\n*Umur*\n20";
ok(tw(shortMsg) === shortMsg, "pesan pendek: tata letak plugin dibiarkan");
ok(
  tw(tw(longMsg)) === tw(longMsg) && tw(tw(prose)) === tw(prose),
  "idempoten (aman ditata dua kali)"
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
const h = fs.readFileSync(`${root}/src/core/handler.js`, "utf8");
const ri = h.indexOf("const replyInApp");
ok(
  !/title:\s*title/.test(h.slice(ri, ri + 400)),
  "penolakan tidak memasang judul dobel (header + badan)"
);
const hsrc = fs.readFileSync(`${root}/src/core/handler.js`, "utf8");
const lv = hsrc.slice(
  hsrc.indexOf("= generateLevelUpCard({"),
  hsrc.indexOf("= generateLevelUpCard({") + 2500
);
ok(
  !/const a2ui = new A2UI|a2ui\.(raw|card|send)\(/.test(hsrc),
  "handler tidak lagi membangun pesan a2ui (levelup & sendInteractiveViewOnce)"
);
ok(/sendInteractiveViewOnce\(/.test(lv), "levelup memakai tombol biasa (sendInteractiveViewOnce)");
ok(
  /opts\.noStyle = true/.test(fs.readFileSync(`${root}/src/ui/menu.js`, "utf8")),
  "menu melewati penata global (sudah menata sendiri)"
);

console.log("== structureWaText (pesan polos → kartu standar) ==");
const { structureWaText: sw } = await I("src/ui/wa-format.js");
ok(
  sw("❌ Reply pesan dulu!") ===
    "–  *E R R O R*\n\n┌ ◦ *Status* : Gagal\n└ ◦ *Info* : Reply pesan dulu!",
  "status ❌ satu kalimat → kartu E R R O R"
);
ok(
  sw("✅ Terkirim").startsWith("–  *B E R H A S I L*") &&
    sw("🚫 Hanya owner").includes("D I T O L A K"),
  "✅ / 🚫 → judul sesuai status"
);
ok(
  sw("Info User\nNama: Budi\nUmur: 20\nLevel: 5") ===
    "–  *I N F O  U S E R*\n\n┌ ◦ *Nama* : Budi\n│ ◦ *Umur* : 20\n└ ◦ *Level* : 5",
  "daftar Label: nilai → kotak + judul"
);
ok(
  sw("❌ *Gagal:*\n```\nboom\n```").endsWith("```\nboom\n```") &&
    !sw("❌ *Gagal:*\n```\nx\n```").includes(":\n\n```"),
  "blok kode dipertahankan di bawah kartu"
);
const keep = [
  "Halo apa kabar? teks biasa.",
  "1. satu\n2. dua",
  "– *T*\n\n┌ ◦ a : b\n└ ◦ c : d",
  "x".repeat(800),
  "Nama: Budi"
];
ok(
  keep.every(t => sw(t) === t),
  "teks biasa / daftar / sudah terstruktur / panjang / 1 baris label → tidak diubah"
);
const once = sw("❌ Salah.\nContoh: .a b");
ok(sw(once) === once, "idempoten");
const cs = await I("src/core/custom.js");
app.config.structureText = undefined;
ok(cs.textStyler("❌ Gagal total").includes("┌"), "textStyler menerapkan struktur");
app.config.structureText = false;
ok(!cs.textStyler("❌ Gagal total").includes("┌"), "config.structureText=false mematikannya");
app.config.structureText = undefined;

console.log("== reaksi: mode & loading (dashboard) ==");
{
  const r0 = cu.setReactions({
    mode: "edit",
    info: "📢",
    loading: { style: "dot", width: 8, text: "Tunggu", finish: "edit" }
  });
  ok(r0.mode === "edit" && r0.enabled && r0.info === "📢", "mode edit + emoji info tersimpan");
  ok(
    r0.loading.style === "dot" &&
      r0.loading.width === 8 &&
      r0.loading.text === "Tunggu" &&
      r0.loading.finish === "edit",
    "gaya bar, panjang, tulisan, finish tersimpan"
  );
  ok(
    Object.keys(app.db.custom.reactions.loading).length <= 4 &&
      app.db.custom.reactions.wait === undefined,
    "hanya selisih terhadap bawaan yang disimpan"
  );
  ok(rx.mapReaction("ℹ️") === "📢", "emoji info dipakai pemetaan");
  let err = null;
  try {
    cu.setReactions({ loading: { style: "nope" } });
  } catch (e) {
    err = e;
  }
  ok(err?.status === 400, "gaya bar tidak dikenal ditolak");
  err = null;
  try {
    cu.setReactions({ mode: "x" });
  } catch (e) {
    err = e;
  }
  ok(err?.status === 400, "mode tidak dikenal ditolak");
  const r1 = cu.setReactions({ loading: { width: 999, interval: 5 } });
  ok(r1.loading.width === 30 && r1.loading.interval === 800, "angka dibatasi rentang aman");
  ok(cu.setReactions({ mode: "off" }).enabled === false, "mode off → enabled false");
  const r2 = cu.setReactions({ reset: true });
  ok(
    r2.mode === "react" && r2.loading.style === "block" && !app.db.custom.reactions,
    "reset → bawaan"
  );
}

console.log("== tema pada pola plugin (judul 1 spasi, rel pohon, kode) ==");
{
  const { applyTheme } = await I("src/ui/style.js");
  const { BUILTIN_THEMES } = await I("src/core/custom.js");
  const sample =
    "– *V O I C E  A I*\n\n┌ ◦ *Model* : v6\n│ ◦ *Durasi* : 3s\n└ ◦ selesai\n\n–  *O P S I*\n├ `--image` (gambar)\n│  └ keterangan\n│\n└ `--video`\n\n```\n├ tetap\n│ ◦ x\n```\n– *Nama* : bukan judul";
  let n2 = 0;
  for (const th of Object.values(BUILTIN_THEMES)) {
    if (th.id === "classic") {
      ok(applyTheme(sample, th) === sample, "classic: teks tidak diubah");
      continue;
    }
    const out = applyTheme(sample, th);
    const outside = out
      .split("```")
      .filter((_, i) => i % 2 === 0)
      .join("");
    const titles = outside.split("\n").filter(l => /V O I C E|Voice Ai|O P S I|Opsi/.test(l));
    const marks = [th.top, th.mid, th.end].filter(Boolean);
    ok(
      titles.length === 2 &&
        (th.dash ? titles.every(l => l.startsWith(th.dash)) : titles.every(l => !/^\s*–/.test(l))),
      `${th.id}: kedua judul (1 & 2 spasi) mengikuti tema`
    );
    ok(
      (th.top === "┌" || !/^[ \t]*┌/m.test(outside)) &&
        (th.mid === "│" || !/^[ \t]*│/m.test(outside)) &&
        (th.end === "└" || !/^[ \t]*└/m.test(outside)),
      `${th.id}: kotak & rel pohon ikut tema`
    );
    ok(out.includes("```\n├ tetap\n│ ◦ x\n```"), `${th.id}: blok kode tidak disentuh`);
    ok(out.includes("– *Nama* : bukan judul"), `${th.id}: daftar bergaris-strip bukan judul`);
    n2++;
  }
  ok(n2 >= 3, `${n2} tema non-klasik diuji`);
  const { tidyWaText } = await I("src/ui/wa-format.js");
  ok(
    tidyWaText("– *J U D U L*\nisi").startsWith("–  *J U D U L*\n\nisi"),
    "tidy: judul 1 spasi dibakukan + diberi jarak"
  );
  ok(
    tidyWaText("– *Nama* : budi") === "– *Nama* : budi",
    "tidy: baris daftar dengan label tidak dijadikan judul"
  );
}

console.log(`\nHASIL: ${pass} lulus, ${fail} gagal`);
process.exit(fail ? 1 : 0);
