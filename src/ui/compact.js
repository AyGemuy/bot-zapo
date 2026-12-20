// Ringkas pesan RPG/Game ala pesan level up: teks pendek (judul + beberapa baris), satu daftar pilihan.
import { currentStyle } from "@/ui/style.js";
import * as buttonsMod from "@/ui/buttons.js";

const CATEGORIES = new Set(["rpg", "game", "games"]);
const MAX_LINES = 10; // baris isi (di luar judul)
const MAX_SECTIONS = 3;
const LINE_MAX = 80;
const ROWS = 5; // baris daftar pilihan
const FILLER = /^_?(gunakan|pilih|ketik|klik|tekan|silakan|silahkan|tap|ketuk|balas)\b/i;
const BOARD = /```|[⬛⬜🟥🟦🟩🟨🟧🟪🟫]{4,}|(?:[1-9]️⃣\s*){3,}|[┌┬┐├┼┤└┴┘]{2,}|[─━]{6,}/u;

class CompactService {
  constructor() {
    for (const k of ["enabled", "title", "text", "buttons", "cta"]) this[k] = this[k].bind(this);
  }

  /** Aktif bila perintah berkategori RPG/Game, tidak dimatikan di pengaturan atau opsi. */
  enabled(cfg = {}, options = {}) {
    if (options.noCompact || cfg.compact === false) return false;
    const cat = String(currentStyle().category || "").toLowerCase();
    return CATEGORIES.has(cat);
  }

  /** "M I N I N G" → "Mining", "L E V E L  U P" → "Level Up" (judul bersela huruf). */
  title(s) {
    const t = String(s).trim();
    if (!/^(?:\S ){2,}\S(?:\s{2,}(?:\S ){0,}\S)*$/u.test(t)) return t;
    return t
      .split(/\s{2,}/)
      .map(w => w.replace(/ /g, ""))
      .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
      .join(" ");
  }

  clip(s) {
    const a = [...s];
    return a.length > LINE_MAX ? a.slice(0, LINE_MAX - 1).join("").trimEnd() + "…" : s;
  }

  /** Padatkan isi pesan. Papan permainan / kode / teks pendek dibiarkan. */
  text(body) {
    const src = String(body ?? "");
    const lines0 = src.split("\n");
    if (BOARD.test(src) || lines0.filter(l => l.trim()).length <= 6) return src;
    // pecah per bagian: judul "–  *T I T L E*"
    const secs = [];
    let cur = { head: "", lines: [] };
    const intro = [];
    for (const raw of lines0) {
      const l = raw.replace(/\s+$/, "");
      const h = l.match(/^[–—-]\s+\*(.+?)\*\s*$/);
      if (h) {
        if (cur.lines.length || cur.head) secs.push(cur);
        cur = { head: this.title(h[1]), lines: [] };
        continue;
      }
      if (!l.trim()) continue;
      // sapaan / kalimat pengantar sebelum bagian pertama
      if (!secs.length && !cur.head && !/^[┌│└├]/.test(l)) {
        intro.push(l);
        continue;
      }
      let t = l.replace(/^[┌│└├]\s+◦\s+/, "").replace(/^[┌│└├]\s+/, "").trim();
      const isKV = /^\*[^*]+\*\s*:/.test(t) || /^[^:]{1,24}:\s+\S/.test(t);
      if (!isKV && !/^[•·▪▫-]\s/.test(t) && /^[┌│└├]/.test(l)) t = `• ${t}`;
      if (FILLER.test(t.replace(/^[•\s]+/, ""))) continue;
      if (/^\*?(player|pemain|user)\*?\s*:/i.test(t)) continue; // sudah ada mention di pesan
      cur.lines.push(t);
    }
    if (cur.lines.length || cur.head) secs.push(cur);
    if (!secs.length) return src;
    const out = [];
    // pengantar: hanya jika bukan sapaan/penutup panjang (pertahankan satu kalimat inti)
    const keepIntro = intro.filter(l => !/^hi\b/i.test(l) && !FILLER.test(l) && !/^(berikut|inilah|ini adalah)\b/i.test(l));
    if (keepIntro.length) out.push(this.clip(keepIntro[0]));
    let left = MAX_LINES;
    secs.slice(0, MAX_SECTIONS).forEach((s, i) => {
      if (left <= 0) return;
      const block = [];
      if (s.head && (secs.length > 1 || out.length)) block.push(`*${s.head}*`);
      const take = s.lines.slice(0, left);
      block.push(...take.map(x => this.clip(x)));
      if (s.lines.length > take.length) block.push(`_+${s.lines.length - take.length} lainnya_`);
      left -= take.length;
      out.push(block.join("\n"));
    });
    return out.filter(Boolean).join("\n\n");
  }

  /** Semua tombol balasan masuk satu daftar (maks ROWS baris), maks satu tombol tautan. */
  buttons(list) {
    const tidy = buttonsMod.tidyButtons(list, { fold: true });
    let cta = 0;
    const res = [];
    for (const b of tidy) {
      if (b?.name === "single_select") {
        try {
          const p = JSON.parse(b.buttonParamsJson);
          let left = ROWS;
          p.sections = (p.sections || [])
            .map(s => ({ ...s, rows: (s.rows || []).slice(0, Math.max(left, 0)).map(r => ({ ...r, description: "" })) }))
            .map(s => ((left -= s.rows.length), s))
            .filter(s => s.rows.length);
          res.push({ ...b, buttonParamsJson: JSON.stringify(p) });
          continue;
        } catch {}
      }
      if (b?.name?.startsWith?.("cta_") && ++cta > 1) continue;
      res.push(b);
    }
    return res;
  }

  /** Terapkan ke argumen sendCta; mengembalikan { body, buttons, options }. */
  cta(body, buttons, options = {}) {
    const opts = { ...options };
    if (opts.params?.bottom_sheet) {
      const { bottom_sheet: _b, ...rest } = opts.params;
      opts.params = Object.keys(rest).length ? rest : undefined;
      if (!opts.params) delete opts.params;
    }
    return { body: this.text(body), buttons: Array.isArray(buttons) ? this.buttons(buttons) : buttons, options: opts };
  }
}

const compactService = new CompactService();
const compactCta = compactService.cta;
const compactEnabled = compactService.enabled;
const compactText = compactService.text;

export { compactCta, compactEnabled, compactText };
export { compactService };
