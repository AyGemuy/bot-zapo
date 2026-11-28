// Uji server web: auth, CSRF, SSE live log, QR, endpoint data, dan keamanan dasar.
import fs from "fs"; import os from "os"; import path from "path"; import http from "http";
const work = fs.mkdtempSync(path.join(os.tmpdir(), "zapo-web-"));
process.chdir(work);
process.env.WEB_TOKEN = "token-uji-1234567890"; process.env.PORT = String(30000 + Math.floor(Math.random() * 20000));
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const { app } = await import(`${root}/core/state.js`);
const { installLogCapture } = await import(`${root}/core/logger.js`);
const { startWebServer, stopWebServer } = await import(`${root}/server/index.js`);
installLogCapture();
app.config = { name: "UjiBot", version: "9.9", owner: ["6281234567890"], anticall: true, cooldown: 3, web: {} };
app.db = { user: { "6285550001111@s.whatsapp.net": { name: "<b>Alice</b>", exp: 50, level: 2, premium: { status: true } }, "6285550002222@s.whatsapp.net": { name: "Bob", exp: 10 } }, group: { "1203@g.us": { name: "Grup A", antilink: true } } };
const pingCmd = { name: "ping", aliases: ["p"], category: "General", description: "uji", limit: true };
app.runtime.loader = { commandMap: new Map([["ping", pingCmd], ["p", pingCmd]]) }; // nama & alias menunjuk objek yang sama (seperti loader asli)
app.runtime.pairing.registered = false; app.runtime.pairing.qr = "2@abc,def,ghi,jkl"; app.runtime.pairing.qrAt = Date.now();
app.runtime.connection = { status: "connecting", since: Date.now(), reason: null, code: null };

await startWebServer();
const base = `http://127.0.0.1:${process.env.PORT}`;
let pass = 0, fail = 0;
const ok = (c, n) => { c ? (pass++, console.log("  ✓", n)) : (fail++, console.log("  ✗", n)); };
const call = async (p, { method = "GET", body, cookie, headers = {}, redirect = "manual" } = {}) => {
  const r = await fetch(base + p, { method, redirect, headers: { ...(body ? { "Content-Type": "application/json" } : {}), ...(cookie ? { Cookie: cookie } : {}), ...headers }, body: body ? JSON.stringify(body) : undefined });
  const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch {}
  return { status: r.status, headers: r.headers, text: t, json: j };
};

console.log("== keamanan ==");
ok((await call("/health")).json?.ok === true, "/health publik");
const r1 = await call("/"); ok(r1.status === 302 && r1.headers.get("location") === "/login", "halaman tanpa login → redirect /login");
ok((await call("/api/status")).status === 401, "API tanpa login → 401");
ok((await call("/login")).status === 200, "/login dapat diakses");
const bad = await call("/api/login", { method: "POST", body: { token: "salah" } }); ok(bad.status === 401, "token salah → 401");
const good = await call("/api/login", { method: "POST", body: { token: process.env.WEB_TOKEN } });
const cookie = (good.headers.get("set-cookie") || "").split(";")[0];
ok(good.status === 200 && /wb_session=/.test(cookie) && /HttpOnly/i.test(good.headers.get("set-cookie")) && /SameSite=Strict/i.test(good.headers.get("set-cookie")), "login benar → cookie HttpOnly + SameSite=Strict");
ok(!cookie.includes(process.env.WEB_TOKEN), "cookie tidak berisi token mentah");
const H = { "X-Requested-With": "webui" };
ok((await call("/api/status", { cookie })).status === 200, "API dengan cookie → 200");
ok((await call("/api/status", { headers: { Authorization: `Bearer ${process.env.WEB_TOKEN}` } })).status === 200, "API dengan Bearer token → 200");
ok((await call("/api/logs/clear", { method: "POST", body: {}, cookie })).status === 403, "POST tanpa X-Requested-With → 403 (CSRF)");
const page = await call("/", { cookie }); ok(page.status === 200 && /Content-Security-Policy/i.test([...page.headers.keys()].join()) && page.headers.get("x-frame-options") === "DENY", "halaman + header CSP & X-Frame-Options");
ok((await call("/assets/..%2f..%2fpackage.json")).status === 404, "path traversal /assets ditolak");
ok((await call("/assets/style.css")).status === 200, "aset statis dilayani");

console.log("== data & aksi ==");
const st = (await call("/api/status", { cookie })).json;
ok(st.bot.name === "UjiBot" && st.counts.users === 2 && st.counts.commands === 1 && st.connection.status === "connecting", "/api/status (jumlah user, perintah unik, koneksi)");
const qr = (await call("/api/session/qr", { cookie })).json; ok(/^data:image\/png;base64,/.test(qr?.dataUrl || ""), "/api/session/qr → PNG data URL");
const se = (await call("/api/session", { cookie })).json; ok(se.pairing.hasQr === true && se.registered === false, "/api/session menandai QR tersedia");
const pr = await call("/api/session/pair", { method: "POST", body: { number: "62812345678" }, cookie, headers: H }); ok(pr.status === 409 || pr.status === 503, "pairing code ditolak bila belum siap (" + pr.status + ")");
const cm = (await call("/api/commands", { cookie })).json; ok(cm.total === 1 && cm.commands[0].flags.includes("limit"), "/api/commands unik & flag");
const us = (await call("/api/users?q=alice", { cookie })).json; ok(us.total === 1 && us.users[0].premium === true, "/api/users cari + premium");
const ban = (await call("/api/users/6285550002222@s.whatsapp.net/ban", { method: "POST", body: { value: true }, cookie, headers: H })).json; ok(ban.banned === true && app.db.user["6285550002222@s.whatsapp.net"].banned === true, "ban user mengubah DB");
const gr = (await call("/api/groups", { cookie })).json; ok(gr.total === 1 && gr.groups[0].features.includes("antilink"), "/api/groups dari database");
const sset = (await call("/api/settings", { method: "POST", body: { key: "autoRead", value: true }, cookie, headers: H })).json;
ok(app.config.autoRead === true && JSON.parse(fs.readFileSync("data/runtime-settings.json", "utf-8")).autoRead === true && sset.toggles.find(t => t.key === "autoRead").value === true, "saklar runtime tersimpan & diterapkan");
ok((await call("/api/settings", { method: "POST", body: { key: "name", value: true }, cookie, headers: H })).status === 400, "kunci di luar daftar putih ditolak");
ok((await call("/api/send", { method: "POST", body: { to: "628123456789", text: "hi" }, cookie, headers: H })).status === 503, "kirim pesan saat bot belum terhubung → 503");
{
  const { buildSendContent: B } = await import("../server/api.js");
  const png = "data:image/png;base64,iVBORw0KGgo=";
  const t = (b, f) => { try { return f(B(b)); } catch { return false; } };
  ok(t({ text: "x" }, r => r.type === "text" && r.content.text === "x"), "buildSendContent: auto teks");
  ok(t({ dataUrl: png, text: "cap" }, r => r.type === "image" && r.content.caption === "cap"), "buildSendContent: auto gambar dari dataUrl");
  ok(t({ dataUrl: "data:image/webp;base64,AAAA", type: "sticker" }, r => r.type === "sticker" && Buffer.isBuffer(r.content.sticker)), "buildSendContent: stiker");
  ok(t({ dataUrl: "data:audio/mpeg;base64,AAAA", type: "voice" }, r => r.content.ptt === true && /opus/.test(r.content.mimetype)), "buildSendContent: voice note → ptt opus");
  ok(t({ dataUrl: "data:audio/mpeg;base64,AAAA" }, r => r.type === "audio" && !r.content.ptt), "buildSendContent: auto audio");
  ok(t({ url: "https://x.test/a.pdf" }, r => r.type === "document" && r.content.fileName === "a.pdf"), "buildSendContent: dokumen dari URL");
  ok(t({ type: "location", latitude: "1.5", longitude: "2" }, r => r.content.location.degreesLatitude === 1.5), "buildSendContent: lokasi");
  ok(t({ type: "poll", poll: { name: "q", options: ["a", "b"] } }, r => r.content.poll.values.length === 2), "buildSendContent: poll");
  ok(t({ type: "contact", contacts: [{ name: "A", number: "62812" }] }, r => r.type === "contact"), "buildSendContent: kontak");
  ok(!t({ type: "poll", poll: { name: "q", options: ["a"] } }, () => true), "buildSendContent: poll 1 opsi ditolak");
  ok(!t({ url: "ftp://x" }, () => true), "buildSendContent: URL non-http ditolak");
  ok(!t({ type: "image" }, () => true), "buildSendContent: gambar tanpa sumber ditolak");
}
const jl = (await call("/api/jadibot", { cookie })).json; ok(Array.isArray(jl.bots), "/api/jadibot daftar");
ok(JSON.stringify(st).indexOf(process.env.WEB_TOKEN) < 0 && JSON.stringify(await call("/api/settings", { cookie }).then(r => r.json)).indexOf("authToken") < 0, "tidak ada rahasia di respons API");

console.log("== live log ==");
console.log("baris-log-uji authToken=\"eyJhbGciOiJFZERTQSJ9.eyJhIjoiYiIsImlhdCI6MX0.abcdefghijklmnop\"");
const lg = (await call("/api/logs?limit=50", { cookie })).json.logs;
ok(lg.some(e => e.text.includes("baris-log-uji")), "/api/logs memuat console.log");
ok(!lg.some(e => e.text.includes("eyJhbGci")), "token JWT disamarkan di log");
const got = await new Promise(resolve => {
  const req = http.get(`${base}/api/logs/stream`, { headers: { Cookie: cookie } }, res => {
    let buf = "";
    res.on("data", d => { buf += d; if (buf.includes("pesan-sse-baru")) { req.destroy(); resolve(true); } });
    setTimeout(() => console.log("pesan-sse-baru"), 300);
    setTimeout(() => { req.destroy(); resolve(false); }, 5000);
  });
  req.on("error", () => {});
});
ok(got, "SSE /api/logs/stream menerima log baru real-time");

console.log("== rate limit login ==");
let last = 0; for (let i = 0; i < 9; i++) last = (await call("/api/login", { method: "POST", body: { token: "x" + i } })).status;
ok(last === 429, "percobaan login berlebih → 429");

console.log(`\nHASIL: ${pass} lulus, ${fail} gagal`);
await stopWebServer(); process.exit(fail ? 1 : 0);
