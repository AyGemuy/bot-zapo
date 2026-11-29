// Uji menu: bawaan = gambar header tombol biasa (sendCta + image), a2ui hanya bila dipilih.
import fs from "fs"; import os from "os"; import path from "path";
process.chdir(fs.mkdtempSync(path.join(os.tmpdir(), "zapo-menu-")));
const { app } = await import(new URL("../core/state.js", import.meta.url));
const cu = await import(new URL("../core/custom.js", import.meta.url));
const menu = (await import(new URL("../plugins/general/menu.js", import.meta.url))).default;
app.config = { name: "T", owner: ["6281"], api: { wudysoft: "https://api.example" } }; app.db = { user: {} };
app.runtime.loader = { getCommandsByCategory: () => ({ General: [{}, {}], Owner: [{}] }) };
let pass = 0, fail = 0; const ok = (c, n) => { c ? (pass++, console.log("  ✓", n)) : (fail++, console.log("  ✗", n)); };
const run = async () => {
  const out = { cta: null, a2ui: 0 };
  const a2 = { raw: () => "id", card: () => "c", root() {}, send: async () => { out.a2ui++; } };
  const ctx = { id: "1@g.us", chat: "1@g.us", sender: "6285@s.whatsapp.net", pushname: "Budi", prefix: ".", react: async () => {}, reply: async () => {}, a2ui: () => a2, sendCta: async (...a) => { out.cta = a; } };
  await menu.execute({ profilePictureUrl: async () => { throw 0; } }, ctx, { key: { id: "M" } });
  return out;
};
ok(cu.getMenu().bannerStyle === "image", "bawaan bannerStyle = image");
let o = await run();
ok(o.a2ui === 0 && o.cta && /^https:\/\/api\.example\//.test(o.cta[3].image) && o.cta[0].length > 5 && o.cta[0] !== "\0", "bawaan: sendCta + image header, tanpa a2ui");
cu.setMenu({ ...cu.getMenu(), bannerUrl: "https://x/y.png" }); o = await run();
ok(o.cta[3].image === "https://x/y.png", "URL banner kustom dipakai sebagai gambar");
cu.setMenu({ ...cu.getMenu(), showBanner: false }); o = await run();
ok(!o.cta[3].image && o.a2ui === 0, "banner dimatikan → tanpa gambar");
cu.setMenu({ ...cu.getMenu(), showBanner: true, bannerUrl: "", bannerStyle: "a2ui" }); o = await run();
ok(o.a2ui === 1 && !o.cta, "bannerStyle a2ui → kartu A2UI");
console.log(`\nHASIL: ${pass} lulus, ${fail} gagal`); process.exit(fail ? 1 : 0);
