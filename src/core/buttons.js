// Pembuat tombol yang ringkas: string/objek singkat → format native WhatsApp (nativeFlow).
//   "Ya|.ya"  "Ya"  "url:Google|https://google.com"  "copy:Salin|KODE"  "call:Telepon|+62812…"
//   "list:Pilih|Seksi A>Menu 1=.m1~deskripsi,Menu 2=.m2;Seksi B>Menu 3=.m3"
//   { reply:"Ya", id:".ya" } { url:"https://…", text:"Buka" } { copy:"KODE", text:"Salin" } { call:"+62…", text:"Telepon" }
//   { list:{ title:"Pilih", sections:[{ title, rows:[{ title, id, description }] }] } }   atau raw { name, params }
const J = o => JSON.stringify(o);
const mk = (name, params) => ({ name, buttonParamsJson: J(params) });
const t = (v, n = 100) =>
  String(v ?? "")
    .trim()
    .slice(0, n);

/** "Seksi>Judul=id~desc,Judul2=id2;Seksi2>…" → sections */
export function parseSections(spec) {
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
export function parseButton(b) {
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
      const n = val.replace(/[^\d+]/g, "");
      if (n.replace(/\D/g, "").length < 5) throw new Error(`Nomor telepon "${label}" tidak valid.`);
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
          : b.list.sections || [];
      return mk("single_select", { title: t(b.list.title || b.text || "Pilih"), sections });
    }
    const label = b.reply || b.text || b.label || b.title || b.display_text;
    if (label)
      return mk("quick_reply", { display_text: t(label), id: t(b.id || b.command || label, 200) });
  }
  throw new Error("Format tombol tidak dikenal.");
}
export const normalizeButtons = (list = []) =>
  (Array.isArray(list) ? list : [list]).map(parseButton);

/**
 * Parser pesan satu-blok untuk plugin `.button`:
 *   baris 1 = isi pesan (tulis \\n untuk baris baru); `footer: …`, `title: …`, `image: https://…`; baris lain = tombol (lihat atas).
 *   Pemisah baris alternatif: " // " (untuk menulis dalam satu baris).
 */
export function parseButtonSpec(input) {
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
      out.text = ln.replace(/\\n/g, "\n");
      first = false;
      continue;
    }
    first = false;
    out.buttons.push(parseButton(ln)); // baris selain isi/footer/title/image = tombol
  }
  return out;
}

/** Kirim pesan tombol lewat ctx.sendCta. Bentuk: sendButtons(ctx, "teks", [tombol…], opts) atau sendButtons(ctx, { text, footer, title, image, buttons, ... }). */
export async function sendButtons(ctx, textOrOpts, items, opts = {}) {
  const o =
    typeof textOrOpts === "object" && textOrOpts !== null
      ? { ...textOrOpts }
      : { text: textOrOpts, buttons: items, ...opts };
  const buttons = normalizeButtons(o.buttons || items || []);
  if (!buttons.length) throw new Error("Minimal satu tombol diperlukan.");
  const { text = "", footer = "", buttons: _b, ...rest } = o;
  const list = buttons.length > 10 ? buttons.slice(0, 10) : buttons;
  return ctx.sendCta(String(text), String(footer), list, rest);
}
