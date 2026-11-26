// Autentikasi dashboard: token tunggal (env WEB_TOKEN > config.web.token > data/web-token.txt yang dibuat otomatis).
import crypto from "crypto";
import fs from "fs";
import path from "path";

export const COOKIE = "wb_session";
const TOKEN_FILE = path.resolve("data", "web-token.txt");

let token = null;
export function resolveToken(cfgToken) {
  if (token) return token;
  const fromEnv = process.env.WEB_TOKEN || cfgToken;
  if (fromEnv && String(fromEnv).length >= 8) return (token = String(fromEnv));
  try {
    const saved = fs.readFileSync(TOKEN_FILE, "utf-8").trim();
    if (saved.length >= 16) return (token = saved);
  } catch {}
  token = crypto.randomBytes(18).toString("base64url");
  try { fs.mkdirSync(path.dirname(TOKEN_FILE), { recursive: true }); fs.writeFileSync(TOKEN_FILE, token + "\n", { mode: 0o600 }); } catch {}
  return token;
}

const eq = (a, b) => {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};
const sessionValue = () => crypto.createHmac("sha256", token).update("webui-session-v1").digest("hex");

export const checkToken = t => Boolean(t) && eq(t, token);
export function cookieHeader() {
  return `${COOKIE}=${sessionValue()}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${30 * 86400}`;
}
export const clearCookieHeader = () => `${COOKIE}=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0`;

const parseCookies = h => Object.fromEntries(String(h || "").split(";").map(c => c.trim().split("=")).filter(p => p[0]).map(([k, ...v]) => [k, v.join("=")]));
export function isAuthed(req) {
  const bearer = /^Bearer\s+(.+)$/i.exec(req.headers.authorization || "");
  if (bearer && checkToken(bearer[1].trim())) return true;
  const c = parseCookies(req.headers.cookie)[COOKIE];
  return Boolean(c) && eq(c, sessionValue());
}

// pembatasan percobaan login: 8 percobaan / 10 menit / IP
const attempts = new Map();
export function loginAllowed(ip) {
  const now = Date.now();
  const a = attempts.get(ip);
  if (!a || a.reset < now) { attempts.set(ip, { n: 0, reset: now + 10 * 60e3 }); return true; }
  return a.n < 8;
}
export function loginFailed(ip) { const a = attempts.get(ip); if (a) a.n++; }
export function loginOk(ip) { attempts.delete(ip); }
setInterval(() => { const now = Date.now(); for (const [k, v] of attempts) if (v.reset < now) attempts.delete(k); }, 60e3).unref();
