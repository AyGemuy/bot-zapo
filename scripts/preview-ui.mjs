// Pratinjau teks UI tanpa koneksi WhatsApp: `node --import ./src/alias.js scripts/preview-ui.mjs [bagian]`
import "@/core/config.js";

const part = process.argv[2] ?? "all";
const show = (label, text) => {
  console.log(`\n──────── ${label} ────────`);
  console.log(text);
};

if (part === "all" || part === "frame") {
  const { frame } = await import("@/ui/frame.js");
  for (const t of ["–  *P I N G*\n\n┌  ◦  *Speed* : 12 ms\n└  ◦  *Uptime* : 2 jam", "❌ Fitur ini khusus owner", "✅ Berhasil disimpan"]) show("frame", frame(t));
}
if (part === "all" || part === "style") {
  const { styleText } = await import("@/ui/style.js");
  const sample = "–  *M E N U*\n\n┌  ◦  *Downloader* : 42 fitur\n│  ◦  *Game* : 31 fitur\n└  ◦  *Tools* : 88 fitur";
  for (const v of ["rapi", "kotak", "pohon", "kapsul", "neon", "nexray"]) {
    try { show(`style:${v}`, styleText(sample, { variant: v })); } catch (e) { show(`style:${v} ERROR`, e.message); }
  }
}
if (part === "all" || part === "menu") {
  const menu = await import("@/ui/menu.js");
  try { show("menu.previewMenu", await menu.previewMenu({ category: "downloader" })); } catch (e) { show("menu ERROR", e.stack.split("\n").slice(0, 4).join("\n")); }
}
