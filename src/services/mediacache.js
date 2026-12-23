// Cache media + deteksi duplikat berdasar hash (fileSha256). Cache disk dibatasi (LRU, default 50 MB).
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { TMP } from "@/core/paths.js";
import { TtlMap } from "@/helper/ttlmap.js";

const DIR = path.join(TMP, "mediacache");
const cfg = () => ({ maxMB: 50, dupTtlMin: 60, ...(app.config?.services?.mediaCache ?? {}) });
const seen = new TtlMap({ max: 5000, ttl: 60 * 60e3 }); // "chat|hash" → {sender, at, count}

const b64 = v => (v ? Buffer.from(v).toString("base64") : null);
const safe = h => h.replace(/[^A-Za-z0-9]/g, "").slice(0, 64);

/** Sidik media dari pesan (tanpa mengunduh). */
export function fingerprint(message) {
  let m = message ?? {};
  for (let i = 0; i < 5; i++) m = m.ephemeralMessage?.message ?? m.viewOnceMessage?.message ?? m.viewOnceMessageV2?.message ?? m.documentWithCaptionMessage?.message ?? m;
  for (const k of ["imageMessage", "videoMessage", "audioMessage", "stickerMessage", "documentMessage"])
    if (m[k]?.fileSha256) return { kind: k.replace("Message", ""), hash: b64(m[k].fileSha256), size: Number(m[k].fileLength ?? 0) };
  return null;
}

/** Catat; kembalikan entri sebelumnya bila duplikat di chat yang sama. */
export function track(chat, sender, fp) {
  if (!fp?.hash) return null;
  const k = `${chat}|${fp.hash}`;
  const prev = seen.get(k);
  const ttl = cfg().dupTtlMin * 60e3;
  if (prev && Date.now() - prev.at < ttl) {
    prev.count++;
    return prev;
  }
  seen.set(k, { sender, at: Date.now(), count: 1 });
  return null;
}

export const sha256 = buf => crypto.createHash("sha256").update(buf).digest("hex");

function trim() {
  const max = cfg().maxMB * 1048576;
  let files;
  try {
    files = fs.readdirSync(DIR).map(n => ({ n, s: fs.statSync(path.join(DIR, n)) }));
  } catch {
    return;
  }
  let total = files.reduce((a, f) => a + f.s.size, 0);
  files.sort((a, b) => a.s.atimeMs - b.s.atimeMs);
  while (total > max && files.length) {
    const f = files.shift();
    total -= f.s.size;
    fs.rmSync(path.join(DIR, f.n), { force: true });
  }
}
export function put(hash, buf) {
  if (!hash || !buf?.length || buf.length > cfg().maxMB * 1048576 / 2) return false;
  fs.mkdirSync(DIR, { recursive: true });
  fs.writeFileSync(path.join(DIR, safe(hash)), buf);
  trim();
  return true;
}
export function get(hash) {
  const f = path.join(DIR, safe(hash || ""));
  try {
    const b = fs.readFileSync(f);
    fs.utimesSync(f, new Date(), new Date());
    return b;
  } catch {
    return null;
  }
}
export const usage = () => {
  try {
    const fs2 = fs.readdirSync(DIR);
    return { files: fs2.length, mb: +(fs2.reduce((a, n) => a + fs.statSync(path.join(DIR, n)).size, 0) / 1048576).toFixed(2), maxMB: cfg().maxMB };
  } catch {
    return { files: 0, mb: 0, maxMB: cfg().maxMB };
  }
};
