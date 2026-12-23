// Time capsule: pesan terjadwal lokal (disimpan di app.db.capsules, dicek tiap 30 dtk; tahan restart).
import { saveDB } from "@/helper/utils/util.js";

export const all = () => (app.db.capsules ||= []);
let timer = null;

export async function tick(sock = app.runtime?.sock) {
  if (!sock || app.runtime?.connection?.status !== "open") return;
  const now = Date.now(), list = all();
  let ch = false;
  for (const c of list.filter(x => x.due <= now && !x.sent)) {
    c.sent = true;
    ch = true;
    try {
      const head = `📦 *Time Capsule* dari @${c.by.split("@")[0]}\n_(ditulis ${new Date(c.at + 7 * 3600e3).toISOString().slice(0, 16).replace("T", " ")} WIB)_\n\n`;
      await sock.sendMessage(c.chat, { text: head + c.text, mentions: [c.by] });
    } catch (e) {
      c.sent = false;
      c.fail = (c.fail || 0) + 1;
      if (c.fail >= 3) c.sent = true; // menyerah
    }
  }
  // buang yang terkirim > 7 hari
  const keep = list.filter(x => !x.sent || now - x.due < 7 * 864e5);
  if (keep.length !== list.length) {
    app.db.capsules = keep;
    ch = true;
  }
  if (ch) saveDB();
}
export function start() {
  if (timer) return;
  timer = setInterval(() => tick().catch(() => {}), 30e3);
  timer.unref?.();
}
