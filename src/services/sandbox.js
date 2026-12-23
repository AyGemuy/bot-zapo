// Sandbox handler: error/crash plugin tidak boleh menjatuhkan bot atau perintah lain.
// Plugin yang crash berulang (default 5x / 60 dtk) dinonaktifkan sementara (5 menit).
import { TtlMap } from "@/helper/ttlmap.js";

const rec = new Map(); // file → {errs:[ts], off:until, last, total}
const cfg = () => ({ enabled: true, maxCrash: 5, windowMs: 60e3, coolMs: 5 * 60e3, ...(app.config?.services?.sandbox ?? {}) });
const R = file => rec.get(file) ?? rec.set(file, { errs: [], off: 0, last: "", total: 0 }).get(file);

function note(file, e) {
  const c = cfg(), r = R(file), now = Date.now();
  r.total++;
  r.last = String(e?.message || e).slice(0, 160);
  r.errs = r.errs.filter(t => now - t < c.windowMs).concat(now);
  if (r.errs.length >= c.maxCrash) {
    r.off = now + c.coolMs;
    r.errs = [];
    console.error(`[SANDBOX] ${file} dinonaktifkan ${Math.round(c.coolMs / 6e4)} menit (crash berulang): ${r.last}`);
  }
}
const disabled = file => (rec.get(file)?.off ?? 0) > Date.now();

/** Bungkus execute/before milik satu perintah. Tanda tangan fungsi tidak berubah. */
export function wrapCmd(cmd, file) {
  if (!cfg().enabled || cmd.__sandboxed) return cmd;
  Object.defineProperty(cmd, "__sandboxed", { value: true });
  if (typeof cmd.execute === "function") {
    const ex = cmd.execute;
    cmd.execute = async function (...a) {
      if (disabled(file)) {
        a[0]?.ctx?.reply?.("Fitur ini dinonaktifkan sementara karena error berulang. Coba lagi beberapa menit.");
        return;
      }
      try {
        return await ex.apply(this, a);
      } catch (e) {
        note(file, e);
        throw e; // handler tetap melaporkan ke pengguna seperti biasa
      }
    };
  }
  if (typeof cmd.before === "function") {
    const bf = cmd.before;
    cmd.before = async function (...a) {
      if (disabled(file)) return false;
      try {
        return await bf.apply(this, a);
      } catch (e) {
        note(file, e);
        return false;
      }
    };
  }
  return cmd;
}
export const report = () =>
  [...rec.entries()].map(([file, r]) => ({ file, total: r.total, off: r.off > Date.now() ? r.off : 0, last: r.last })).sort((a, b) => b.total - a.total);
export const reset = file => (file ? rec.delete(file) : rec.clear());
