// Autentikasi dashboard: token tunggal (env WEB_TOKEN > config.web.token > data/web-token.txt yang dibuat otomatis).
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { DATA } from "@/core/paths.js";

const COOKIE = "wb_session";
const TOKEN_FILE = path.join(DATA, "web-token.txt");

let token = null;
/** auth: kumpulan fungsi modul ini dibungkus kelas (instance tunggal; fungsi bernama diekspor sebagai alias). */
class AuthService {
  constructor() {
    for (const k of ["resolveToken", "eq", "sessionValue", "checkToken", "checkCred", "isPrivateIp", "cookieHeader", "clearCookie", "parseCookies", "isAuthed", "loginAllowed", "loginFailed", "loginOk"]) this[k] = this[k].bind(this);
  }

  resolveToken(cfgToken) {
    if (token) return token;
    const fromEnv = process.env.WEB_TOKEN || cfgToken;
    if (fromEnv && String(fromEnv).length >= 8) return (token = String(fromEnv));
    try {
      const saved = fs.readFileSync(TOKEN_FILE, "utf-8").trim();
      if (saved.length >= 16) return (token = saved);
    } catch {}
    token = crypto.randomBytes(18).toString("base64url");
    try {
      fs.mkdirSync(path.dirname(TOKEN_FILE), { recursive: true });
      fs.writeFileSync(TOKEN_FILE, token + "\n", { mode: 0o600 });
    } catch {}
    return token;
  }

  eq(a, b) {
    const x = Buffer.from(String(a)),
      y = Buffer.from(String(b));
    return x.length === y.length && crypto.timingSafeEqual(x, y);
  }

  sessionValue() {
    return crypto.createHmac("sha256", token).update("webui-session-v1").digest("hex");
  }

  checkToken(t) {
    return Boolean(t) && this.eq(t, token);
  }

  /** Login dengan nomor bot (dari config/sesi). Token lama tetap diterima sebagai cadangan. */
  checkCred(input, numbers) {
    const raw = String(input || "").trim();
    if (!raw) return false;
    if (this.checkToken(raw)) return true;
    const d = raw.replaceAll(/\D/g, "");
    if (d.length < 6) return false;
    for (const n of numbers) if (this.eq(d, n)) return true;
    return false;
  }

  /** Klien lokal/jaringan privat (loopback, 10.x, 172.16–31.x, 192.168.x, fc00::/7). */
  isPrivateIp(ip) {
    const a = String(ip || "").replace(/^::ffff:/, "");
    return (
      a === "127.0.0.1" ||
      a === "::1" ||
      /^10\./.test(a) ||
      /^192\.168\./.test(a) ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(a) ||
      /^f[cd][0-9a-f]{2}:/i.test(a)
    );
  }

  cookieHeader() {
    return `${COOKIE}=${this.sessionValue()}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${30 * 86400}`;
  }

  clearCookie() {
    return `${COOKIE}=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0`;
  }

  parseCookies(h) {
    return Object.fromEntries(
      String(h || "")
        .split(";")
        .map(c => c.trim().split("="))
        .filter(p => p[0])
        .map(([k, ...v]) => [k, v.join("=")])
    );
  }

  isAuthed(req) {
    const bearer = /^Bearer\s+(.+)$/i.exec(req.headers.authorization ?? "");
    if (bearer && this.checkToken(bearer[1].trim())) return true;
    const c = this.parseCookies(req.headers.cookie)[COOKIE];
    return Boolean(c) && this.eq(c, this.sessionValue());
  }

  loginAllowed(ip) {
    const now = Date.now();
    const a = attempts.get(ip);
    if (!a || a.reset < now) {
      attempts.set(ip, { n: 0, reset: now + 10 * 60e3 });
      return true;
    }
    return a.n < 8;
  }

  loginFailed(ip) {
    const a = attempts.get(ip);
    if (a) a.n++;
  }

  loginOk(ip) {
    attempts.delete(ip);
  }
}
const authService = new AuthService();
const resolveToken = authService.resolveToken;
const eq = authService.eq;
const sessionValue = authService.sessionValue;
const checkToken = authService.checkToken;
const checkCred = authService.checkCred;
const isPrivateIp = authService.isPrivateIp;
const cookieHeader = authService.cookieHeader;
const clearCookie = authService.clearCookie;
const parseCookies = authService.parseCookies;
const isAuthed = authService.isAuthed;
const loginAllowed = authService.loginAllowed;
const loginFailed = authService.loginFailed;
const loginOk = authService.loginOk;




// pembatasan percobaan login: 8 percobaan / 10 menit / IP
const attempts = new Map();
setInterval(() => {
  const now = Date.now();
  for (const [k, v] of attempts) if (v.reset < now) attempts.delete(k);
}, 60e3).unref();

export {
  COOKIE,
  resolveToken,
  checkToken,
  checkCred,
  isPrivateIp,
  cookieHeader,
  clearCookie,
  isAuthed,
  loginAllowed,
  loginFailed,
  loginOk
};

export { authService };
