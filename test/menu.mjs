// Uji menu: bawaan = gambar header tombol biasa (sendCta + image), a2ui hanya bila dipilih.
import fs from "fs";
import os from "os";
import path from "path";
process.chdir(fs.mkdtempSync(path.join(os.tmpdir(), "zapo-menu-")));
const { app } = await import(new URL("../src/core/state.js", import.meta.url));
const cu = await import(new URL("../src/core/custom.js", import.meta.url));
const menu = (await import(new URL("../plugins/general/menu.js", import.meta.url))).default;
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
const { previewMenu } = await import(new URL("../src/ui/menu.js", import.meta.url));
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

console.log("== layout lanjutan (preset contoh 1 & 2) ==");
{
  const { MENU_PRESETS, cleanLayout } = await import(
    new URL("../src/ui/menu-layout.js", import.meta.url)
  );
  const { applyButtonsToBuilder } = await import(new URL("../src/client/serialize.js", import.meta.url));
  app.runtime.loader = {
    getCommandsByCategory: () => ({ Ai: [{}, {}, {}], Game: [{}], Tools: [{}, {}] })
  };
  const parse = b =>
    b.map(x => ({ name: x.name, p: x.buttonParamsJson ? JSON.parse(x.buttonParamsJson) : null }));
  cu.setMenu({ ...base, ...MENU_PRESETS.contoh1.menu, bannerUrl: "https://x/banner.png" });
  o = await run();
  const [body1, foot1, btn1, op1] = o.cta;
  ok(body1 === "\0" && foot1.length > 50, "contoh 1: teks menu di footer, body kosong");
  ok(
    op1.video === "https://x/banner.png" && op1.mediaOpts.gifPlayback === true && !op1.image,
    "header video GIF (gifPlayback)"
  );
  const b1 = parse(btn1);
  ok(
    b1[0].name === "" &&
      b1.filter(x => x.name === "single_select").length === 2 &&
      b1.at(-1).name === "cta_url",
    "tombol kosong + 2 daftar terpisah + cta_url"
  );
  const cat = b1[1].p.sections[0];
  ok(
    cat.highlight_label === "MENU CATEGORIES" &&
      cat.rows.length === 3 &&
      cat.rows[0].id === ".allmenu Ai" &&
      /Ai/.test(cat.rows[0].title),
    "daftar kategori: highlight, baris & id perintah"
  );
  ok(b1[2].p.sections[0].rows[0].id === ".menu all", "daftar tambahan: {prefix} terisi");
  ok(op1.rawButtons === true && !op1.params.bottom_sheet, "tombol raw & tanpa bottom_sheet");
  ok(
    op1.params.limited_time_offer?.copy_code === "avosky this bot" &&
      op1.params.limited_time_offer.expiration_time > Date.now() / 1e3,
    "offer + kedaluwarsa"
  );
  ok(
    op1.quoted?.message?.productMessage?.product?.title &&
      op1.quoted.key.remoteJid === "status@broadcast",
    "kutipan produk palsu"
  );
  ok(
    op1.contextInfo.forwardingScore === 99 &&
      op1.contextInfo.isForwarded &&
      op1.contextInfo.expiration === 7776000,
    "forwardingScore / isForwarded / expiration"
  );

  cu.setMenu({ ...base, ...MENU_PRESETS.contoh2.menu, bannerUrl: "https://x/banner.png" });
  o = await run();
  const [body2, , btn2, op2] = o.cta;
  const b2 = parse(btn2);
  ok(
    body2 === "\0" && op2.image && op2.mediaOpts.annotations[0].embeddedContent.embeddedMusic.title,
    "contoh 2: gambar + chip musik (embeddedMusic)"
  );
  ok(
    b2[0].name === "single_select" &&
      b2[0].p.title !== "\0" &&
      b2[0].p.sections[0].rows[0].header === "🤖",
    "daftar: judul tombol, ikon per kategori"
  );
  ok(b2[0].p.sections[0].rows[0].description.includes("3"), "deskripsi baris memuat jumlah fitur");
  ok(
    b2.filter(x => x.name === "cta_url").length === 2 && b2.some(x => x.name === "quick_reply"),
    "tombol URL & balas-cepat"
  );
  ok(
    JSON.stringify(op2.params.bottom_sheet.divider_indices) === "[1,2,3]" &&
      op2.params.tap_target_configuration.buttonIndex === 0,
    "bottom_sheet divider + tap_target"
  );
  ok(
    op2.params.limited_time_offer && !("expiration_time" in op2.params.limited_time_offer),
    "offer tanpa kedaluwarsa (days=0)"
  );

  const added = [];
  const fake = { addButton: (n, p) => added.push([n, p]), addReply() {}, addUrl() {} };
  applyButtonsToBuilder(
    fake,
    [
      { name: "", buttonParamsJson: "{}" },
      { name: "quick_reply", buttonParamsJson: '{"display_text":"a","id":"b"}' }
    ],
    { raw: true }
  );
  ok(
    added[0][0] === "" && added[1][0] === "quick_reply",
    "raw: tombol nama-kosong & urutan dipertahankan"
  );

  const bad = cleanLayout({
    enabled: true,
    selects: Array(9).fill({ rows: Array(99).fill({ title: "x" }) }),
    buttons: [{ type: "evil" }],
    sheet: { dividers: ["a", 2, 3.5] }
  });
  ok(
    bad.selects.length === 4 &&
      bad.selects[0].rows.length === 50 &&
      bad.buttons[0].type === "quick_reply" &&
      bad.sheet.dividers.join() === "2",
    "pembersih layout membatasi jumlah & tipe"
  );
  cu.setMenu({ ...base });
  o = await run();
  ok(
    o.cta[3].params.bottom_sheet && !o.cta[3].rawButtons && o.cta[0].length > 5,
    "tanpa layout: perilaku lama utuh"
  );
  const pv2 = previewMenu({ ...base, ...MENU_PRESETS.contoh1.menu });
  ok(pv2.header === "video" && pv2.headerLabel.includes("Video"), "previewMenu: header video");
}

console.log(`\nHASIL: ${pass} lulus, ${fail} gagal`);
process.exit(fail ? 1 : 0);
