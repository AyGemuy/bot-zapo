import assert from "node:assert/strict";
import { judge, wrongFeedback, similarity } from "../src/ui/game-feedback.js";
import { detectCategory, canonical, CATEGORIES } from "../src/core/categories.js";
import { fitHtml } from "../src/render/index.js";
import { card, pill, termWidth, strip } from "../src/ui/cards.js";
import { lazyRequire } from "../src/core/util.js";
import { runWithStyle } from "../src/ui/style.js";
import * as c from "../src/core/custom.js";
let n = 0;
const ok = (v, m) => {
  assert.ok(v, m);
  n++;
  console.log("  ✓ " + m);
};

console.log("== game feedback ==");
ok(judge("kuncing", "kucing").verdict === "close", "typo kecil → dikit lagi");
ok(judge("kuda", "kucing").verdict !== "correct", "beda → bukan benar");
ok(
  judge("98", 100, { kind: "number" }).verdict === "close" &&
    judge("98", 100, { kind: "number" }).direction === "lebih besar",
  "angka dekat → dikit lagi + arah"
);
ok(judge("a", "kucing", { kind: "choice" }).verdict === "wrong", "pilihan ganda → salah");
const f1 = wrongFeedback({ chatId: "x", sender: "u", guess: "kuncing", answer: "kucing" });
ok(/DIKIT LAGI/.test(f1.text) && f1.emoji === "🔥", "teks + reaksi dikit lagi");
let f;
for (let i = 0; i < 3; i++)
  f = wrongFeedback({ chatId: "x", sender: "u2", guess: "zzz", answer: "kucing" });
ok(/Hint: `K/.test(f.text) && /ke-3/.test(f.text), "hint muncul setelah 3 percobaan");
ok(similarity("Kucing!", "kucing") === 1, "normalisasi huruf/simbol");

console.log("== kategori ==");
ok(
  canonical("Fun & RPG") === "Fun" &&
    canonical("Information") === "Info" &&
    canonical("AI & Audio") === "AI",
  "alias → kanonik"
);
ok(
  detectCategory({ declared: "Tools", dir: "owner", owner: true }) === "Owner",
  "owner flag mengalahkan Tools"
);
ok(detectCategory({ declared: "", dir: "downloader" }) === "Downloader", "kosong → folder");
ok(
  detectCategory({ declared: "", dir: "", name: "tiktok", description: "download video" }) ===
    "Downloader",
  "kosong → kata kunci"
);
ok(
  detectCategory({ declared: "Game", dir: "game" }) === "Game" && CATEGORIES.includes("Handler"),
  "deklarasi spesifik dipertahankan"
);

console.log("== render / kartu / lazy ==");
const h = fitHtml("<html><head></head><body><div>x</div></body></html>");
ok(
  h.includes("viewport") && h.includes("data-wd-fit") && h.includes("zoom") && fitHtml(h) === h,
  "fitHtml: viewport + auto-fit, idempoten"
);
ok(fitHtml("<div>x</div>").includes("<script>"), "fitHtml: fragmen tanpa <html>");
process.stdout.columns = 50;
const k = card({
  time: "10:00:00",
  tag: "GROUP",
  rows: ["➔ .menu oleh Budi dengan teks yang sangat panjang sekali sampai harus dipotong rapi"]
});
ok(
  strip(k)
    .split("\n")
    .every(l => [...l].length <= 50),
  "kartu muat lebar 50"
);
process.stdout.columns = 90;
ok(
  strip(card({ time: "10:00:00", tag: "GROUP", rows: ["a"] })).split("\n")[0].length === 90,
  "kartu melebar sesuai terminal"
);
ok(
  strip(pill({ time: "10:00:00", tag: "PLUGIN", text: "x".repeat(300) }))
    .split("\n")
    .every(l => [...l].length <= 90),
  "pill dibungkus (tiap baris ≤ lebar, isi tidak dipotong)"
);
const Z = lazyRequire("jszip");
ok(typeof new Z().file === "function", "lazyRequire: new JSZip()");

console.log("== tema per kategori ==");
c.setStyle({
  font: "normal",
  themeOnPlugins: true,
  categoryThemes: { Game: "modern" },
  categoryFonts: { Game: "bold" }
});
const src = "–  *S K O R*\n┌  ◦  *A* : 1";
ok(c.textStyler(src) === src || !c.textStyler(src).includes("╭"), "tanpa konteks → tema global");
ok(
  runWithStyle({ category: "Game" }, () => {
    const t = c.textStyler(src);
    return t.includes("╭") && /[𝐀-𝐳]/u.test(t);
  }),
  "kategori Game → tema modern + font bold"
);
ok(
  runWithStyle({ category: "Tools" }, () => !c.textStyler(src).includes("╭")),
  "kategori lain tidak terpengaruh"
);
c.setStyle({ font: "normal", themeOnPlugins: true, categoryThemes: {}, categoryFonts: {} });
console.log("== tema konsol ==");
const ct = await import("../src/ui/console-theme.js");
ok(
  ["trending", "modern", "neon", "classic", "mono"].every(i => ct.CONSOLE_THEME_IDS.includes(i)),
  "5 tema konsol"
);
c.setStyle({ consoleTheme: "neon" });
ok(
  c.getStyle().consoleTheme === "neon" && ct.getConsoleTheme().id === "neon",
  "setStyle mengganti tema konsol"
);
c.setStyle({ consoleTheme: "nope" });
ok(c.getStyle().consoleTheme === "neon", "tema konsol invalid diabaikan");
c.setStyle({ consoleTheme: "trending" });
const { ui } = await import("../src/ui/ui.js");
const b = strip(ui.banner("x"));
ok(b.includes("WUDYSOFT") || b.includes("█"), "banner sambutan");
ok(
  strip(ui.format("warn", "[ CONNECTION ] putus")).includes("WARN") &&
    strip(ui.format("info", "polos")).includes("LOG"),
  "format: chip level & tag"
);
console.log(`\n  HASIL: ${n} lulus, 0 gagal`);
