// Satu pintu layanan latar. Dipanggil sekali dari app.js setelah listener sock.ev terpasang.
import * as state from "@/core/state.js";
import * as serialize from "@/client/serialize.js";
import * as diag from "./diag.js";
import * as health from "./health.js";
import * as msglog from "./msglog.js";
import * as presence from "./presence.js";
import * as vaultdel from "./vaultdel.js";
import * as receipts from "./receipts.js";
import * as lid from "./lid.js";
import * as capsule from "./capsule.js";

const guard = fn => (...a) => {
  try {
    const r = fn(...a);
    if (r?.catch) r.catch(() => {});
  } catch {}
};

export function attachServices(sock) {
  const on = (ev, fn) => sock.ev.on(ev, guard(fn));
  receipts.wrap(sock);
  sock.resolve = jid => lid.resolve(jid, sock);
  on("connection.update", u => diag.diagnose(u));
  on("messages.upsert", ({ messages }) => {
    for (const m of messages ?? []) msglog.logMessage(m);
  });
  on("messages.update", vaultdel.onUpdate);
  on("message-receipt.update", receipts.onReceipt);
  on("presence.update", presence.onPresence);
  // cache metadata grup: buang saat admin/anggota berubah supaya cek admin tidak basi
  const drop = id => {
    if (!id) return;
    for (const k of new Set([id, serialize.decodeJid(id)])) {
      state.app.caches.group?.delete(k);
      state.app.caches.groupMeta?.delete(k);
    }
  };
  on("group-participants.update", u => drop(u?.id));
  on("groups.update", us => (us ?? []).forEach(u => drop(u?.id)));
  health.start();
  capsule.start();
  try {
    for (const [jid] of presence.list()) sock.presenceSubscribe?.(jid);
  } catch {}
}
