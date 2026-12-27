// Identitas bot (nama, footer, watermark, author) dan pesan standar (config.msg) dari SATU sumber.
// Dashboard › Profil mengubah nama/footer → semua turunan (judul, watermark, footer tombol) ikut berubah.
import { app } from "@/core/state.js";

/* ---------- seberapa banyak merek tampil di pesan (bawaan: minimal) ---------- */
// footer   : footer bermerek ("nama • …") di pesan tombol. Footer berisi petunjuk milik fitur tidak disentuh.
// title    : judul + subjudul bermerek otomatis di header pesan tombol ("– nama • assistant" / "Bot Assistant").
// forwarded: label "Diteruskan" + nama saluran bot di setiap balasan.
const BRAND_DEFAULTS = Object.freeze({ footer: true, title: false, forwarded: false });

const FORWARD_KEYS = ["isForwarded", "forwardingScore", "forwardedNewsletterMessageInfo"];

// "Wudysoft • Armory" (nama lama) / "bot-zapo • Shop" yang ditulis keras di plugin → mengikuti nama bot saat ini (kapitalisasi seragam).
const LEGACY = /^(\s*[–-]\s*)?(?:wudysoft|bot-zapo)(?=\s*[•·|]|\s*$)/i;

/* ---------- pesan standar bot (dapat diubah lewat app.config.msg) ---------- */
// Judul "–  *H U R U F  B E R S P A S I*" sengaja dipertahankan: pola itu ikut tema aktif.
const MSG_DEFAULTS = {
  wait: "⏳ _Sedang diproses, mohon tunggu…_",
  success: "✅ Permintaan berhasil diproses.",
  owner: "–  *A C C E S S  D E N I E D*\n\nPerintah ini khusus *Owner Bot*.",
  premium:
    "–  *P R E M I U M  O N L Y*\n\nFitur ini khusus pengguna *Premium*.\n_Info upgrade: ```{prefix}owner```_",
  group: "–  *G R O U P  O N L Y*\n\nPerintah ini hanya bisa dipakai di *grup*.",
  private: "–  *P R I V A T E  C H A T*\n\nPerintah ini hanya bisa dipakai di *chat pribadi*.",
  admin: "–  *A D M I N  O N L Y*\n\nPerintah ini khusus *admin grup*.",
  botAdmin:
    "–  *B O T  N O T  A D M I N*\n\nJadikan bot *admin grup* dulu agar fitur ini bisa dipakai.",
  unreg:
    "–  *U N R E G I S T E R E D*\n\nKamu belum terdaftar.\nDaftar dulu: ```{prefix}register <nama>```",
  limit:
    "–  *O U T  O F  L I M I T*\n\nLimit harian kamu habis.\n_Reset otomatis setiap pukul 00.00 WIB._",
  nsfw: "–  *N S F W  D I S A B L E D*\n\nMode NSFW (+18) belum aktif di grup ini.\n_Minta admin grup untuk mengaktifkannya._",
  banned:
    "–  *B A N N E D*\n\nAkses kamu ditangguhkan.\n\n┌  ◦  *Alasan* : {reason}\n└  ◦  *Banding* : hubungi owner",
  maintenance:
    "–  *M A I N T E N A N C E*\n\nSistem sedang dalam pemeliharaan.\n_Coba lagi beberapa saat lagi._",
  error: "–  *E R R O R*\n\nTerjadi kesalahan saat memproses perintah.\n_Coba lagi sebentar lagi._",
  invalid: "–  *E R R O R*\n\nPlugin *{cmd}* tidak valid."
};

/** Identitas & pesan standar bot (instance tunggal `brand`; fungsi bernama diekspor sebagai alias). */
class Brand {
  cfg() {
    return app.config ?? {};
  }

  brandName() {
    return String(this.cfg().name || "Bot").trim() || "Bot";
  }

  brandFooter(sub) {
    if (sub) return `${this.brandName()} • ${sub}`;
    return this.cfg().footer || `${this.brandName()} • Multi-Device`;
  }

  brandSettings() {
    return { ...BRAND_DEFAULTS, ...(app.db?.custom?.brandOpts ?? {}) };
  }

  /** Buang penanda "diteruskan dari saluran" dari contextInfo kecuali owner mengaktifkannya. */
  stripBrand(ci) {
    if (!ci || typeof ci !== "object" || Array.isArray(ci) || this.brandSettings().forwarded) return ci;
    if (!FORWARD_KEYS.some(k => k in ci)) return ci;
    const out = { ...ci };
    for (const k of FORWARD_KEYS) delete out[k];
    return out;
  }

  esc(x) {
    return x.replaceAll(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  isBrandFooter(f) {
    if (typeof f !== "string" || !f.trim()) return false;
    const t = f.trim();
    const c = this.cfg();
    if ([c.footer, c.utils?.footer, c.watermark].some(x => x && x.trim() === t)) return true;
    return LEGACY.test(t) || new RegExp(`^[–-]?\\s*${this.esc(this.brandName())}\\s*(?:[•·|]|$)`, "i").test(t);
  }

  /** Baris watermark/footer bermerek (boleh berformat WA atau huruf kapital kecil). */
  isWmLine(line) {
    const t = String(line ?? "").replace(/[*_~`>\u2063\u2064]/g, "").trim();
    if (!t || t.length > 60) return false;
    if (this.isBrandFooter(t)) return true;
    if (!t.startsWith("©")) return false;
    const plain = t.normalize("NFKC").toLowerCase();
    const small = "ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ";
    const ascii = [...plain].map(c => (c === "ғ" ? "f" : c === "s" ? "s" : small.includes(c) ? String.fromCharCode(97 + small.indexOf(c)) : c)).join("");
    return ascii.includes(this.brandName().toLowerCase());
  }

  /**
   * Maksimal satu watermark di akhir pesan. `footer` = footer pesan tombol: bila sudah bermerek,
   * watermark di badan dibuang seluruhnya.
   */
  dedupeWm(text, footer) {
    if (typeof text !== "string" || !text) return text;
    const lines = text.split("\n");
    const found = [];
    let end = lines.length;
    while (end > 0) {
      const line = lines[end - 1];
      if (this.isWmLine(line)) found.unshift(line.replace(/[\u2063\u2064]/g, ""));
      else if (line.replace(/[\s\u2063\u2064]/g, "")) break;
      end--;
    }
    if (!found.length) return text;
    const drop = (footer && this.isBrandFooter(footer)) || !this.brandSettings().footer;
    if (!drop && found.length === 1) return text;
    const head = lines.slice(0, end).join("\n").trimEnd();
    if (!head) return text;
    const marks = [...new Set(text.match(/[\u2063\u2064]/g) ?? [])].join("");
    return (drop ? head : `${head}\n\n${found[0].replace(/wudysoft/gi, this.brandName())}`) + marks;
  }

  normFooter(f) {
    if (typeof f !== "string" || !f) return f;
    if (!this.brandSettings().footer && this.isBrandFooter(f)) return "";
    const name = this.brandName();
    return f.replace(LEGACY, (_, dash = "") => `${dash}${name}`);
  }

  /** Turunkan field config lain dari profil dashboard (nama/footer). */
  applyBrand(profile = {}) {
    const c = this.cfg();
    if (!Object.keys(c).length) return;
    if (profile.name) {
      c.watermark = `© ${profile.name}`;
      (c.utils ||= {}).title = `– ${profile.name} • assistant`;
      (c.sticker ||= {}).packname = profile.name;
    }
    if (profile.footer) (c.utils ||= {}).footer = profile.footer;
  }

  /** Ambil pesan standar: config.msg[key] bila diisi, jika tidak bawaan. Placeholder: {prefix} {reason} {cmd} {user}. */
  botMsg(key, vars = {}) {
    const raw = this.cfg().msg?.[key];
    const t = typeof raw === "string" && raw.trim() ? raw : (MSG_DEFAULTS[key] ?? "");
    return t.replaceAll(/\{(\w+)\}/g, (m, k) =>
      vars[k] != null ? String(vars[k]) : k === "prefix" ? "." : m
    );
  }
}

const brand = new Brand();
const brandName = (...a) => brand.brandName(...a);
const brandFooter = (...a) => brand.brandFooter(...a);
const dedupeWm = (...a) => brand.dedupeWm(...a);
const brandSettings = (...a) => brand.brandSettings(...a);
const stripBrand = (...a) => brand.stripBrand(...a);
const isBrandFooter = (...a) => brand.isBrandFooter(...a);
const normFooter = (...a) => brand.normFooter(...a);
const applyBrand = (...a) => brand.applyBrand(...a);
const botMsg = (...a) => brand.botMsg(...a);

export {
  brand,
  Brand,
  brandName,
  brandFooter,
  dedupeWm,
  BRAND_DEFAULTS,
  brandSettings,
  stripBrand,
  isBrandFooter,
  normFooter,
  applyBrand,
  MSG_DEFAULTS,
  botMsg
};
