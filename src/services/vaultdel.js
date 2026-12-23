// Anti-delete vault: simpan salinan pesan yang dihapus pengirim (dari store pesan) → .deleted. Dibatasi 200 entri.
import { saveDB } from "@/helper/utils/util.js";
import * as vault from "@/db/vault.js";

const MAX = 200;
export const list = () => (app.db.deletedVault ||= []);

export function onUpdate(updates) {
  for (const u of updates ?? []) {
    const up = u?.update ?? {};
    const revoked = up.message === null || up.protocolMessage?.type === 0 || up.messageStubType === 1 || up.messageStubType === "REVOKE";
    const key = u?.key;
    if (!revoked || !key?.id || key.fromMe) continue;
    const m = vault.getMessage?.(key.id);
    if (!m) continue;
    const v = list();
    if (v.some(x => x.id === key.id)) continue;
    v.push({
      id: key.id,
      chat: key.remoteJid,
      sender: m.sender || key.participant || key.remoteJid,
      name: m.pushName ?? null,
      text: m.text || "",
      type: m.type || "text",
      sentAt: m.ts ? m.ts * (m.ts < 1e12 ? 1e3 : 1) : null,
      at: Date.now()
    });
    while (v.length > MAX) v.shift();
    saveDB();
  }
}
