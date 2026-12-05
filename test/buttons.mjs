// Uji pembuat tombol ringkas (core/buttons.js) dan plugin .button
import { parseButton, parseButtonSpec, parseSections, normalizeButtons } from "../src/ui/buttons.js";
const plug = (await import("../plugins/tools/button.js")).default;
let pass = 0,
  fail = 0;
const ok = (c, n) => {
  c ? (pass++, console.log("  ✓", n)) : (fail++, console.log("  ✗", n));
};
const P = x => JSON.parse(parseButton(x).buttonParamsJson),
  throws = f => {
    try {
      f();
      return false;
    } catch {
      return true;
    }
  };
ok(
  P("Ya|.ya").id === ".ya" && P("Ya").id === "Ya" && parseButton("Ya").name === "quick_reply",
  "reply: dengan & tanpa id"
);
ok(
  parseButton("url:Web|https://a.b").name === "cta_url" &&
    P("url:Web|https://a.b").url === "https://a.b",
  "url"
);
ok(
  throws(() => parseButton("url:Web|a.b")) &&
    throws(() => parseButton("copy:X")) &&
    throws(() => parseButton("call:X|12")) &&
    throws(() => parseButton("")),
  "validasi: url/copy/call/kosong"
);
ok(
  P("copy:Salin|K1").copy_code === "K1" && P("call:Telp|+62 812-345").phone_number === "+62812345",
  "copy & call (nomor dibersihkan)"
);
const sec = parseSections("A>Satu=.a~d,Dua=.b;B>Tiga");
ok(
  sec.length === 2 && sec[0].rows[0].description === "d" && sec[1].rows[0].id === "Tiga",
  "parseSections"
);
ok(
  parseButton({ reply: "OK", id: ".ok" }).name === "quick_reply" &&
    parseButton({ url: "https://a.b", text: "Buka" }).name === "cta_url" &&
    parseButton({ list: { title: "T", sections: "A>x=.x" } }).name === "single_select",
  "bentuk objek"
);
ok(
  parseButton({ name: "cta_copy", params: { display_text: "a", copy_code: "b" } }).name ===
    "cta_copy" && Array.isArray(parseButton(["a", "b"])),
  "raw & array lama diteruskan"
);
ok(normalizeButtons(["A", { reply: "B" }]).length === 2, "normalizeButtons");
const s = parseButtonSpec(
  "Halo\\ndunia\nfooter: f\ntitle: T\nimage: https://x/y.jpg\nYa|.ya\nurl:Web|https://a.b"
);
ok(
  s.text === "Halo\ndunia" &&
    s.footer === "f" &&
    s.title === "T" &&
    s.image === "https://x/y.jpg" &&
    s.buttons.length === 2,
  "parseButtonSpec multi-baris"
);
const s2 = parseButtonSpec("Isi // footer: x // Ya|.ya // Tidak");
ok(
  s2.text === "Isi" && s2.footer === "x" && s2.buttons.length === 2,
  "parseButtonSpec satu baris (//)"
);
const run = async (query, extra = {}) => {
  const o = { replies: [], sent: null };
  await plug.execute(
    {},
    {
      query,
      prefix: ".",
      react: async () => {},
      reply: async t => o.replies.push(t),
      buttons: async (...a) => {
        o.sent = a;
      },
      ...extra
    }
  );
  return o;
};
let o = await run("");
ok(/B U A T/.test(o.replies[0]) && !o.sent, "tanpa input → bantuan");
o = await run("Isi saja");
ok(/Belum ada tombol/.test(o.replies[0]), "tanpa tombol → pesan jelas");
o = await run("Mau? // footer: f // Ya|.ya // Tidak|.no");
ok(
  o.sent && o.sent[0] === "Mau?" && o.sent[1].length === 2 && o.sent[2].footer === "f",
  "kirim via ctx.buttons"
);
o = await run("Mau? // url:X|bukan-url");
ok(/harus diawali http/.test(o.replies[0]) && !o.sent, "tombol tidak valid → error jelas");
o = await run("Isi // " + Array.from({ length: 11 }, (_, i) => `B${i}|.b${i}`).join(" // "));
ok(/Maksimal 10/.test(o.replies[0]), "maks 10 tombol");
o = await run("Isi // Ya|.ya", {
  quoted: { isMedia: true, mediaType: "image", download: async () => Buffer.from("img") }
});
ok(Buffer.isBuffer(o.sent[2].image), "reply gambar → header");
console.log(`\nHASIL: ${pass} lulus, ${fail} gagal`);
process.exit(fail ? 1 : 0);
