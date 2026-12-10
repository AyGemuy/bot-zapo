/* ---------------- perapian tombol (dipasang di applyButtonsToBuilder → berlaku untuk SEMUA jalur kirim) ---------------- */
const INLINE_MAX = 3; // tombol yang tampil langsung di bawah pesan; sisanya dilipat jadi satu daftar

const LABEL_MAX = 24; // batas tampilan label tombol di WhatsApp

const ROWS_MAX = 10; // baris maksimal dalam satu daftar (single_select)

// Pembuat tombol yang ringkas: string/objek singkat → format native WhatsApp (nativeFlow).
//   "Ya|.ya"  "Ya"  "url:Google|https://google.com"  "copy:Salin|KODE"  "call:Telepon|+62812…"
//   "list:Pilih|Seksi A>Menu 1=.m1~deskripsi,Menu 2=.m2;Seksi B>Menu 3=.m3"
//   { reply:"Ya", id:".ya" } { url:"https://…", text:"Buka" } { copy:"KODE", text:"Salin" } { call:"+62…", text:"Telepon" }
//   { list:{ title:"Pilih", sections:[{ title, rows:[{ title, id, description }] }] } }   atau raw { name, params }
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

function normalizeButtons(list = []) {
  return (Array.isArray(list) ? list : [list]).map(parseButton);
}

/**
 * Parser pesan satu-blok untuk plugin `.button`:
 *   baris 1 = isi pesan (tulis \\n untuk baris baru); `footer: …`, `title: …`, `image: https://…`; baris lain = tombol (lihat atas).
 *   Pemisah baris alternatif: " // " (untuk menulis dalam satu baris).
 */
function parseButtonSpec(input) {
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
  const buttons = normalizeButtons(o.buttons || items || []);
  if (!buttons.length) throw new Error("Minimal satu tombol diperlukan.");
  const { text = "", footer = "", buttons: _b, ...rest } = o;
  const list = buttons.length > 10 ? buttons.slice(0, 10) : buttons;
  return ctx.send.cta(String(text), String(footer), list, rest);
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

function keyOf(n, p) {
  return [
    n.name,
    String(p.display_text || p.title || "").toLowerCase(),
    p.id || p.url || p.copy_code || p.phone_number || ""
  ].join("|");
}

/**
 * Rapikan daftar tombol:
 *  - buang tombol kosong & duplikat, label dipangkas (≤24 huruf)
 *  - lebih dari 3 tombol balasan cepat → 2 tombol pertama tetap tampil, sisanya masuk satu daftar "Pilihan Lain"
 *  - beberapa daftar digabung jadi satu (maks 10 baris); URL/salin/telepon tidak dilipat (maks 3)
 *  - { fold:false } (pemanggil sudah memakai params.bottom_sheet): tanpa pelipatan, tetap dedupe & maks 10 tombol
 * Mengembalikan array siap pakai untuk applyButtonsToBuilder.
 */
function tidyButtons(list = [], { fold: doFold = true } = {}) {
  if (!Array.isArray(list) || !list.length) return list;
  const seen = new Set();
  const items = []; // { n, p, kind, i }
  list.forEach((b, i) => {
    const n = toNative(b);
    if (!n) return;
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
    if (sel) sel.p.sections = (sel.p.sections ?? []).slice(0, ROWS_MAX);
    return items
      .filter(x => x.kind !== "select" || x === sel)
      .slice(0, 10)
      .map(x => (x.kind === "raw" ? (x.n.raw ?? x.n) : x.p ? mk(x.n.name, x.p) : x.n));
  }
  const keep = new Set(raw.concat(cta.slice(0, INLINE_MAX)));
  const room = Math.max(INLINE_MAX - keep.size - (sel ? 1 : 0), 0);
  let fold = [];
  if (quick.length <= room || (!sel && quick.length <= INLINE_MAX - keep.size)) {
    quick.forEach(q => keep.add(q));
  } else {
    // sisakan satu slot untuk daftar bila belum ada
    const inline = Math.max(room - (sel ? 0 : 1), 0);
    quick.slice(0, inline).forEach(q => keep.add(q));
    fold = quick.slice(inline);
  }
  if (fold.length) {
    const rows = fold.map(q => ({
      header: "",
      title: clip(q.p.display_text, LABEL_MAX),
      description: "",
      id: String(q.p.id || q.p.display_text).slice(0, 200)
    }));
    if (!sel) {
      sel = {
        n: mk("single_select", {}),
        p: { title: "Pilihan Lain", sections: [{ title: "Pilihan", highlight_label: "", rows }] },
        kind: "select",
        i: Number.MAX_SAFE_INTEGER
      };
    } else {
      sel.p.sections = [...(sel.p.sections ?? []), { title: "Lainnya", highlight_label: "", rows }];
    }
  }
  if (sel) {
    let left = ROWS_MAX;
    sel.p.sections = (sel.p.sections ?? [])
      .map(s => ({ ...s, rows: (s.rows ?? []).slice(0, Math.max(left, 0)) }))
      .map(s => ((left -= s.rows.length), s))
      .filter(s => s.rows.length);
    if (!sel.p.sections.length) sel = null;
    else keep.add(sel);
  }
  return [...keep]
    .sort((a, b) => a.i - b.i)
    .map(x => (x.kind === "raw" ? (x.n.raw ?? x.n) : x.p ? mk(x.n.name, x.p) : x.n));
}

export {
  parseSections,
  parseButton,
  normalizeButtons,
  parseButtonSpec,
  sendButtons,
  INLINE_MAX,
  LABEL_MAX,
  ROWS_MAX,
  tidyButtons
};
