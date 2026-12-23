// Resolver LID↔PN satu pintu: cache + dedup permintaan yang sedang berjalan; delegasi ke serialize.lidToPn.
import { TtlMap } from "@/helper/ttlmap.js";
import * as serialize from "@/client/serialize.js";

const cache = new TtlMap({ max: 5000, ttl: 6 * 3600e3 });
const inflight = new Map();

export async function resolve(jid, sock = app.runtime?.sock) {
  if (!jid || !String(jid).endsWith("@lid")) return jid;
  const hit = cache.get(jid);
  if (hit) return hit;
  if (inflight.has(jid)) return inflight.get(jid);
  const p = (async () => {
    try {
      const pn = await serialize.lidToPn(jid, sock, null, []);
      if (pn && !String(pn).endsWith("@lid")) cache.set(jid, pn);
      return pn || jid;
    } catch {
      return jid;
    } finally {
      inflight.delete(jid);
    }
  })();
  inflight.set(jid, p);
  return p;
}
export const size = () => cache.size;
