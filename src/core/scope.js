// Cakupan async per pesan masuk: mencatat pesan terakhir yang DIKIRIM bot selama pemrosesan satu pesan
// (termasuk callback setTimeout yang dibuat di dalamnya). Dipakai game agar pesan timeout me-reply pesan gamenya.
import { AsyncLocalStorage } from "node:async_hooks";

const als = new AsyncLocalStorage();

/** Jalankan fn dalam cakupan baru. */
const runScoped = fn => als.run({ lastSent: null }, fn);

/** Catat pesan keluar { key, message } (dipanggil dari lapisan kirim). Pesan protokol/edit diabaikan. */
function noteSent(m) {
  const s = als.getStore();
  if (!s || !m?.key?.id) return;
  const b = m.message ?? {};
  if (b.protocolMessage || b.reactionMessage || b.botForwardedMessage?.message?.protocolMessage)
    return;
  s.lastSent = m;
}

/** Pesan terakhir yang dikirim bot dalam cakupan ini (atau null) — untuk `quoted:` pada pesan susulan/timeout. */
const lastSent = () => als.getStore()?.lastSent ?? null;

export { runScoped, noteSent, lastSent };
