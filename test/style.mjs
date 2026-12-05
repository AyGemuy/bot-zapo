import assert from "node:assert/strict";
import { styleText, applyFont, FONT_IDS } from "../src/ui/style.js";
import * as c from "../src/core/custom.js";
let pass = 0;
const ok = (v, m) => {
  assert.ok(v, m);
  pass++;
  console.log("  ✓ " + m);
};
ok(
  applyFont("Halo .menu @628123456789 https://x.id", "bold") ===
    "𝐇𝐚𝐥𝐨 .menu @628123456789 https://x.id",
  "font: perintah/mention/URL terlindungi"
);
ok(applyFont("```abc```", "bold") === "```abc```", "font: blok kode utuh");
ok(
  FONT_IDS.every(f => typeof applyFont("Test 12", f) === "string"),
  "semua font berjalan"
);
const classic = "–  *C O O L D O W N*\n┌  ◦  *A* : 1\n│  ◦  *B* : 2\n└  ◦  *C* : 3";
ok(
  styleText(classic, { theme: { id: "classic" }, tidy: false }) === classic,
  "classic = identik (tema tidak mengubah teks)"
);
ok(
  styleText(classic, { theme: { id: "classic" } }) === classic.replace("*\n┌", "*\n\n┌"),
  "classic + penata: hanya menambah satu baris kosong setelah judul"
);
const th = c.listThemes();
ok(
  ["neoxr", "modern", "arrow", "royal", "tech"].every(id => th.some(t => t.id === id)),
  "tema preset baru ada"
);
const modern = styleText(classic, { theme: th.find(t => t.id === "modern") });
ok(
  modern.startsWith("◆  *Cooldown*") &&
    modern.includes("╭  ›  *A*") &&
    modern.includes("╰  ›  *C*"),
  "tema modern: judul, kotak, bullet"
);
const neo = styleText(classic, { theme: th.find(t => t.id === "neoxr") });
ok(neo.startsWith("乂  *C O O L D O W N*"), "tema neoxr: judul spaced");
c.setStyle({ font: "smallcaps", themeOnPlugins: true });
ok(
  c.getStyle().font === "smallcaps" && c.textStyler("halo").includes("ʜ"),
  "setStyle + textStyler"
);
c.setStyle({ font: "xxx" });
ok(c.getStyle().font === "normal", "font invalid → normal");
console.log(`\n  HASIL: ${pass} lulus, 0 gagal`);
