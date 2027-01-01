// Server HTTP bawaan (tanpa framework): dashboard web + API + health check.
// Port: env PORT / SERVER_PORT (panel hosting) > config.web.port > 3000. Host: 0.0.0.0.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import chalk from "chalk";
import { app } from "@/core/state.js";
import * as logger from "@/ui/console.js";
import * as api from "@web/server/api.js";
import { HttpError } from "@web/server/api.js";
import * as auth from "@web/server/auth.js";
import * as site from "@web/server/site.js";
import { PUBLIC } from "@/core/paths.js";

const WEB_DIR = PUBLIC;

const PAGES = {
  "/": "index.html",
  "/appearance": "appearance.html",
  "/events": "events.html",
  "/profile": "profile.html",
  "/features": "features.html",
  "/stats": "stats.html",
  "/start": "pairing.html",
  "/logs": "logs.html",
  "/pairing": "pairing.html",
  "/jadibot": "jadibot.html",
  "/commands": "commands.html",
  "/groups": "groups.html",
  "/users": "users.html",
  "/settings": "settings.html",
  "/vault": "vault.html",
  "/media": "media.html",
  "/login": "login.html"
};

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".json": "application/json; charset=utf-8",
  ".woff2": "font/woff2"
};

const SECURITY = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "no-referrer",
  "Cache-Control": "no-store",
  "Content-Security-Policy":
    "default-src 'self'; img-src 'self' data: blob:; media-src 'self' blob:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"
};

// [method, pola, handler, opsi]
const ROUTES = [
  ["GET", "/api/status", () => api.status()],
  ["GET", "/api/stats", () => api.stats()],
  ["GET", "/api/logs", api.logs],
  ["POST", "/api/logs/clear", api.logsClear],
  ["GET", "/api/msglog", api.msglogQ],
  ["POST", "/api/msglog/clear", api.msglogClear],
  ["GET", "/api/session", () => api.session()],
  ["GET", "/api/session/qr", api.sessionQr],
  ["POST", "/api/session/pair", api.sessionPair],
  ["POST", "/api/session/:action", api.sessionAction],
  ["GET", "/api/jadibot", api.jadibotList],
  ["POST", "/api/jadibot/start", api.jadibotStart],
  ["GET", "/api/jadibot/:num", api.jadibotGet],
  ["POST", "/api/jadibot/:num/stop", api.jadibotStop],
  ["POST", "/api/jadibot/:num/restart", api.jadibotRestart],
  ["POST", "/api/jadibot/:num/pause", api.jadibotPause],
  ["POST", "/api/jadibot/:num/resume", api.jadibotResume],
  ["POST", "/api/jadibot/:num/label", api.jadibotLabel],
  ["GET", "/api/jadibot/:num/logs", api.jadibotLogs],
  ["DELETE", "/api/jadibot/:num", api.jadibotDelete],
  ["GET", "/api/commands", () => api.commands()],
  ["GET", "/api/groups", api.groups],
  ["GET", "/api/groups/:id", api.groupGet],
  ["GET", "/api/groups/:id/members", api.groupMembers],
  ["POST", "/api/groups/:id/edit", api.groupEdit],
  ["GET", "/api/groups/:id/protect", api.groupProtectGet],
  ["POST", "/api/groups/:id/protect", api.groupProtectSet],
  ["POST", "/api/groups/:id/picture", api.groupPicture],
  ["POST", "/api/groups/:id/members/:action", api.memberAction],
  ["GET", "/api/users", api.users],
  ["GET", "/api/users/:id", api.userGet],
  ["POST", "/api/users/:id/:action", api.userAction],
  ["GET", "/api/settings", () => api.settings()],
  ["POST", "/api/settings", api.settingSet],
  ["POST", "/api/send", api.send],
  ["GET", "/api/custom", () => api.customAll()],
  ["GET", "/api/custom/pack", () => api.packAll()],
  ["GET", "/api/modules", () => api.modulesStatus()],
  ["GET", "/api/html", () => api.htmlList()],
  ["GET", "/api/html/:name", ctx => api.htmlGet(ctx.params.name)],
  ["POST", "/api/html", ctx => api.htmlSave(ctx.body)],
  ["GET", "/api/api-sync", () => api.apiSync()],
  ["POST", "/api/api-sync/refresh", () => api.apiSyncRefresh()],
  ["POST", "/api/api-sync/forget", ctx => api.apiSyncForget(ctx.body)],
  ["POST", "/api/custom/pack", api.packSave],
  ["POST", "/api/custom/pack/preview", api.packPreview],
  ["POST", "/api/custom/pack/custom", api.packCustomSave],
  ["DELETE", "/api/custom/pack/custom/:id", api.packCustomDelete],
  ["POST", "/api/custom/offer", api.offerSave],
  ["GET", "/api/custom/compose", () => api.comboAll()],
  ["POST", "/api/custom/compose", api.comboSave],
  ["GET", "/api/custom/gamecard", () => api.gameCardAll()],
  ["POST", "/api/custom/gamecard", api.gameCardSave],
  ["POST", "/api/custom/gamecard/preview", api.gameCardPreview],
  ["POST", "/api/custom/theme", api.themeSave],
  ["DELETE", "/api/custom/theme/:id", api.themeDelete],
  ["POST", "/api/custom/theme-active", api.themeActive],
  ["POST", "/api/custom/event/:action", api.eventSave],
  ["POST", "/api/custom/event/:action/reset", api.eventReset],
  ["POST", "/api/custom/menu", api.menuSave],
  ["POST", "/api/custom/menu/preview", api.menuPreview],
  ["GET", "/api/preview", api.preview],
  ["POST", "/api/custom/quote", api.quoteSave],
  ["POST", "/api/custom/respond", api.respondSave],
  ["POST", "/api/custom/buttons", api.buttonsSave],
  ["POST", "/api/custom/connection", api.connectionSave],
  ["POST", "/api/custom/style", api.styleSave],
  ["POST", "/api/custom/reactions", api.reactionsSave],
  ["POST", "/api/custom/brand", api.brandSave],
  ["POST", "/api/custom/profile-cfg", api.profileCfgSave],
  ["GET", "/api/profile", api.profileGet],
  ["POST", "/api/profile", api.profileSet],
  ["POST", "/api/profile/picture", api.profilePicture],
  ["GET", "/api/privacy", api.privacyGet],
  ["POST", "/api/privacy", api.privacySet],
  ["POST", "/api/privacy/unblock", api.privacyUnblock],
  ["GET", "/api/features", () => api.featuresGet()],
  ["POST", "/api/features", api.featuresSet],
  ["GET", "/api/vault", () => api.vaultList()],
  ["GET", "/api/vault/:id/file", api.vaultFile],
  ["DELETE", "/api/vault/:id", api.vaultDelete],
  ["POST", "/api/vault/clear", () => api.vaultClear()],
  ["GET", "/api/messages/:id", api.messageGet],
  ["POST", "/api/compress/test", api.compressTest],
  ["GET", "/api/compress", () => api.compressStatus()],
  ["POST", "/api/compress", api.compressSet]
].map(([method, pattern, handler]) => {
  const keys = [];
  const re = new RegExp(
    "^" + pattern.replaceAll(/:([a-z]+)/gi, (_, k) => (keys.push(k), "([^/]+)")) + "$"
  );
  return { method, re, keys, handler };
});

let server = null;

function clientIp(req) {
  return req.socket.remoteAddress || "?";
}

function sendJson(res, status, data, extra = {}) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    ...SECURITY,
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    ...extra
  });
  res.end(body);
}

function readBody(req, max = 65536) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", c => {
      size += c.length;
      if (size > max) {
        reject(new HttpError(413, "Body terlalu besar"));
        req.destroy();
      } else chunks.push(c);
    });
    req.on("end", () => {
      try {
        resolve(chunks.length ? JSON.parse(Buffer.concat(chunks).toString("utf-8")) : {});
      } catch {
        reject(new HttpError(400, "JSON tidak valid"));
      }
    });
    req.on("error", reject);
  });
}

function serveFile(res, file, cacheable) {
  fs.readFile(file, (err, data) => {
    if (err) {
      res.writeHead(404, SECURITY);
      return res.end("Not found");
    }
    res.writeHead(200, {
      ...SECURITY,
      ...(cacheable ? { "Cache-Control": "public, max-age=300" } : {}),
      "Content-Type": MIME[path.extname(file)] || "application/octet-stream"
    });
    res.end(data);
  });
}

function handleSse(req, res) {
  res.writeHead(200, {
    ...SECURITY,
    "Content-Type": "text/event-stream; charset=utf-8",
    Connection: "keep-alive",
    "X-Accel-Buffering": "no"
  });
  res.write("retry: 3000\n\n");
  const since = +new URL(req.url, "http://x").searchParams.get("since") || 0;
  for (const e of logger.getLogs({ since, limit: 300 }))
    res.write(`id: ${e.id}\ndata: ${JSON.stringify(e)}\n\n`);
  function onLog(e) {
    return res.write(`id: ${e.id}\ndata: ${JSON.stringify(e)}\n\n`);
  }
  logger.logBus.on("log", onLog);
  const ping = setInterval(() => res.write(": ping\n\n"), 20e3);
  req.on("close", () => {
    clearInterval(ping);
    logger.logBus.off("log", onLog);
  });
}

// Auto-login: web.autoLogin = true (semua klien) | "local" (default: loopback/jaringan privat) | false. Butuh nomor bot/sesi yang dikenal.
function canAutoLogin(req) {
  const mode = app.config?.web?.autoLogin ?? "local";
  if (mode === false || !api.hasIdentity()) return false;
  return mode === true || auth.isPrivateIp(clientIp(req));
}

async function route(req, res) {
  const url = new URL(req.url, "http://localhost");
  const p = url.pathname.replace(/\/+$/, "") || "/";

  if (p === "/health")
    return sendJson(res, 200, {
      ok: true,
      uptime: Math.floor(process.uptime()),
      connected: Boolean(app.runtime.connection.status === "open")
    });

  if (p.startsWith("/src/")) {
    // mendukung subfolder (src/vendor/…), tetapi tidak boleh keluar dari folder src
    let rel;
    try {
      rel = decodeURIComponent(p.slice("/src/".length));
    } catch {
      rel = "";
    }
    const root = path.join(WEB_DIR, "src");
    const file = path.resolve(root, rel);
    if (!rel || rel.includes("\0") || !file.startsWith(root + path.sep)) {
      res.writeHead(404, SECURITY);
      return res.end("Not found");
    }
    return serveFile(res, file, true);
  }
  // situs publik: docs, playground, paste, gambar OG (+ API baca-saja & aksi ber-login miliknya)
  if (await site.handle(req, res, url, p, { SECURITY, sendJson, readBody, clientIp })) return;

  if (p === "/api/login" && req.method === "POST") {
    const ip = clientIp(req);
    if (!auth.loginAllowed(ip))
      return sendJson(res, 429, { error: "Terlalu banyak percobaan. Coba lagi 10 menit lagi." });
    const body = await readBody(req);
    if (!auth.checkCred(body.number ?? body.token, api.botNumbers())) {
      auth.loginFailed(ip);
      return sendJson(res, 401, {
        error: api.botNumbers().size
          ? "Nomor bot salah."
          : "Nomor bot belum diatur. Isi pairing.number di src/core/config.js."
      });
    }
    auth.loginOk(ip);
    return sendJson(res, 200, { ok: true }, { "Set-Cookie": auth.cookieHeader() });
  }
  // Info untuk halaman login (tanpa autentikasi): hanya nomor tersamar & apakah auto-login berlaku untuk klien ini
  if (p === "/api/login-info") {
    const nums = [...api.botNumbers()],
      first = nums[0] ?? "";
    return sendJson(res, 200, {
      hasNumber: nums.length > 0,
      hint: first ? `${first.slice(0, 4)}••••${first.slice(-3)}` : null,
      auto: canAutoLogin(req)
    });
  }
  if (p === "/api/auto-login" && req.method === "POST") {
    if (req.headers["x-requested-with"] !== "webui")
      return sendJson(res, 403, { error: "Header X-Requested-With wajib." });
    if (!canAutoLogin(req))
      return sendJson(res, 403, { error: "Auto-login tidak berlaku untuk klien ini." });
    return sendJson(res, 200, { ok: true }, { "Set-Cookie": auth.cookieHeader() });
  }
  if (p === "/api/logout" && req.method === "POST")
    return sendJson(res, 200, { ok: true }, { "Set-Cookie": auth.clearCookie() });

  if (PAGES[p]) {
    const meta = site.pageMeta(p);
    if (p !== "/login" && !auth.isAuthed(req)) {
      // crawler pratinjau tautan (WhatsApp/Telegram/…) mendapat meta halaman; manusia diarahkan ke login
      if (site.BOT_UA.test(req.headers["user-agent"] || ""))
        return site.crawlerStub(req, res, meta, SECURITY);
      res.writeHead(302, {
        Location: p === "/" ? "/login" : `/login?next=${encodeURIComponent(p)}`
      });
      return res.end();
    }
    return site.servePage(req, res, PAGES[p], 200, meta, SECURITY);
  }

  if (!p.startsWith("/api/")) {
    // 404 bertema (HTML) + meta/OG khusus
    if (
      req.method === "GET" &&
      /text\/html|\*\/\*/.test(req.headers.accept || "*/*") &&
      !/\.\w{2,5}$/.test(p)
    )
      return site.servePage(req, res, "404.html", 404, site.pageMeta("/404"), SECURITY);
    res.writeHead(404, SECURITY);
    return res.end("Not found");
  }
  if (!auth.isAuthed(req)) return sendJson(res, 401, { error: "Belum login." });
  if (p === "/api/logs/stream") return handleSse(req, res);
  if (req.method !== "GET" && req.headers["x-requested-with"] !== "webui")
    return sendJson(res, 403, { error: "Header X-Requested-With wajib." });

  for (const r of ROUTES) {
    if (r.method !== req.method) continue;
    const m = r.re.exec(p);
    if (!m) continue;
    const params = Object.fromEntries(r.keys.map((k, i) => [k, decodeURIComponent(m[i + 1])]));
    const body =
      req.method === "GET"
        ? {}
        : await readBody(
            req,
            p === "/api/send"
              ? 48 * 1048576
              : p === "/api/profile/picture" || /^\/api\/groups\/[^/]+\/picture$/.test(p)
                ? 12 * 1048576
                : 262144
          );
    const out = await r.handler({
      req,
      url,
      params,
      body,
      query: Object.fromEntries(url.searchParams)
    });
    if (out?.__raw) {
      const { buffer, mime, filename } = out.__raw;
      res.writeHead(200, {
        ...SECURITY,
        "Content-Type": mime,
        "Content-Length": buffer.length,
        "Content-Disposition": filename ? `attachment; filename="${filename}"` : "inline"
      });
      return res.end(buffer);
    }
    return sendJson(res, 200, out);
  }
  return sendJson(res, 404, { error: "Endpoint tidak ditemukan." });
}

function resolvePort() {
  const n = +(app.config?.web?.port || 3000);
  return Number.isInteger(n) && n > 0 && n < 65536 ? n : 3000;
}

async function startWebServer() {
  if (server) return server;
  const cfg = app.config?.web ?? {};
  if (cfg.enabled === false) {
    console.log(chalk.gray("[ WEB ] Dashboard dinonaktifkan."));
    return null;
  }
  api.loadSettings();
  api.sampleStats();
  const token = auth.resolveToken(cfg.token);
  const port = resolvePort();
  const host = cfg.host || "0.0.0.0";

  server = http.createServer((req, res) => {
    route(req, res).catch(err => {
      const status =
        err instanceof HttpError ||
        (Number.isInteger(err?.status) && err.status >= 400 && err.status < 500)
          ? err.status
          : 500;
      if (status === 500) console.error("[ WEB ] error:", err?.stack || err);
      if (!res.headersSent)
        sendJson(res, status, {
          error: status === 500 ? "Kesalahan internal server." : err.message
        });
      else res.end();
    });
  });
  server.keepAliveTimeout = 65e3;
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, host, resolve);
  }).catch(e => {
    server = null;
    throw new Error(e.code === "EADDRINUSE" ? `Port ${port} sedang dipakai` : e.message);
  });
  const real = server.address().port;
  app.runtime.web = { port: real, host, startedAt: Date.now() };
  const shown = host === "0.0.0.0" ? "localhost" : host;
  console.log(
    chalk.cyan("[ WEB ] ") +
      `Dashboard aktif di ${chalk.bold(`http://${shown}:${real}`)} (listen ${host}:${real})`
  );
  console.log(
    chalk.cyan("[ WEB ] ") +
      `Login: masukkan nomor bot${api.botNumbers().size ? "" : " (isi pairing.number di src/core/config.js)"} — auto-login: ${chalk.bold(String(app.config?.web?.autoLogin ?? "local"))}. Token cadangan: ${chalk.gray("data/web-token.txt")}`
  );
  return server;
}

export { resolvePort, startWebServer, server as webServer };
