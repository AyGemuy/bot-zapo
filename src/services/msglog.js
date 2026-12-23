// autoLogMessages: catat pesan ke DATA/logs/messages.txt, diputar saat > 5 MB (satu berkas .1). Dibaca panel bot (/api/msglog).
import fs from "node:fs";
import path from "node:path";
import { DATA } from "@/core/paths.js";

const FILE = path.join(DATA, "logs", "messages.txt");
const cfg = () => ({ enabled: true, maxMB: 5, ...(app.config?.services?.autoLogMessages ?? {}) });
let size = null;

export function write(line) {
  const c = cfg();
  if (!c.enabled) return;
  try {
    fs.mkdirSync(path.dirname(FILE), { recursive: true });
    if (size === null) size = fs.existsSync(FILE) ? fs.statSync(FILE).size : 0;
    const data = `${line}\n`;
    if (size + data.length > c.maxMB * 1048576) {
      fs.renameSync(FILE, `${FILE}.1`);
      size = 0;
    }
    fs.appendFileSync(FILE, data);
    size += data.length;
  } catch {}
}
export function logMessage(m) {
  if (!m?.key || !m.message) return;
  const t = textOf(m.message);
  const kind = Object.keys(m.message).find(k => k !== "messageContextInfo")?.replace("Message", "") ?? "?";
  const ts = new Date((Number(m.messageTimestamp) || Date.now() / 1e3) * 1e3).toISOString();
  const who = (m.key.participant || m.key.remoteJid || "").split("@")[0];
  const chat = (m.key.remoteJid || "").split("@")[0];
  write(`${ts} ${m.key.fromMe ? "OUT" : "IN "} ${chat}${who !== chat ? `/${who}` : ""} [${kind}] ${t.replace(/\s+/g, " ").slice(0, 300)}`);
}
function textOf(m) {
  return m.conversation ?? m.extendedTextMessage?.text ?? m.imageMessage?.caption ?? m.videoMessage?.caption ?? m.documentMessage?.caption ?? "";
}
export function tail({ lines = 300, q = "" } = {}) {
  try {
    const s = fs.readFileSync(FILE, "utf8").split("\n").filter(Boolean);
    const f = q ? s.filter(l => l.toLowerCase().includes(String(q).toLowerCase())) : s;
    return { lines: f.slice(-Math.min(lines, 2000)), total: s.length, bytes: fs.statSync(FILE).size };
  } catch {
    return { lines: [], total: 0, bytes: 0 };
  }
}
export function clear() {
  try {
    fs.rmSync(FILE, { force: true });
    fs.rmSync(`${FILE}.1`, { force: true });
    size = 0;
  } catch {}
}
export const file = FILE;
