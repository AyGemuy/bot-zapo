// Standar penulisan teks bot (satu aturan untuk SEMUA plugin).
//
// Yang dibakukan:
//   spasi  : satu spasi setelah tanda baca, tanpa spasi sebelum , . : ; ! ?
//   tab    : kolom "Label : nilai" rata dalam satu blok (padding spasi, bukan tab asli)
//   titik  : pemisah " · " seragam, butir "▸" dan sub-butir "◦"
//   backtick: perintah `.cmd`, angka/versi/tautan-teknis di kolom nilai → `monospace`
//   tebal  : label kolom *tebal*, judul "–  *J U D U L*"
//   miring : keterangan pendek _miring_ (dipasang plugin lewat note())
//
// Dipakai otomatis oleh polish() di ui/tidy-text.js, jadi berlaku untuk balasan plugin,
// caption, pesan sistem, dan teks kartu rich — tanpa mengubah satu per satu plugin.

const FENCE = /```[\s\S]*?```/g;
const URL_RE = /https?:\/\/[^\s]+/g;
// perintah bot: .menu, .setmenu, .ai-chat — bukan desimal, ekstensi, atau elipsis
const CMD_RE = /(^|[\s(·|[*_~])(\.([a-z][a-z0-9]*(?:-[a-z0-9]+)*))(?=$|[\s),.;:|*_~])/g;
const BUL_KV =
  /^([ \t]*[▸◦][ \t]+)(?:(\*[^*\n]+\*)|([\p{L}\p{N}][\p{L}\p{N} /._()+-]{0,24}?))[ \t]*:[ \t]*(\S.*)$/u;
const KV_LINE =
  /^([ \t]*)(?:(\*{1,2}[^*\n]+\*{1,2})|([\p{L}\p{N}][\p{L}\p{N} /._()+-]{0,30}?))[ \t]*:[ \t]*(\S.*)$/u;
const TOKEN = /^[^\s*_~`]+$/;
// ekstensi berkas bukan perintah: ".json", ".js", ".md" dibiarkan apa adanya
const NOT_CMD = new Set(
  "js ts jsx tsx json md txt png jpg jpeg gif webp mp4 mp3 ogg wav pdf zip rar sh py html css yml yaml env sqlite db log ini toml lock".split(
    " "
  )
);

/** Lindungi blok kode & URL: isinya tidak boleh diubah aturan spasi. */
function protect(text, store) {
  const hold = m => {
    store.push(m);
    return `\u0001${store.length - 1}\u0001`;
  };
  return text.replaceAll(FENCE, hold).replaceAll(URL_RE, hold);
}

const unprotect = (text, store) => text.replaceAll(/\u0001(\d+)\u0001/g, (_, i) => store[+i] ?? "");

/** Lebar tampilan: penanda markdown tidak dihitung karena tidak terlihat di WhatsApp. */
const width = s =>
  String(s)
    .replaceAll(/[*_~`]/g, "")
    .replaceAll(/\u2063/g, " ").length;

/** Nilai yang pantas dimonospace: satu kata, ada angka/titik/garis miring, tidak ber-markdown. */
const UNIT =
  /^\d+(?:[.,]\d+)?(?:\s?(?:ms|kb|mb|gb|tb|%|px|detik|menit|jam|hari|minggu|bulan|tahun)){1,3}$/i;

function tokenish(value) {
  const v = value.trim().replace(/[.,;:]$/, "");
  if (UNIT.test(v)) return true;
  if (!v || v.length > 32 || !TOKEN.test(v)) return false;
  if (v.startsWith("`") || v.includes("**")) return false;
  if (/^\p{Extended_Pictographic}/u.test(v)) return false;
  return /\d/.test(v) || /[./@]/.test(v) || /^v\d/i.test(v);
}

/** Monospace untuk nilai teknis; angka polos pendek juga (mis. `12`). */
function mono(value) {
  const v = value.trim();
  if (!v || v.includes("`")) return value;
  if (tokenish(v)) return `\`${v}\``;
  return value;
}

/**
 * Rata kolom: blok baris berurutan "Label : nilai" diberi padding supaya titik dua sejajar.
 * @param {Array<[string,string]>} rows
 * @param {{indent?: string, mono?: boolean, bold?: boolean}} [o]
 */
function kvBlock(rows, { indent = "", mono: useMono = true, bold = true } = {}) {
  const clean = rows
    .filter(r => Array.isArray(r) && r.length >= 2)
    .map(([k, v]) => [String(k ?? "").trim(), String(v ?? "").trim()]);
  if (!clean.length) return "";
  const pad = Math.max(...clean.map(([k]) => width(k)));
  return clean
    .map(([k, v]) => {
      const label = bold ? (k.startsWith("*") ? k : `*${k.replaceAll("*", "")}*`) : k;
      const gap = " ".repeat(Math.max(1, pad - width(k) + 1));
      return `${indent}${label}${gap}: ${useMono ? mono(v) : v}`;
    })
    .join("\n");
}

/** Butir daftar: "▸" untuk butir utama, "◦" untuk sub-butir (dua spasi lebih masuk). */
function bullets(items, { indent = "", sub = false } = {}) {
  return items
    .filter(Boolean)
    .map(t => `${indent}${sub ? "◦  " : "▸  "}${String(t).trim()}`)
    .join("\n");
}

/** Keterangan miring satu baris (tanpa menimpa bold di dalamnya). */
function note(text) {
  const t = String(text ?? "").trim();
  if (!t) return "";
  return /^_.*_$/.test(t) ? t : `_${t}_`;
}

/** Judul bagian: "–  *J U D U L*" (dua spasi setelah tanda pisah, huruf berspasi). */
function section(title) {
  const t = String(title ?? "")
    .replaceAll(/[*_~]/g, "")
    .trim();
  if (!t) return "";
  return `–  *${t
    .toUpperCase()
    .split(/\s+/)
    .map(w => [...w].join(" "))
    .join("  ")}*`;
}

/** Baris ringkas dengan pemisah titik: "12 bintang · 3 fork · 0 issue". */
const dots = parts => parts.filter(Boolean).join(" · ");

/**
 * Terapkan standar penulisan pada teks bebas.
 * @param {string} input
 * @param {{mono?: boolean, align?: boolean, commands?: boolean}} [o]
 */
function standardize(input, { mono: useMono = true, align = true, commands = true } = {}) {
  if (typeof input !== "string" || !input) return input;
  const store = [];
  const hold = m => {
    store.push(m);
    return `\u0001${store.length - 1}\u0001`;
  };
  let t = protect(input.replaceAll(/\r\n?/g, "\n"), store);

  // 1) tab → dua spasi
  t = t.replaceAll(/\t/g, "  ");

  // 2) perintah bot → monospace, lalu dilindungi dari aturan spasi
  if (commands) {
    t = t.replaceAll(CMD_RE, (_, pre, cmd, bare) =>
      NOT_CMD.has(String(bare).toLowerCase()) ? `${pre}${cmd}` : `${pre}\`${cmd}\``
    );
    t = t.replaceAll(/`\.[^`\s]+`/g, hold);
  }

  // 3) tanda baca: tanpa spasi sebelumnya, satu spasi sesudahnya (titik dua dibiarkan: " : ")
  t = t
    .replaceAll(/[ \u00a0]+([,;!?])(?=\S)/g, "$1")
    .replaceAll(/[ \u00a0]+\.(?=\s|$)/g, ".")
    .replaceAll(/(?<=[^\d])([,;])(?=[\p{L}])/gu, "$1 ")
    .replaceAll(/(?<=\S)[ \u00a0]{2,}(?=\S)/g, " ");

  // 4) pemisah titik seragam
  t = t.replaceAll(/[ \t]*·[ \t]*/g, " · ");

  // 5) butir daftar seragam
  t = t
    .replaceAll(/^([ \t]*)[-*+•▪]\s+(?=\S)/gm, "$1▸  ")
    .replaceAll(/^([ \t]{2,})◦\s*(?=\S)/gm, "$1◦  ")
    .replaceAll(/^([ \t]*)(\d{1,2})[.)]\s*(?=\S)/gm, "$1$2. ");

  // 5b) baris tebal sendiri (≤ 3 kata) yang diikuti butir/kolom → judul bagian "–  *J U D U L*"
  {
    const ls = t.split("\n");
    for (let i = 0; i < ls.length - 1; i++) {
      const m = ls[i].match(/^[ \t]*\*([^*\n]{1,28})\*[ \t]*$/);
      if (!m || m[1].trim().split(/\s+/).length > 3) continue;
      const next = ls.slice(i + 1).find(l => l.trim()) ?? "";
      if (!/^[ \t]*(?:[▸◦✅❌⚠️ℹ️🚫✔✖]|\*?[\p{L}\p{N}][^:\n]{0,24}\*?[ \t]*:)/u.test(next))
        continue;
      ls[i] = `–  *${m[1]
        .trim()
        .toUpperCase()
        .split(/\s+/)
        .map(w => [...w].join(" "))
        .join("  ")}*`;
      if ((ls[i + 1] ?? "").trim()) ls.splice(i + 1, 0, "");
    }
    t = ls.join("\n");
  }

  // 6) kolom "Label : nilai" dirapikan & disejajarkan per blok
  if (align) {
    const lines = t.split("\n");
    const out = [];
    let block = [];
    const flush = () => {
      if (!block.length) return;
      const pad = Math.max(...block.map(b => width(b.label)));
      for (const b of block) {
        const gap = " ".repeat(Math.max(1, pad - width(b.label) + 1));
        const label = b.bold ? b.label : `*${b.label.replaceAll("*", "")}*`;
        out.push(`${b.indent}${label}${gap}: ${useMono ? mono(b.value) : b.value}`);
      }
      block = [];
    };
    for (const line of lines) {
      const m = line.match(KV_LINE);
      // baris butir & baris bingkai tidak ikut disejajarkan (spasinya sudah baku)
      if (m && !/^[ \t]*[▸◦┌├│└╭╰┊]/.test(line)) {
        const label = (m[2] ?? m[3]).trim();
        block.push({ indent: m[1] ?? "", label, bold: Boolean(m[2]), value: m[4].trim() });
        continue;
      }
      flush();
      out.push(line);
    }
    flush();

    // 6b) butir berisi kolom "▸ Label: nilai" → label tebal & sejajar dalam satu blok
    const lines2 = out.join("\n").split("\n");
    const out2 = [];
    let blk = [];
    const flush2 = () => {
      if (!blk.length) return;
      const pad = Math.max(...blk.map(b => width(b.label)));
      for (const b of blk) {
        const gap = " ".repeat(Math.max(1, pad - width(b.label) + 1));
        out2.push(
          `${b.mark}*${b.label.replaceAll("*", "")}*${gap}: ${useMono ? mono(b.value) : b.value}`
        );
      }
      blk = [];
    };
    for (const line of lines2) {
      const m = line.match(BUL_KV);
      if (m) {
        blk.push({ mark: m[1], label: (m[2] ?? m[3]).trim(), value: m[4].trim() });
        continue;
      }
      flush2();
      out2.push(line);
    }
    flush2();
    t = out2.join("\n");
  }

  return unprotect(t, store);
}

export { standardize, kvBlock, bullets, note, section, dots, mono, width };
