// Receipt tracker + undo send. Membungkus sock.sendMessage:
//  - mencatat pesan keluar; bila (chat pribadi, teks) tidak ada receipt dalam `retryAfterMs`, kirim ulang SEKALI
//  - menyimpan pesan terakhir per chat → .undo (tarik pesan bot dalam 10 detik)
import { TtlMap } from "@/helper/ttlmap.js";

const cfg = () => ({ retry: false, retryAfterMs: 60e3, undoMs: 10e3, ...(app.config?.services?.receipts ?? {}) });
const pending = new TtlMap({ max: 500, ttl: 10 * 60e3 });
const lastSent = new TtlMap({ max: 2000, ttl: 5 * 60e3 }); // chat → [{key, at}]
let timer = null;
const stat = { sent: 0, acked: 0, retried: 0 };

export function wrap(sock) {
  if (sock.__receiptWrapped || typeof sock.sendMessage !== "function") return;
  sock.__receiptWrapped = true;
  const orig = sock.sendMessage.bind(sock);
  sock.sendMessage = async (jid, content, opts) => {
    const res = await orig(jid, content, opts);
    try {
      const key = res?.key;
      if (key?.id && content && !content.delete && !content.react && !content.edit && !opts?._retry) {
        stat.sent++;
        const arr = lastSent.get(jid) ?? [];
        arr.push({ key, at: Date.now() });
        lastSent.set(jid, arr.slice(-5));
        if (cfg().retry && typeof content.text === "string" && !String(jid).endsWith("@g.us") && !String(jid).includes("@broadcast") && !String(jid).includes("status"))
          pending.set(key.id, { jid, content, opts, at: Date.now() });
      }
    } catch {}
    return res;
  };
  sock.__sendRaw = orig;
  if (!timer) {
    timer = setInterval(() => sweep(sock), 15e3);
    timer.unref?.();
  }
}

export function onReceipt(list) {
  for (const r of list ?? []) {
    const id = r?.key?.id;
    if (id && pending.delete(id)) stat.acked++;
  }
}

async function sweep(sock) {
  const c = cfg(), now = Date.now();
  for (const [id, p] of [...pending.entries()]) {
    if (now - p.at < c.retryAfterMs) continue;
    pending.delete(id);
    if (app.runtime?.connection?.status !== "open") continue;
    try {
      stat.retried++;
      await sock.__sendRaw(p.jid, p.content, { ...(p.opts ?? {}), _retry: true });
    } catch {}
  }
}

/** Tarik pesan terakhir bot di chat jika masih dalam jendela undo. */
export async function undo(sock, chat) {
  const arr = lastSent.get(chat) ?? [];
  const last = arr[arr.length - 1];
  if (!last) return { ok: false, why: "Tidak ada pesan bot yang bisa ditarik." };
  if (Date.now() - last.at > cfg().undoMs) return { ok: false, why: `Lewat ${cfg().undoMs / 1e3} detik, tidak bisa ditarik.` };
  arr.pop();
  await (sock.__sendRaw ?? sock.sendMessage)(chat, { delete: last.key });
  pending.delete(last.key.id);
  return { ok: true };
}
export const stats = () => ({ ...stat, pending: pending.size });
