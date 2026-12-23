// Diagnosa disconnect terstruktur: kode → penyebab → saran. Riwayat 20 terakhir di app.runtime.diag.
const TABLE = {
  401: ["logged_out", "Sesi keluar (logout dari HP / perangkat dihapus).", "Login ulang (pairing). Jangan hapus folder session tanpa yakin."],
  403: ["forbidden", "Akun dibatasi / diblokir sementara.", "Tunggu, jangan kirim massal; cek status akun di HP."],
  405: ["not_allowed", "Versi klien ditolak WhatsApp.", "Perbarui zapo-js ke versi terbaru."],
  408: ["timeout", "Koneksi timeout / jaringan putus.", "Cek internet/VPS; bot menyambung ulang sendiri."],
  411: ["multidevice_mismatch", "Mismatch multi-device.", "Login ulang."],
  428: ["connection_closed", "Koneksi ditutup server.", "Menyambung ulang otomatis."],
  440: ["conflict", "Sesi dipakai di tempat lain (conflict).", "Pastikan hanya satu proses bot memakai sesi ini."],
  500: ["bad_session", "Sesi rusak.", "Cek .sessionhealth; pulihkan dari snapshot manual bila perlu."],
  503: ["unavailable", "Server WhatsApp tidak tersedia.", "Tunggu, otomatis menyambung."],
  515: ["restart_required", "WhatsApp meminta restart (normal setelah pairing).", "Bot menyambung ulang sendiri."]
};
export function diagnose(update) {
  if (update?.connection !== "close") return null;
  const err = update.lastDisconnect?.error;
  const code = err?.output?.statusCode ?? err?.statusCode ?? err?.code ?? null;
  const [kind, cause, fix] = TABLE[code] ?? ["unknown", `Terputus (${err?.message || "tanpa pesan"}).`, "Lihat log; bila berulang cek jaringan & versi zapo-js."];
  const d = { at: Date.now(), code, kind, cause, fix, recoverable: ![401, 411, 500].includes(code) };
  const rt = app.runtime;
  if (rt) {
    rt.diag ||= [];
    rt.diag.push(d);
    if (rt.diag.length > 20) rt.diag.shift();
  }
  console.warn(`[DIAG] ${kind}${code ? ` (${code})` : ""}: ${cause} → ${fix}`);
  return d;
}
export const history = () => app.runtime?.diag ?? [];
