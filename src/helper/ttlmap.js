// Map terbatas: ukuran maksimum (buang yang tertua) + TTL opsional. API sama dengan Map.
// Penyapu hanya hidup saat ada isi (timer di-unref, berhenti saat kosong) → tidak menahan proses & tidak menumpuk memori.
export class TtlMap extends Map {
  constructor({ max = 1000, ttl = 0, sweep = 60e3 } = {}) {
    super();
    this.max = max;
    this.ttl = ttl;
    this.sweepMs = sweep;
    this.exp = new Map();
    this.timer = null;
  }

  alive(k) {
    if (!this.ttl) return true;
    const e = this.exp.get(k);
    if (e !== undefined && e < Date.now()) {
      super.delete(k);
      this.exp.delete(k);
      return false;
    }
    return true;
  }

  get(k) {
    return this.alive(k) ? super.get(k) : undefined;
  }

  has(k) {
    return this.alive(k) && super.has(k);
  }

  set(k, v) {
    if (super.has(k)) super.delete(k); // pindah ke ujung (urutan penyisipan = urutan umur)
    super.set(k, v);
    if (this.ttl) this.exp.set(k, Date.now() + this.ttl);
    while (this.size > this.max) this.delete(this.keys().next().value);
    this.arm();
    return this;
  }

  delete(k) {
    this.exp.delete(k);
    const r = super.delete(k);
    if (!this.size) this.disarm();
    return r;
  }

  clear() {
    super.clear();
    this.exp.clear();
    this.disarm();
  }

  sweep() {
    const now = Date.now();
    for (const [k, e] of this.exp) if (e < now) this.delete(k);
  }

  arm() {
    if (!this.ttl || this.timer) return;
    this.timer = setInterval(() => this.sweep(), this.sweepMs);
    this.timer.unref?.();
  }

  disarm() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }
}

export default TtlMap;
