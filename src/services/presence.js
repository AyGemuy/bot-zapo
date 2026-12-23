// presenceDiary: catat jam aktif kontak whitelist (online/available) → histogram jam & hari, prediksi jam aktif.
// Hanya JID yang ditambahkan lewat .diary add. Data: app.db.presenceDiary[jid] = {h:[24], d:[7], n, last, name}
import { saveDB } from "@/helper/utils/util.js";

const store = () => (app.db.presenceDiary ||= {});
const norm = j => String(j || "").split(":")[0].replace(/@c\.us$/, "@s.whatsapp.net");
const wib = ts => new Date(ts + 8 * 3600e3); // Asia/Makassar (UTC+8)
let dirty = null;

export function add(jid, sock = app.runtime?.sock) {
  jid = norm(jid);
  const s = store();
  s[jid] ||= { h: Array(24).fill(0), d: Array(7).fill(0), n: 0, last: 0, since: Date.now() };
  saveDB();
  try {
    sock?.presenceSubscribe?.(jid);
  } catch {}
  return s[jid];
}
export const remove = jid => {
  const ok = delete store()[norm(jid)];
  saveDB();
  return ok;
};
export const list = () => Object.entries(store());
export const get = jid => store()[norm(jid)];

export function onPresence({ id, presences } = {}) {
  const s = store();
  for (const [raw, p] of Object.entries(presences ?? {})) {
    const jid = norm(raw.includes("@") ? raw : id);
    const e = s[jid];
    if (!e || !/^(available|composing|recording)$/.test(p?.lastKnownPresence ?? "")) continue;
    const now = Date.now();
    if (now - e.last < 10 * 60e3) continue; // 1 sampel / 10 menit
    const t = wib(now);
    e.h[t.getUTCHours()]++;
    e.d[t.getUTCDay()]++;
    e.n++;
    e.last = now;
    clearTimeout(dirty);
    dirty = setTimeout(saveDB, 30e3);
    dirty.unref?.();
  }
}

/** Jam-jam paling aktif (3 teratas, berurutan) + rentang. */
export function predict(e) {
  if (!e || e.n < 5) return null;
  const top = e.h.map((v, h) => ({ h, v })).sort((a, b) => b.v - a.v).slice(0, 3).filter(x => x.v > 0).map(x => x.h).sort((a, b) => a - b);
  const days = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
  const bd = e.d.indexOf(Math.max(...e.d));
  return { hours: top, day: days[bd], conf: Math.min(100, Math.round((e.n / 60) * 100)) };
}
