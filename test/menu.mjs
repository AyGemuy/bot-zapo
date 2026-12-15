// Uji menu: bawaan = gambar header tombol biasa (sendCta + image), a2ui hanya bila dipilih.
import fs from "fs";
import os from "os";
import path from "path";
process.chdir(fs.mkdtempSync(path.join(os.tmpdir(), "zapo-menu-")));
const { app } = await import(new URL("../src/core/state.js", import.meta.url));
const cu = await import(new URL("../src/core/custom.js", import.meta.url));
const menu = (await import(new URL("../src/plugins/general/menu.js", import.meta.url))).default;
app.config = { name: "T", owner: ["6281"], api: { wudysoft: "https://api.example" } };
app.db = { user: {} };
app.runtime.loader = { getCommandsByCategory: () => ({ General: [{}, {}], Owner: [{}] }) };
let pass = 0,
  fail = 0;
const ok = (c, n) => {
  c ? (pass++, console.log("  ✓", n)) : (fail++, console.log("  ✗", n));
};
const run = async () => {
  const out = { cta: null, a2ui: 0 };
  const a2 = {
    raw: () => "id",
    card: () => "c",
    root() {},
    send: async () => {
      out.a2ui++;
    }
  };
  const ctx = {
    id: "1@g.us",
    chat: "1@g.us",
    sender: "6285@s.whatsapp.net",
    pushname: "Budi",
    prefix: ".",
    react: async () => {},
    reply: async () => {},
    a2ui: () => a2,
    sendCta: async (...a) => {
      out.cta = a;
    }
  };
  await menu.execute(
    {
      profilePictureUrl: async () => {
        throw 0;
      }
    },
    ctx,
    { key: { id: "M" } }
  );
  return out;
};
ok(cu.getMenu().bannerStyle === "image", "bawaan bannerStyle = image");
let o = await run();
ok(
  o.a2ui === 0 &&
    o.cta &&
    /^https:\/\/api\.example\//.test(o.cta[3].image) &&
    o.cta[0].length > 5 &&
    o.cta[0] !== "\0",
  "bawaan: sendCta + image header, tanpa a2ui"
);
cu.setMenu({ ...cu.getMenu(), bannerUrl: "https://x/y.png" });
o = await run();
ok(o.cta[3].image === "https://x/y.png", "URL banner kustom dipakai sebagai gambar");
cu.setMenu({ ...cu.getMenu(), showBanner: false });
o = await run();
ok(!o.cta[3].image && o.a2ui === 0, "banner dimatikan → tanpa gambar");
cu.setMenu({ ...cu.getMenu(), showBanner: true, bannerUrl: "", header: "a2ui" });
o = await run();
ok(o.a2ui === 1 && !o.cta, "bannerStyle a2ui → kartu A2UI");
// ── header baru: dokumen / lokasi / offer, tema & font khusus menu ──
const base = { ...cu.getMenu(), showBanner: true, bannerUrl: "", header: "image" };
cu.setMenu({ ...base, header: "document", docName: "Menu.pdf" });
o = await run();
ok(
  o.cta[3].document && o.cta[3].docOpts?.fileName === "Menu.pdf" && !o.cta[3].image,
  "header dokumen: document + docOpts"
);
cu.setMenu({ ...base, header: "location", locName: "Toko" });
o = await run();
ok(o.cta[3].location?.name === "Toko" && o.cta[3].location.thumbnail, "header lokasi");
cu.setMenu({ ...base, header: "offer", offerText: "Diskon", offerCode: "WUDY" });
o = await run();
ok(
  o.cta[3].params.limited_time_offer?.text === "Diskon" &&
    o.cta[3].params.limited_time_offer.copy_code === "WUDY",
  "header offer: limited_time_offer"
);
cu.setMenu({ ...base, header: "none" });
o = await run();
ok(!o.cta[3].image && !o.cta[3].document && !o.cta[3].location, "tanpa header");
cu.setMenu({ ...base, theme: "modern", font: "bold" });
o = await run();
ok(o.cta[0].includes("╭") && /[𝐀-𝐳]/u.test(o.cta[0]), "tema+font khusus menu");
cu.setMenu({ ...base, theme: "nope", font: "xx" });
ok(cu.getMenu().theme === "" && cu.getMenu().font === "", "tema/font invalid → ikut global");
const { previewMenu } = await import(new URL("../src/core/menu.js", import.meta.url));
const pv = previewMenu({ ...base, header: "offer", theme: "royal", mode: "button" });
ok(
  pv.header === "offer" && pv.text.includes("╔") && pv.buttons.length >= 2,
  "previewMenu: header+tema+tombol"
);
const pa = previewMenu({ ...base, listStyle: "compact" }, { kind: "all" });
ok(pa.text.includes(" · ") && pa.kind === "all", "previewMenu allmenu ringkas");
{
  cu.setMenu({ ...base, mode: "poll" });
  const polls = [];
  const ctxP = {
    id: "1@g.us",
    chat: "1@g.us",
    sender: "6285@s.whatsapp.net",
    pushname: "Budi",
    prefix: ".",
    react: async () => {},
    reply: async () => {},
    pollMenu: async (n, o) => {
      polls.push([n, o]);
    }
  };
  await menu.execute(
    {
      profilePictureUrl: async () => {
        throw 0;
      }
    },
    ctxP,
    { key: { id: "M" } }
  );
  ok(
    polls.length === 1 &&
      polls[0][1].some(x => x.endsWith("|.allmenu General")) &&
      polls[0][1].at(-1).includes("All Menu"),
    "mode poll → ctx.pollMenu dengan perintah allmenu per kategori"
  );
  ok(previewMenu({ ...base, mode: "poll" }).buttons.length >= 2, "preview mode poll");
}
console.log(`\nHASIL: ${pass} lulus, ${fail} gagal`);
process.exit(fail ? 1 : 0);
