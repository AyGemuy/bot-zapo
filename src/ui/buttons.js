/* ---------------- perapian tombol (dipasang di applyButtons → berlaku untuk SEMUA jalur kirim) ---------------- */
const INLINE_MAX = 3; // (tidak lagi membatasi) jumlah tombol URL/salin/telepon dibiarkan apa adanya

const LABEL_MAX = 24; // batas tampilan label tombol di WhatsApp

const ROWS_MAX = 10; // baris per bagian (section) di daftar; lebih banyak → dibagi ke beberapa bagian, tidak ada yang dibuang

// Pembuat tombol yang ringkas: string/objek singkat → format native WhatsApp (nativeFlow).
//   "Ya|.ya"  "Ya"  "url:Google|https://google.com"  "copy:Salin|KODE"  "call:Telepon|+62812…"
//   "list:Pilih|Seksi A>Menu 1=.m1~deskripsi,Menu 2=.m2;Seksi B>Menu 3=.m3"
//   { reply:"Ya", id:".ya" } { url:"https://…", text:"Buka" } { copy:"KODE", text:"Salin" } { call:"+62…", text:"Telepon" }
//   { list:{ title:"Pilih", sections:[{ title, rows:[{ title, id, description }] }] } }   atau raw { name, params }
//   { name: "" } di AWAL daftar = paksa tombol tampil MENDATAR (datar, sejajar) — juga bisa ditulis "datar" / "flat" di .button
function J(o) {
  return JSON.stringify(o);
}

function mk(name, params) {
  return { name, buttonParamsJson: J(params) };
}

function t(v, n = 100) {
  return String(v ?? "")
    .trim()
    .slice(0, n);
}

/** "Seksi>Judul=id~desc,Judul2=id2;Seksi2>…" → sections */
function parseSections(spec) {
  return String(spec)
    .split(";")
    .map(s => s.trim())
    .filter(Boolean)
    .map((sec, i) => {
      const [head, body] = sec.includes(">")
        ? [sec.slice(0, sec.indexOf(">")), sec.slice(sec.indexOf(">") + 1)]
        : [`Menu ${i + 1}`, sec];
      const rows = body
        .split(",")
        .map(r => r.trim())
        .filter(Boolean)
        .map(r => {
          const [main, desc = ""] = r.split("~");
          const [title, id = ""] = main.split("=");
          return {
            header: "",
            title: t(title, 24),
            description: t(desc, 72),
            id: t(id || title, 200)
          };
        });
      return { title: t(head, 24), highlight_label: "", rows };
    });
}

/** Satu spesifikasi tombol → { name, buttonParamsJson }. Melempar Error bila tidak valid. */
function parseButton(b) {
  if (b == null || b === "") throw new Error("Tombol kosong.");
  // penanda susunan MENDATAR: { name: "" } di awal daftar tombol (lihat tidyButtons › finish)
  if (typeof b === "object" && !Array.isArray(b) && !b.name && !b.buttonParamsJson && !b.params && !b.reply && !b.text && !b.label && !b.title && !b.url && !b.copy && !b.call && !b.phone && !b.list && !b.display_text)
    return { name: "", buttonParamsJson: "{}" };
  if (Array.isArray(b)) return b; // bentuk lama [teks, param, tipe] — diteruskan ke builder
  if (typeof b === "string") {
    const m = b.match(/^(url|link|copy|salin|call|telp|tel|list|reply|balas):(.*)$/is);
    const kind = (m?.[1] || "reply").toLowerCase(),
      rest = m ? m[2] : b;
    const i = rest.indexOf("|"),
      label = t(i < 0 ? rest : rest.slice(0, i)),
      val = i < 0 ? "" : rest.slice(i + 1).trim();
    if (!label) throw new Error(`Teks tombol kosong: "${b}"`);
    if (kind === "url" || kind === "link") {
      if (!/^https?:\/\//i.test(val))
        throw new Error(`URL tombol "${label}" harus diawali http(s)://`);
      return mk("cta_url", { display_text: label, url: val, merchant_url: val });
    }
    if (kind === "copy" || kind === "salin") {
      if (!val) throw new Error(`Kode salin "${label}" kosong.`);
      return mk("cta_copy", { display_text: label, copy_code: val });
    }
    if (kind === "call" || kind === "telp" || kind === "tel") {
      const n = val.replaceAll(/[^\d+]/g, "");
      if (n.replaceAll(/\D/g, "").length < 5)
        throw new Error(`Nomor telepon "${label}" tidak valid.`);
      return mk("cta_call", { display_text: label, phone_number: n });
    }
    if (kind === "list") {
      const sections = parseSections(val);
      if (!sections.some(s => s.rows.length))
        throw new Error(`Daftar "${label}" tidak punya baris.`);
      return mk("single_select", { title: label, sections });
    }
    return mk("quick_reply", { display_text: label, id: val || label });
  }
  if (typeof b === "object") {
    if (b.name && b.buttonParamsJson) return b;
    if (b.name && b.params) return mk(b.name, b.params);
    if (b.url) return parseButton(`url:${b.text || b.label || b.title || b.url}|${b.url}`);
    if (b.copy) return parseButton(`copy:${b.text || b.label || "Salin"}|${b.copy}`);
    if (b.call || b.phone)
      return parseButton(`call:${b.text || b.label || "Telepon"}|${b.call || b.phone}`);
    if (b.list) {
      const sections =
        typeof b.list.sections === "string"
          ? parseSections(b.list.sections)
          : (b.list.sections ?? []);
      return mk("single_select", { title: t(b.list.title || b.text || "Pilih"), sections });
    }
    const label = b.reply || b.text || b.label || b.title || b.display_text;
    if (label)
      return mk("quick_reply", { display_text: t(label), id: t(b.id || b.command || label, 200) });
  }
  throw new Error("Format tombol tidak dikenal.");
}

function normButtons(list = []) {
  return (Array.isArray(list) ? list : [list]).map(parseButton);
}

/**
 * Parser pesan satu-blok untuk plugin `.button`:
 *   baris 1 = isi pesan (tulis \\n untuk baris baru); `footer: …`, `title: …`, `image: https://…`; baris lain = tombol (lihat atas).
 *   Pemisah baris alternatif: " // " (untuk menulis dalam satu baris).
 */
function btnSpec(input) {
  const lines = String(input || "")
    .split(/\r?\n| \/\/ /)
    .map(s => s.trim())
    .filter(Boolean);
  const out = { text: "", footer: "", title: "", image: "", buttons: [] };
  let first = true;
  for (const ln of lines) {
    const m = ln.match(/^(footer|title|judul|image|gambar|video):\s*(.*)$/i);
    if (m) {
      const k = m[1].toLowerCase();
      if (k === "footer") out.footer = m[2];
      else if (k === "title" || k === "judul") out.title = m[2];
      else out.image = m[2];
      continue;
    }
    if (/^(datar|flat|mendatar|\|)$/i.test(ln)) {
      out.buttons.push({ name: "", buttonParamsJson: "{}" });
      continue;
    }
    if (first && !/^(url|link|copy|salin|call|telp|tel|list|reply|balas):/i.test(ln)) {
      out.text = ln.replaceAll("\\n", "\n");
      first = false;
      continue;
    }
    first = false;
    out.buttons.push(parseButton(ln)); // baris selain isi/footer/title/image = tombol
  }
  return out;
}

/** Kirim pesan tombol lewat ctx.send.cta. Bentuk: sendButtons(ctx, "teks", [tombol…], opts) atau sendButtons(ctx, { text, footer, title, image, buttons, ... }). */
async function sendButtons(ctx, textOrOpts, items, opts = {}) {
  const o =
    typeof textOrOpts === "object" && textOrOpts !== null
      ? { ...textOrOpts }
      : { text: textOrOpts, buttons: items, ...opts };
  const buttons = normButtons(o.buttons || items || []);
  if (!buttons.length) throw new Error("Minimal satu tombol diperlukan.");
  const { text = "", footer = "", buttons: _b, ...rest } = o;
  return ctx.send.cta(String(text), String(footer), buttons, rest);
}

function clip(s, n) {
  s = String(s ?? "")
    .replaceAll(/\s+/g, " ")
    .trim();
  return [...s].length > n
    ? [...s]
        .slice(0, n - 1)
        .join("")
        .trimEnd() + "…"
    : s;
}

function parseParams(b) {
  try {
    return JSON.parse(b.buttonParamsJson);
  } catch {
    return null;
  }
}

// Bentuk lama [teks, param, tipe] → native; bentuk lain diserahkan ke parseButton.
function toNative(b) {
  if (b == null || b === "") return null;
  if (typeof b === "object" && !Array.isArray(b) && b.name === "") return { blank: true, name: "", buttonParamsJson: "{}" };
  if (Array.isArray(b)) {
    const [text, param, type = "quick_reply"] = b;
    if (type === "cta_url")
      return mk("cta_url", { display_text: text, url: param, merchant_url: param });
    if (type === "cta_copy") return mk("cta_copy", { display_text: text, copy_code: param });
    if (type === "cta_call") return mk("cta_call", { display_text: text, phone_number: param });
    if (type === "single_select")
      return mk("single_select", { title: text, sections: param ?? [] });
    return mk("quick_reply", { display_text: text, id: param || text });
  }
  if (typeof b === "object" && b.name && b.buttonParamsJson) return b;
  try {
    return parseButton(b);
  } catch (e) {
    if (typeof b === "string") throw e; // kesalahan format dari pengguna tetap dilaporkan seperti sebelumnya
    return { raw: b }; // bentuk khusus: diteruskan apa adanya
  }
}

/** Bagi baris ke beberapa bagian (≤ ROWS_MAX per bagian) dengan judul + label sorot yang rapi; tidak ada baris yang dibuang. */
function chunkSections(rows, title = "Pilihan") {
  const parts = [];
  for (let i = 0; i < rows.length; i += ROWS_MAX) parts.push(rows.slice(i, i + ROWS_MAX));
  return parts.map((r, k) => ({
    title: clip(parts.length > 1 ? `${title} ${k * ROWS_MAX + 1}–${k * ROWS_MAX + r.length}` : title, LABEL_MAX),
    highlight_label: parts.length > 1 ? `${r.length} opsi` : "",
    rows: r
  }));
}
/** Deskripsi baris otomatis: pakai id bila berupa perintah (".menu") agar pilihan jelas tujuannya. */
const autoDesc = (id, label) => {
  const v = String(id ?? "").trim();
  return /^[.!/#]\S/.test(v) && v.toLowerCase() !== String(label).toLowerCase() ? clip(v, 72) : "";
};

/** Pastikan tiap bagian ≤ ROWS_MAX baris & berjudul; bagian yang kebanyakan dipecah, bagian kosong dibuang. */
function rechunk(sections = []) {
  const out = [];
  for (const sec of sections) {
    const rows = sec?.rows ?? [];
    if (!rows.length) continue;
    const title = sec.title || "Pilihan";
    if (rows.length <= ROWS_MAX) out.push({ ...sec, title: clip(title, LABEL_MAX), highlight_label: sec.highlight_label || "" });
    else out.push(...chunkSections(rows, title));
  }
  return out;
}

function keyOf(n, p) {
  return [
    n.name,
    String(p.display_text || p.title || "").toLowerCase(),
    p.id || p.url || p.copy_code || p.phone_number || ""
  ].join("|");
}

const isSurrender = p => /nyerah|surrender/i.test(`${p?.display_text ?? ""} ${p?.id ?? ""}`);

/**
 * Rapikan daftar tombol:
 *  - buang tombol kosong & duplikat, label dipangkas (≤24 huruf)
 *  - lebih dari 3 tombol balasan cepat → 2 tombol pertama tetap tampil, sisanya masuk satu daftar "Pilihan Lain"
 *  - beberapa daftar digabung jadi satu (maks 10 baris); URL/salin/telepon tidak dilipat (maks 3)
 *  - { fold:false } (pemanggil sudah memakai params.bottom_sheet): tanpa pelipatan, tetap dedupe & maks 10 tombol
 * Mengembalikan array siap pakai untuk applyButtons.
 */
function tidyButtons(list = [], { fold: doFold = true, mode } = {}) {
  if (!Array.isArray(list) || !list.length) return list;
  const seen = new Set();
  const items = []; // { n, p, kind, i }
  let blank = null;
  list.forEach((b, i) => {
    const n = toNative(b);
    if (!n) return;
    if (n.blank) return void (blank ||= { n, p: null, kind: "blank", i });
    if (n.raw) return items.push({ n, p: null, kind: "raw", i });
    const p = parseParams(n);
    if (!p) return items.push({ n, p: null, kind: "raw", i });
    const kind =
      n.name === "quick_reply"
        ? "quick"
        : n.name === "single_select"
          ? "select"
          : ["cta_url", "cta_copy", "cta_call"].includes(n.name)
            ? "cta"
            : "raw";
    if (kind === "quick" || kind === "cta") {
      p.display_text = clip(p.display_text, LABEL_MAX);
      if (!p.display_text) return;
    }
    if (kind === "select") p.title = clip(p.title || "Pilih", LABEL_MAX);
    const k = keyOf(n, p);
    if (seen.has(k)) return;
    seen.add(k);
    items.push({ n, p, kind, i });
  });
  const bcfg = (typeof app !== "undefined" && app?.config?.buttons) || {};
  // mode eksplisit menang; selain itu pilihan lebih dari `listAfter` tombol dilipat jadi satu daftar single_select
  const after = Number(bcfg.listAfter ?? 3); // 1–3 tombol balasan tetap tombol mendatar; lebih dari itu jadi satu daftar
  const foldQuick = mode ? mode === "list" : bcfg.mode === "list" || (after > 0 && items.filter(x => x.kind === "quick").length > after);
  const finish = arr => {
    const out = arr.sort((a, b) => a.i - b.i);
    const real = out.length;
    // penanda { name: "" } = susunan mendatar otomatis (dipertahankan bila ada; ditambahkan untuk 2–3 tombol)
    const mapped = out.map(x => (x.kind === "raw" ? (x.n.raw ?? x.n) : x.p ? mk(x.n.name, x.p) : x.n));
    // hitung hanya tombol yang benar-benar tampil sebagai tombol (bukan daftar pilihan / in-app)
    const flatCount = mapped.filter(x => x?.name && x.name !== "single_select" && x.name !== "inapp_signup").length;
    const hasSelect = mapped.some(x => x?.name === "single_select");
    let b = blank;
    // 1–3 tombol: susunan mendatar (termasuk tombol tunggal seperti "Menyerah"); daftar pilihan tidak diberi penanda
    if (!b && bcfg.horizontal !== false && flatCount >= 1 && flatCount <= 3 && (!hasSelect || (flatCount === 1 && mapped.some(x => x?.name === "quick_reply" && isSurrender(parseParams(x)))))) b = { n: { name: "" }, kind: "blank", i: -1 };
    return b ? [{ name: "", buttonParamsJson: "{}" }, ...mapped] : mapped;
  };
  const quick = items.filter(x => x.kind === "quick");
  const cta = items.filter(x => x.kind === "cta");
  const raw = items.filter(x => x.kind === "raw");
  const selects = items.filter(x => x.kind === "select");
  // gabungkan semua daftar jadi satu
  let sel = selects[0] ?? null;
  if (sel) {
    for (const extra of selects.slice(1))
      sel.p.sections = [...(sel.p.sections ?? []), ...(extra.p.sections ?? [])];
  }
  if (!doFold) {
    if (sel) sel.p.sections = rechunk(sel.p.sections);
    return finish(items.filter(x => x.kind !== "select" || x === sel));
  }
  const keep = new Set(raw.concat(cta)); // tombol URL/salin/telepon tidak dibatasi
  // semua tombol balasan → satu daftar single_select (dibagi ke beberapa bagian bila > 10), tanpa ada yang dibuang
  let fold = [];
  // tombol Nyerah tidak pernah dilipat ke daftar: selalu tampil, mendatar di sebelah daftar pilihan
  if (foldQuick) {
    fold = quick.filter(q => !isSurrender(q.p));
    quick.filter(q => isSurrender(q.p)).forEach(q => keep.add(q));
  } else quick.forEach(q => keep.add(q)); // mode "type": tombol balasan tetap tombol
  if (fold.length) {
    const rows = fold.map(q => ({
      header: "",
      title: clip(q.p.display_text, LABEL_MAX),
      description: autoDesc(q.p.id, q.p.display_text),
      id: String(q.p.id || q.p.display_text).slice(0, 200)
    }));
    if (!sel) {
      sel = {
        n: mk("single_select", {}),
        p: { title: "Pilih Aksi", sections: chunkSections(rows) },
        kind: "select",
        i: Number.MAX_SAFE_INTEGER
      };
    } else {
      sel.p.sections = [...(sel.p.sections ?? []), ...chunkSections(rows, "Lainnya")];
    }
  }
  if (sel) {
    sel.p.sections = rechunk(sel.p.sections);
    if (!sel.p.sections.length) sel = null;
    else keep.add(sel);
  }
  return finish([...keep]);
}

/** Tombol → format legacy (buttonsMessage, tombol balasan biasa maks 3). null bila ada tombol non-balasan (url/salin/daftar). */
function toLegacy(list = []) {
  const out = [];
  for (const b of list) {
    const n = toNative(b);
    if (!n || n.blank) continue;
    if (n.raw || n.name !== "quick_reply") return null;
    let p = {};
    try { p = JSON.parse(n.buttonParamsJson || "{}"); } catch {}
    out.push({ text: String(p.display_text ?? ""), id: String(p.id ?? p.display_text ?? "") });
  }
  return out.length && out.length <= 3 ? out : null;
}

export {
  parseSections,
  parseButton,
  normButtons,
  btnSpec,
  sendButtons,
  INLINE_MAX,
  LABEL_MAX,
  ROWS_MAX,
  tidyButtons,
  toLegacy
};
