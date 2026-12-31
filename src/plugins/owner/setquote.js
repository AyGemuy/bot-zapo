// .setquote — atur kutipan balasan bot. Mode normal / fake / acak, dan fake quote bisa dikustom penuh:
// nama, jenis (teks/kontak/lokasi/pesanan/dokumen/gambar/video), nomor, teks, ekstensi, gambar pratinjau,
// jam, tanggal, diteruskan, sekali lihat, serta aktif/tidak. Tersedia juga di dashboard › Tampilan.
//   .setquote                          → ringkasan + tombol pilihan
//   .setquote normal | fake | random   → mode kutipan
//   .setquote list                     → daftar fake quote
//   .setquote tambah Nama | jenis | teks
//   .setquote ubah <id> <kolom> <nilai>   kolom: nama jenis nomor teks ext thumb media jam tanggal forward viewonce aktif
//   .setquote hapus <id>   ·   .setquote uji [id]
import * as custom from "@/core/custom.js";

const FIELDS = {
  nama: "name",
  name: "name",
  jenis: "kind",
  kind: "kind",
  nomor: "number",
  number: "number",
  teks: "text",
  text: "text",
  ext: "ext",
  thumb: "thumb",
  gambar: "thumb",
  media: "media",
  jam: "time",
  time: "time",
  tanggal: "date",
  date: "date",
  forward: "forwarded",
  forwarded: "forwarded",
  viewonce: "viewOnce",
  sekali: "viewOnce",
  aktif: "enabled",
  enabled: "enabled"
};

const boolOf = v => /^(1|on|ya|true|aktif)$/i.test(String(v ?? ""));

function slug(v) {
  return String(v ?? "")
    .toLowerCase()
    .replaceAll(/[^a-z0-9_-]+/g, "-")
    .replaceAll(/^-+|-+$/g, "")
    .slice(0, 24);
}

function listText(q) {
  if (!q.fakes.length) return "Belum ada fake quote.";
  return q.fakes
    .map(f => `${f.enabled ? "✅" : "⛔"} *${f.name || f.id}* — ${q.kinds[f.kind] ?? f.kind}${f.text ? `\n   _${f.text.slice(0, 60)}_` : ""}\n   id: \`${f.id}\``)
    .join("\n\n");
}

function detail(f, q) {
  const row = (k, v) => `│ ◦ *${k}* : ${v ?? "-"}`;
  return [
    `– *F A K E Q U O T E*`,
    `╭┈ ◦ *${f.name || f.id}*`,
    row("ID", `\`${f.id}\``),
    row("Jenis", q.kinds[f.kind] ?? f.kind),
    row("Nomor", f.number ? `+${f.number}` : "bawaan bot"),
    row("Teks", f.text || "-"),
    f.kind === "document" ? row("Ekstensi", f.ext) : "",
    row("Gambar", f.thumb || f.media || "bawaan"),
    row("Jam", f.time || "sekarang"),
    row("Tanggal", f.date || "hari ini"),
    row("Diteruskan", f.forwarded ? "ya" : "tidak"),
    row("Sekali lihat", f.viewOnce ? "ya" : "tidak"),
    row("Status", f.enabled ? "aktif" : "mati"),
    `╰┈ ◦ ubah: .setquote ubah ${f.id} teks Halo`
  ]
    .filter(Boolean)
    .join("\n");
}

export default {
  name: "setquote",
  aliases: ["quotemode", "setreply", "modequote", "fakequote"],
  description: "Atur reply bot: normal / fake quote / acak, dan kustom penuh isi fake quote",
  category: "Owner",
  owner: true,
  select: true,
  example:
    ".setquote fake | .setquote list | .setquote tambah Bot | text | Halo {name} | .setquote ubah verified teks ✓ Terverifikasi | .setquote uji",
  async execute({ ctx, app }) {
    const P = ctx.prefix || ".";
    const a = String(ctx.args?.[0] || "").toLowerCase();
    const cur = custom.getQuote();
    const save = fakes => custom.setQuote({ ...cur, fakes });

    // mode kutipan
    if (a in custom.QUOTE_MODES) {
      const q = custom.setQuote({ ...cur, mode: a });
      return ctx.ok(`Mode reply: *${q.mode}* — ${custom.QUOTE_MODES[q.mode]}`);
    }

    // daftar
    if (["list", "daftar"].includes(a)) {
      return ctx.pickList(
        "Fake quote",
        cur.fakes.map(f => ({
          title: `${f.enabled ? "✅ " : "⛔ "}${f.name || f.id}`.slice(0, 24),
          description: `${cur.kinds[f.kind] ?? f.kind}${f.text ? ` · ${f.text}` : ""}`.slice(0, 72),
          id: `${P}setquote ubah ${f.id} nama`
        })),
        {
          body: `*Fake quote* (${cur.fakes.length})\n\nMode: *${cur.mode}*\n\n${listText(cur)}`,
          button: "Fake quote"
        }
      );
    }

    // tambah: .setquote tambah Nama | jenis | teks
    if (["tambah", "add", "baru"].includes(a)) {
      const raw = (ctx.args || []).slice(1).join(" ");
      const [name = "", kind = "text", ...rest] = raw.split("|").map(x => x.trim());
      if (!name) return ctx.fail(`Tulis nama. Contoh:\n${P}setquote tambah Bot | text | Halo {name}`);
      const k = Object.keys(custom.QUOTE_KINDS).find(x => x === kind.toLowerCase());
      if (!k)
        return ctx.fail(`Jenis tidak ada. Pilih: ${Object.keys(custom.QUOTE_KINDS).join(" · ")}`);
      const id = slug(name) || `f${Date.now().toString(36)}`;
      if (cur.fakes.some(f => f.id === id)) return ctx.fail(`ID \`${id}\` sudah dipakai. Pakai nama lain.`);
      const fakes = [...cur.fakes, { id, name, kind: k, text: rest.join(" | "), enabled: true }];
      const q = save(fakes);
      const f = q.fakes.find(x => x.id === id);
      return ctx.ok(detail(f, q));
    }

    // hapus
    if (["hapus", "del", "delete"].includes(a)) {
      const id = String(ctx.args?.[1] || "").toLowerCase();
      if (!id) return ctx.fail(`Tulis ID. Contoh: ${P}setquote hapus echo`);
      const fakes = cur.fakes.filter(f => f.id !== id);
      if (fakes.length === cur.fakes.length) return ctx.fail(`Fake quote \`${id}\` tidak ada.`);
      save(fakes);
      return ctx.ok(`Fake quote \`${id}\` dihapus.`);
    }

    // ubah satu kolom
    if (["ubah", "set", "edit"].includes(a)) {
      const id = String(ctx.args?.[1] || "").toLowerCase();
      const field = FIELDS[String(ctx.args?.[2] || "").toLowerCase()];
      const value = (ctx.args || []).slice(3).join(" ").trim();
      const target = cur.fakes.find(f => f.id === id);
      if (!target) return ctx.fail(`Fake quote \`${id || "?"}\` tidak ada. Lihat: ${P}setquote list`);
      if (!field)
        return ctx.fail(
          `Kolom tidak dikenal. Pilih: ${[...new Set(Object.keys(FIELDS))].join(" · ")}\n\n_Contoh:_ ${P}setquote ubah ${id} teks Halo {name}`
        );
      if (field === "kind") {
        const k = Object.keys(custom.QUOTE_KINDS).find(x => x === value.toLowerCase());
        if (!k) return ctx.fail(`Jenis tidak ada. Pilih: ${Object.keys(custom.QUOTE_KINDS).join(" · ")}`);
      }
      if (["thumb", "media"].includes(field) && value && !/^https?:\/\//i.test(value))
        return ctx.fail("URL gambar harus diawali http:// atau https://");
      if (field === "time" && value && !/^([01]?\d|2[0-3]):[0-5]\d$/.test(value))
        return ctx.fail("Jam harus format HH:MM, misal 21:45");
      if (field === "date" && value && !/^\d{4}-\d{2}-\d{2}$/.test(value))
        return ctx.fail("Tanggal harus format YYYY-MM-DD, misal 2026-12-31");
      const next = ["forwarded", "viewOnce", "enabled"].includes(field)
        ? boolOf(value)
        : field === "kind"
          ? Object.keys(custom.QUOTE_KINDS).find(x => x === value.toLowerCase())
          : value;
      const fakes = cur.fakes.map(f => (f.id === id ? { ...f, [field]: next } : f));
      const q = save(fakes);
      return ctx.ok(detail(q.fakes.find(f => f.id === id), q));
    }

    // uji: kirim balasan yang memakai fake quote terpilih
    if (["uji", "test", "coba"].includes(a)) {
      const id = String(ctx.args?.[1] || "").toLowerCase();
      const pool = cur.fakes.filter(f => f.enabled);
      const f = (id && cur.fakes.find(x => x.id === id)) || pool[0];
      if (!f) return ctx.fail("Belum ada fake quote aktif.");
      const jid = ctx.chat || ctx.id;
      const fake = custom.buildFakeQuote(f, ctx.msg, jid);
      return ctx.reply(
        `– *Uji fake quote*\n\n╭┈ ◦ *${f.name || f.id}*\n│ ◦ Jenis : ${cur.kinds[f.kind] ?? f.kind}\n│ ◦ Teks : ${f.text || "-"}\n╰┈ ◦ mode: ${cur.mode}`,
        { quoted: fake, noButtons: true }
      );
    }

    // ringkasan + tombol
    const act = cur.fakes.filter(f => f.enabled).map(f => f.name || f.id).join(", ") || "—";
    if (typeof ctx.pickList === "function")
      return ctx.pickList(
        "Kutipan balasan",
        [
          { title: `${cur.mode === "normal" ? "✓ " : ""}Normal`, description: "kutip pesan pengguna", id: `${P}setquote normal` },
          { title: `${cur.mode === "fake" ? "✓ " : ""}Fake quote`, description: "kutip pesan palsu", id: `${P}setquote fake` },
          { title: `${cur.mode === "random" ? "✓ " : ""}Acak`, description: "normal / fake bergantian", id: `${P}setquote random` },
          { title: "Daftar fake", description: `${cur.fakes.length} fake quote`, id: `${P}setquote list` },
          { title: "Uji kutipan", description: "lihat hasil di chat ini", id: `${P}setquote uji` }
        ],
        {
          body: `*Kutipan balasan*\n\n╭┈ ◦ *Mode* : ${cur.mode}\n│ ◦ *Aktif* : ${act}\n│ ◦ *Berkas* : ${cur.fakes.length} fake\n╰┈ ◦ *Dashboard* : Tampilan › Fake quote\n\nTambah: ${P}setquote tambah Bot | text | Halo {name}`,
          button: "Pilih mode"
        }
      );
    return ctx.reply(
      `– *S E T Q U O T E*\n\n╭┈ ◦ *Mode* : ${cur.mode}\n│ ◦ *Fake aktif* : ${act}\n╰┈ ◦ *Ubah* : ${P}setquote normal | fake | random\n\n${listText(cur)}`,
      { noButtons: true }
    );
  }
};
