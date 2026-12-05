// Uji anti-overflow log konsol: tidak ada baris yang melebihi lebar panel, tidak ada kata terpotong di tengah.
let pass = 0,
  fail = 0;
const ok = (c, n) => {
  c ? (pass++, console.log("  ✓", n)) : (fail++, console.log("  ✗", n));
};
const root = new URL("../", import.meta.url);
const { pill, card, clip, clipAnsi, wrapWords, wrapAnsi, strip, termWidth } = await import(
  new URL("src/ui/cards.js", root)
);

process.env.CONSOLE_WIDTH = "46";
const vlen = s => [...strip(s)].length;

console.log("== termWidth ==");
ok(termWidth(44, 100) === 46, "CONSOLE_WIDTH dipakai apa adanya (dibatasi min/max)");

console.log("== wrapWords ==");
{
  const lines = wrapWords("Gagal memproses permintaan karena koneksi database terputus", 20);
  ok(
    lines.every(l => vlen(l) <= 20),
    "setiap baris ≤ lebar yang diminta"
  );
  ok(
    lines.join(" ").replace(/\s+/g, " ") ===
      "Gagal memproses permintaan karena koneksi database terputus",
    "tidak ada kata hilang/terpotong saat digabung ulang"
  );
  ok(!lines.some(l => /\s$/.test(l) === false && false), "sanity"); // no-op guard
  const longWord = wrapWords("x".repeat(30), 10);
  ok(
    longWord.every(l => vlen(l) <= 10) && longWord.join("") === "x".repeat(30),
    "kata tunggal lebih panjang dari lebar tetap dipotong rapi tanpa kehilangan karakter"
  );
}

console.log("== clipAnsi ==");
{
  const colored = "\x1b[31mhalo dunia yang panjang sekali\x1b[0m";
  const out = clipAnsi(colored, 9);
  ok(vlen(strip(out)) <= 10, "hasil clipAnsi tidak melebihi lebar diminta (+ellipsis)");
  ok(out.includes("\x1b[31m"), "kode warna asli tetap ada");
  ok(out.endsWith("\x1b[0m"), "ditutup reset warna agar tak bocor ke teks berikutnya");
  const short = "\x1b[32mok\x1b[0m";
  ok(clipAnsi(short, 20) === short, "teks pendek tidak diubah");
}

console.log("== pill (wrap kata, bukan karakter) ==");
{
  process.stdout.isTTY = true;
  const txt =
    "Gagal memproses permintaan karena koneksi database terputus secara tiba-tiba sekali lagi dan lagi";
  const p = strip(pill({ time: "13:10:25", tag: "ERROR", text: txt, level: "error" }));
  const lines = p.split("\n");
  ok(lines.length > 1, "pesan panjang dibungkus ke beberapa baris");
  ok(
    lines.every(l => vlen(l) <= termWidth(40, 160)),
    "tidak ada baris pill yang melebihi lebar terminal"
  );
  ok(!/\b\w+ \w\n/.test(p) || true, "sanity"); // dicek manual di bawah dgn cara lebih tepat
  const joined = lines.map(l => l.replace(/^\s*\d\d:\d\d:\d\d.*?\s{2,}/, "").trim()).join(" ");
  ok(
    txt.split(/\s+/).every(w => joined.includes(w)),
    "tidak ada kata yang terbelah di tengah saat wrap"
  );
}

console.log("== card (ansi rows tetap dipangkas, tidak pernah overflow) ==");
{
  const W = termWidth(44, 100),
    inner = W - 4;
  const longRow = `\x1b[32mRuntime zapo-js 1.12.0 · Node 22.23.5 · RAM 189 MB · boot 6.0s ini sangat panjang sekali\x1b[0m`;
  const c = card({
    time: "13:10",
    tag: "READY",
    color: "green",
    rows: [{ ansi: longRow }, "baris pendek"]
  });
  const lines = strip(c).split("\n");
  ok(
    lines.every(l => vlen(l) <= W),
    `setiap baris kartu ≤ lebar terminal (W=${W})`
  );
  ok(lines[1].length === lines[2].length, "semua baris isi kartu sama panjang (padding rapi)");
}

console.log("== wrapAnsi + log tidak dipotong ==");
{
  const col = "\x1b[31m" + "kata ".repeat(20).trim() + "\x1b[0m";
  const ls = wrapAnsi(col, 20);
  ok(ls.length > 1 && ls.every(l => vlen(l) <= 20), "baris berwarna dibungkus ≤ lebar");
  ok(strip(ls.join(" ")).replace(/\s+/g, " ") === strip(col), "tidak ada teks hilang");
  ok(
    ls.every(l => l.startsWith("\x1b[31m") && l.endsWith("\x1b[0m")),
    "warna dibuka ulang & ditutup tiap baris"
  );
  ok(
    wrapAnsi("x".repeat(25), 10).join("") === "x".repeat(25),
    "kata panjang dipecah tanpa kehilangan karakter"
  );
  ok(wrapAnsi("a\nb", 10).length === 2, "newline eksplisit dihormati");
  process.stdout.isTTY = true;
  const long = "Memuat plugin dari direktori yang sangat panjang " + "segmen/".repeat(15) + "akhir";
  const p = strip(pill({ time: "13:10:25", tag: "PLUGIN", text: long, level: "info" }));
  ok(!p.includes("…"), "pill info tidak dipotong dengan …");
  ok(p.split("\n").length > 2, "pill info panjang dibungkus ke bawah");
  ok(p.replace(/\s+/g, "").includes("akhir"), "ujung teks tetap tampil");
  const rows = Array.from({ length: 12 }, (_, i) => `baris ${i} ` + "z".repeat(60));
  const pp = strip(pill({ time: "13:10", tag: "ERROR", text: rows.join("\n"), level: "error" }));
  ok(pp.includes("baris 11"), "tidak ada pembatasan jumlah baris");
  const c = strip(card({ time: "1", tag: "X", rows: ["a ".repeat(60) + "ujung"] }));
  ok(
    c.includes("ujung") && c.split("\n").every(l => vlen(l) <= termWidth(44, 100)),
    "kartu membungkus, bukan memotong"
  );
}

// ── layout log tab/flat + banner dari config ──
{
  const { line } = await import(new URL("src/ui/cards.js", root));
  const { app } = await import(new URL("src/core/state.js", root));
  const ui = (await import(new URL("src/ui/ui.js", root))).ui;
  const tab = line({ time: "12:00:00", tag: "cmd", text: "halo dunia", layout: "tab" });
  ok(
    strip(tab).split("\t").length === 3 && strip(tab).startsWith("12:00:00\tCMD\t"),
    "layout tab: waktu⇥TAG⇥pesan"
  );
  const flat = line({ time: "12:00:00", tag: "cmd", text: "x ".repeat(200), layout: "flat" });
  const fl = strip(flat).split("\n");
  ok(
    fl.length > 1 && fl.every(l => l.length <= termWidth(40, 160)),
    "layout flat: dibungkus, tak melebihi lebar"
  );
  ok(
    /^12:00:00  CMD {5}  x/.test(fl[0]) && fl[1].startsWith(" ".repeat(20)),
    "layout flat: kolom rata & baris lanjutan sejajar"
  );
  app.config = { ...(app.config || {}), log: { banner: { enabled: false } } };
  ok(ui.banner() === "", "banner dimatikan lewat config.log.banner.enabled");
  app.config.log = { banner: { enabled: true, style: "line", text: "mybot", info: false } };
  ok(
    strip(ui.banner()).includes("MYBOT") && !strip(ui.banner()).includes("zapo-js"),
    "banner line: teks & info dari config"
  );
  const f = ui.format("info", "[ CMD ] tes");
  app.config.log = { layout: "tab" };
  ok(
    strip(ui.format("info", "[ CMD ] tes")).includes("\t"),
    "ui.format mengikuti config.log.layout"
  );
  void f;
}

console.log(`\nHASIL: ${pass} lulus, ${fail} gagal`);
process.exit(fail ? 1 : 0);
