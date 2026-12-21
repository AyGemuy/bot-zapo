// Bind metode instance secara malas: salinan bound baru dibuat saat metode pertama kali diakses,
// bukan semuanya di constructor → metode yang tak terpakai tidak memakan memori. Tanda tangan publik tidak berubah.
export function autobind(inst, keys) {
  const proto = Object.getPrototypeOf(inst);
  for (const k of keys) {
    const d = Object.getOwnPropertyDescriptor(proto, k);
    if (!d || typeof d.value !== "function") continue; // sudah getter / bukan metode
    Object.defineProperty(proto, k, {
      configurable: true,
      get() {
        const f = d.value.bind(this);
        Object.defineProperty(this, k, { value: f, configurable: true, writable: true });
        return f;
      },
      set(v) {
        Object.defineProperty(this, k, { value: v, configurable: true, writable: true });
      }
    });
  }
}
export default autobind;
