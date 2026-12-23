// Rate-limit per JID: token bucket. Pemilik dikecualikan. Pemberitahuan maksimal 1x / 30 detik per JID.
import { TtlMap } from "@/helper/ttlmap.js";

const buckets = new TtlMap({ max: 20000, ttl: 10 * 60e3 });
const noticed = new TtlMap({ max: 20000, ttl: 30e3 });
const cfg = () => ({ enabled: true, burst: 8, perSec: 0.5, ...(app.config?.services?.rateLimit ?? {}) });

/** @returns {{ok:boolean, notify:boolean, wait:number}} */
export function take(jid, isOwner = false) {
  const c = cfg();
  if (!c.enabled || isOwner || !jid) return { ok: true, notify: false, wait: 0 };
  const now = Date.now();
  const b = buckets.get(jid) ?? { t: c.burst, at: now };
  b.t = Math.min(c.burst, b.t + ((now - b.at) / 1e3) * c.perSec);
  b.at = now;
  if (b.t >= 1) {
    b.t -= 1;
    buckets.set(jid, b);
    return { ok: true, notify: false, wait: 0 };
  }
  buckets.set(jid, b);
  const notify = !noticed.has(jid);
  if (notify) noticed.set(jid, 1);
  return { ok: false, notify, wait: Math.ceil((1 - b.t) / c.perSec) };
}
export const stats = () => ({ tracked: buckets.size, ...cfg() });
