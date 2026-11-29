// Uji stickeraudio: video langsung jadi stiker bersuara; video bisu jatuh ke sesi; --mute.
import fs from "fs"; import os from "os"; import path from "path"; import { execFileSync } from "child_process";
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "sa-"));
const ff = (...a) => execFileSync("ffmpeg", ["-loglevel", "error", "-y", ...a]);
ff("-f", "lavfi", "-i", "testsrc=d=2:s=160x120:r=10", "-f", "lavfi", "-i", "sine=f=440:d=2", "-shortest", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-c:a", "aac", tmp + "/a.mp4");
ff("-f", "lavfi", "-i", "testsrc=d=2:s=160x120:r=10", "-c:v", "libx264", "-pix_fmt", "yuv420p", tmp + "/m.mp4");
const plug = (await import(new URL("../plugins/sticker/stickeraudio.js", import.meta.url))).default;
let pass = 0, fail = 0; const ok = (c, n) => { c ? (pass++, console.log("  ✓", n)) : (fail++, console.log("  ✗", n)); };
const withAudio = fs.readFileSync(tmp + "/a.mp4"), mute = fs.readFileSync(tmp + "/m.mp4");
const mk = buf => {
  const out = { sends: 0, uploads: [], replies: [] };
  const sock = { user: { id: "6280@s.whatsapp.net" }, client: { message: { upload: async (b, o) => { out.uploads.push(o.type); return { url: "https://x/" + o.type, directPath: "/d", mediaKey: Buffer.alloc(32, 1), fileSha256: Buffer.alloc(32, 2), fileEncSha256: Buffer.alloc(32, 3), fileLength: b.length }; }, send: async () => { out.sends++; } } }, sendMessage: async () => ({}) };
  const q = { message: { videoMessage: { mimetype: "video/mp4", seconds: 2 } }, key: { id: "Q" }, download: async () => buf };
  const ctx = { chat: "1@g.us", sender: "2@s.whatsapp.net", quoted: q, query: "", prefix: ".", cmd: "sa", react: async () => {}, reply: async t => { out.replies.push(t); } };
  return { sock, ctx, out, msg: { key: { remoteJid: "1@g.us", id: "M" }, message: { extendedTextMessage: { text: ".sa" } } } };
};
let t = mk(withAudio); await plug.execute(t.sock, t.ctx, t.msg);
ok(t.out.sends === 1 && t.out.uploads.includes("sticker") && t.out.uploads.includes("ptt") && !t.out.replies.some(r => /gagal/i.test(r)), "video bersuara → langsung terkirim (tanpa reply audio)");
t = mk(mute); await plug.execute(t.sock, t.ctx, t.msg);
ok(t.out.sends === 0 && t.out.replies.some(r => /tersimpan/.test(r)), "video tanpa suara → simpan sesi, minta audio");
t = mk(withAudio); t.ctx.query = "--mute"; t.ctx.sender = "3@s.whatsapp.net"; await plug.execute(t.sock, t.ctx, t.msg);
ok(t.out.sends === 0 && t.out.replies.some(r => /tersimpan/.test(r)), "--mute → simpan sesi walau ada suara");
console.log(`\nHASIL: ${pass} lulus, ${fail} gagal`); process.exit(fail ? 1 : 0);
