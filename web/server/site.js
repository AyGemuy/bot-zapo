// Situs publik: docs API (pohon folder/file), playground, paste (berbagi kode), halaman 404, dan meta/OG per halaman.
// Dipanggil dari server/index.js sebelum gerbang login. Aksi yang memakai kuota/menulis (coba API, buat paste) tetap wajib login.
import fs from "node:fs";
import path from "node:path";
import { PUBLIC, SCRIPTS } from "@/core/paths.js";
import { app } from "@/core/state.js";
import { apiBase } from "@/render/api-base.js";
import * as auth from "@web/server/auth.js";
import * as og from "@web/server/og.js";
import * as paste from "@web/server/paste.js";

import { TtlMap } from "@/helper/ttlmap.js";
import { autobind } from "@/helper/autobind.js";
/* ───────────── registri halaman (judul, deskripsi, ikon, rona OG) ───────────── */
const PAGE_META = {
  "/": ["Beranda", "Ringkasan status bot, koneksi WhatsApp, dan aktivitas terbaru.", "home", 175],
  "/stats": [
    "Statistik",
    "Grafik pemakaian, pesan, perintah, dan beban server secara langsung.",
    "chart",
    205
  ],
  "/logs": [
    "Log Langsung",
    "Pantau log bot secara real-time: info, sukses, peringatan, dan error.",
    "terminal",
    140
  ],
  "/users": [
    "User",
    "Kelola pengguna bot: level, EXP, limit, premium, banned, dan owner.",
    "users",
    25
  ],
  "/groups": [
    "Grup",
    "Atur grup: welcome, anti link, anti viewonce, dan proteksi lainnya.",
    "group",
    330
  ],
  "/commands": [
    "Perintah",
    "Daftar semua perintah bot lengkap dengan kategori dan cara pakai.",
    "command",
    265
  ],
  "/features": [
    "Fitur",
    "Nyalakan atau matikan fitur bot per kategori dan per perintah.",
    "toggle",
    95
  ],
  "/events": [
    "Event Grup",
    "Atur pesan welcome, leave, promote, demote, dan deteksi grup.",
    "bolt",
    45
  ],
  "/media": [
    "Media",
    "Kirim pesan dan media ke chat atau grup langsung dari dashboard.",
    "image",
    345
  ],
  "/vault": ["Vault", "Arsip pesan sekali-lihat (ViewOnce) dan media yang tersimpan.", "lock", 15],
  "/jadibot": [
    "Jadibot",
    "Kelola sesi jadibot: kode pairing, status, dan masa berlaku.",
    "robot",
    185
  ],
  "/pairing": ["Pairing", "Hubungkan bot ke WhatsApp lewat kode pairing atau QR.", "qr", 120],
  "/start": ["Mulai", "Hubungkan bot ke WhatsApp lewat kode pairing atau QR.", "qr", 120],
  "/appearance": [
    "Tampilan",
    "Atur tema bot, gaya menu, dan lihat pratinjau secara real-time.",
    "palette",
    295
  ],
  "/settings": [
    "Setelan",
    "Mode bot, maintenance, prefix, dan pengaturan global lainnya.",
    "gear",
    230
  ],
  "/profile": ["Profil Bot", "Ubah nama, bio, dan foto profil akun bot serta privasi.", "user", 60],
  "/login": ["Masuk", "Masuk ke dashboard bot dengan nomor bot Anda.", "key", 250],
  "/docs": [
    "Dokumentasi API",
    "Jelajahi seluruh endpoint API seperti direktori folder dan file.",
    "book",
    210
  ],
  "/playground": [
    "Playground API",
    "Coba endpoint API langsung dari browser dan lihat hasilnya.",
    "play",
    160
  ],
  "/paste": [
    "Paste Kode",
    "Bagikan cuplikan kode lewat tautan dengan pratinjau dan highlight.",
    "code",
    300
  ],
  "/404": [
    "Halaman tidak ditemukan",
    "Alamat yang Anda tuju tidak ada atau sudah dipindahkan.",
    "alert",
    5
  ]
};
const SLUG = p => (p === "/" ? "home" : p.slice(1));
const FROM_SLUG = Object.fromEntries(Object.keys(PAGE_META).map(p => [SLUG(p), p]));

const BOT_UA =
  /(whatsapp|facebookexternalhit|facebot|twitterbot|telegrambot|discordbot|slackbot|linkedinbot|skypeuripreview|pinterest|googlebot|bingbot|embedly|vkshare|redditbot|applebot|iframely|line-poker|viber)/i;

const brand = () => String(app.config?.name || "Bot Dashboard").slice(0, 40);

/** site: kumpulan fungsi modul ini dibungkus kelas (instance tunggal; fungsi bernama diekspor sebagai alias). */
class SiteService {
  constructor() {
    autobind(this, ["origin", "metaTags", "injectMeta", "pageMeta", "sendHtml", "readPage", "servePage", "crawlerStub", "catalog", "kindOf", "brief", "docsTree", "docsEntry", "docsMeta", "pasteMeta", "serveOg", "hueOf", "tryAllowed", "tryEndpoint", "handle"]);
  }

  origin(req) {
    const proto =
      String(req.headers["x-forwarded-proto"] || "")
        .split(",")[0]
        .trim() || (req.socket?.encrypted ? "https" : "http");
    const host = String(req.headers["x-forwarded-host"] || req.headers.host || "localhost").split(
      ","
    )[0];
    return `${/^https?$/.test(proto) ? proto : "http"}://${/^[\w.:-]+$/.test(host) ? host : "localhost"}`;
  }

  /** Blok <title> + meta description/OG/Twitter. `m` = {title, desc, image, url, type} */
  metaTags(req, m) {
    const o = this.origin(req);
    const title = `${m.title} • ${brand()}`;
    const img = o + m.image;
    const url = o + (m.url || "/");
    return [
      `<title>${attr(title)}</title>`,
      `<meta name="description" content="${attr(m.desc)}" />`,
      `<link rel="canonical" href="${attr(url)}" />`,
      `<meta property="og:type" content="${m.type || "website"}" />`,
      `<meta property="og:site_name" content="${attr(brand())}" />`,
      `<meta property="og:locale" content="id_ID" />`,
      `<meta property="og:title" content="${attr(title)}" />`,
      `<meta property="og:description" content="${attr(m.desc)}" />`,
      `<meta property="og:url" content="${attr(url)}" />`,
      `<meta property="og:image" content="${attr(img)}" />`,
      `<meta property="og:image:type" content="image/png" />`,
      `<meta property="og:image:width" content="1200" />`,
      `<meta property="og:image:height" content="630" />`,
      `<meta property="og:image:alt" content="${attr(m.title)}" />`,
      `<meta name="twitter:card" content="summary_large_image" />`,
      `<meta name="twitter:title" content="${attr(title)}" />`,
      `<meta name="twitter:description" content="${attr(m.desc)}" />`,
      `<meta name="twitter:image" content="${attr(img)}" />`,
      `<meta name="theme-color" content="#05060f" />`
    ].join("\n    ");
  }

  injectMeta(html, req, m) {
    const tags = this.metaTags(req, m);
    return html
      .replace(/<title>[\s\S]*?<\/title>\s*/i, "")
      .replace(/<meta\s+name="description"[^>]*>\s*/i, "")
      .replace(/<\/head>/i, `    ${tags}\n  </head>`);
  }

  /** Meta bawaan tiap rute halaman (dashboard, docs, playground, paste, 404, login). */
  pageMeta(p) {
    const [title, desc] = PAGE_META[p] ?? PAGE_META["/404"];
    return { title, desc, image: `/og/${SLUG(p in PAGE_META ? p : "/404")}.png`, url: p };
  }

  sendHtml(res, status, html, SECURITY) {
    res.writeHead(status, {
      ...SECURITY,
      "Content-Type": "text/html; charset=utf-8",
      "Content-Length": Buffer.byteLength(html)
    });
    res.end(html);
  }

  readPage(name) {
    return fs.readFileSync(path.join(PUBLIC, name), "utf-8");
  }

  /** Halaman statis + meta. */
  servePage(req, res, file, status, meta, SECURITY) {
    let html;
    try {
      html = this.readPage(file);
    } catch {
      res.writeHead(404, SECURITY);
      return res.end("Not found");
    }
    return this.sendHtml(res, status, this.injectMeta(html, req, meta), SECURITY);
  }

  /** Untuk crawler (WhatsApp, Telegram, dll.) pada halaman yang butuh login: HTML kecil berisi meta saja. */
  crawlerStub(req, res, meta, SECURITY) {
    const html = `<!doctype html><html lang="id"><head><meta charset="utf-8" />\n    ${this.metaTags(req, meta)}\n  </head><body><a href="${attr(meta.url)}">${attr(meta.title)}</a></body></html>`;
    return this.sendHtml(res, 200, html, SECURITY);
  }

  catalog() {
    if (CAT) return CAT;
    let raw = [];
    try {
      raw = JSON.parse(fs.readFileSync(path.join(SCRIPTS, "api-catalog.json"), "utf-8"));
    } catch {}
    const byId = new Map();
    for (const e of raw) {
      if (!e?.id) continue;
      byId.set(e.id, {
        id: e.id,
        cat: e.cat || e.id.split("/")[0],
        name: e.name || e.id.split("/").at(-1),
        method: String(e.method || "get").toUpperCase(),
        params: e.params ?? [],
        required: e.required ?? [],
        resp: e.resp ?? [],
        kind: e.kind || "data"
      });
    }
    CAT = { list: [...byId.values()].sort((a, b) => a.id.localeCompare(b.id)), byId };
    return CAT;
  }

  kindOf(p) {
    const { list, byId } = this.catalog();
    if (!p) return "root";
    const file = byId.has(p);
    const folder = list.some(e => e.id.startsWith(p + "/"));
    return file && folder ? "both" : file ? "file" : folder ? "folder" : null;
  }

  brief(e) {
    return {
      type: "file",
      name: e.name,
      id: e.id,
      method: e.method,
      params: e.params.length,
      required: e.required.length,
      kind: e.kind
    };
  }

  docsTree({ path: raw = "", q = "", page = 1, size = 24 } = {}) {
    const p = cleanPath(raw);
    const { list } = this.catalog();
    const kind = this.kindOf(p);
    if (!kind) return null;
    const prefix = p ? p + "/" : "";
    const under = list.filter(e => e.id.startsWith(prefix));
    const needle = String(q).trim().toLowerCase();
    let items;
    if (needle) {
      // pencarian: datar (semua turunan) agar mudah ketemu
      items = under
        .filter(
          e => e.id.toLowerCase().includes(needle) || e.params.some(x => x.toLowerCase() === needle)
        )
        .map(e => ({ ...brief(e), name: e.id.slice(prefix.length) }));
    } else {
      const folders = new Map();
      const files = [];
      for (const e of under) {
        const rest = e.id.slice(prefix.length);
        const i = rest.indexOf("/");
        if (i === -1) files.push(this.brief(e));
        else {
          const n = rest.slice(0, i);
          folders.set(n, (folders.get(n) ?? 0) + 1);
        }
      }
      items = [
        ...[...folders].map(([name, count]) => ({ type: "folder", name, id: prefix + name, count })),
        ...files
      ];
    }
    const sz = Math.min(Math.max(+size || 24, 6), 96);
    const total = items.length;
    const pages = Math.max(Math.ceil(total / sz), 1);
    const pg = Math.min(Math.max(+page || 1, 1), pages);
    const crumbs = p
      .split("/")
      .filter(Boolean)
      .map((name, i, a) => ({ name, path: a.slice(0, i + 1).join("/") }));
    return {
      path: p,
      kind,
      crumbs,
      endpoints: under.length,
      total,
      page: pg,
      pages,
      size: sz,
      query: needle,
      items: items.slice((pg - 1) * sz, pg * sz)
    };
  }

  docsEntry(id) {
    const e = this.catalog().byId.get(cleanPath(id));
    if (!e) return null;
    return {
      ...e,
      url: `${apiBase()}/api/${e.id}`,
      children: this.catalog().list.some(x => x.id.startsWith(e.id + "/"))
    };
  }

  docsMeta(p) {
    const kind = this.kindOf(p);
    if (kind === "root") {
      const n = this.catalog().list.length;
      const cats = new Set(this.catalog().list.map(e => e.cat)).size;
      return {
        title: "Dokumentasi API",
        desc: `${n} endpoint dalam ${cats} kategori. Jelajahi seperti folder, lalu coba langsung di playground.`,
        image: "/og/docs.png",
        url: "/docs"
      };
    }
    if (kind === "folder") {
      const n = this.catalog().list.filter(e => e.id.startsWith(p + "/")).length;
      return {
        title: `/api/${p}`,
        desc: `${n} endpoint di dalam /api/${p}. Buka folder untuk melihat parameter dan mencoba langsung.`,
        image: `/og/docs/${p}.png`,
        url: `/docs/${p}`
      };
    }
    const e = this.catalog().byId.get(p);
    return {
      title: `/api/${p}`,
      desc: `${e.method} • parameter: ${e.params.join(", ") || "-"}${e.required.length ? ` (wajib: ${e.required.join(", ")})` : ""}${e.resp.length ? ` • respons: ${e.resp.slice(0, 6).join(", ")}` : ""}`,
      image: `/og/docs/${p}.png`,
      url: `/docs/${p}`
    };
  }

  pasteMeta(v) {
    const lines = v.code.split("\n");
    const snippet = lines
      .slice(0, 6)
      .map(l => l.trim())
      .filter(Boolean)
      .join(" ⏎ ")
      .slice(0, 180);
    return {
      title: v.title,
      desc: `${v.lang} • ${lines.length} baris — ${snippet}`,
      image: `/og/paste/${v.key}.png`,
      url: `/p/${v.key}`,
      type: "article"
    };
  }

  async serveOg(req, res, p, SECURITY) {
    const o = this.origin(req);
    const host = o.replace(/^https?:\/\//, "");
    const send = async (key, opts) => {
      const r = await og.render(key, { brand: brand(), host, ...opts });
      res.writeHead(200, {
        ...SECURITY,
        "Cache-Control": "public, max-age=600",
        "Content-Type": r.mime,
        "Content-Length": r.buf.length
      });
      return res.end(r.buf);
    };
    const rest = p.slice("/og/".length).replace(/\.png$/i, "");
    let m;
    if ((m = /^paste\/([a-z0-9]{4,16})$/.exec(rest))) {
      const v = paste.get(m[1]);
      if (!v)
        return send("paste-404", {
          title: "Paste tidak ada",
          subtitle: "Tautan salah atau sudah kedaluwarsa.",
          tag: "Paste",
          icon: "alert",
          hue: 5,
          path: `/p/${m[1]}`
        });
      const n = v.code.split("\n").length;
      return send(`paste:${v.key}`, {
        title: v.title,
        subtitle: `Dibagikan lewat Paste • ${n} baris`,
        tag: "Paste",
        icon: "code",
        hue: 300,
        code: v.code,
        lang: v.lang,
        chips: [v.lang, `${n} baris`],
        path: `/p/${v.key}`
      });
    }
    if ((m = /^docs\/(.+)$/.exec(rest))) {
      const id = cleanPath(m[1]);
      const kind = this.kindOf(id);
      if (!kind)
        return send("docs-404", {
          title: "Endpoint tidak ada",
          subtitle: "Path tidak ditemukan di dokumentasi.",
          tag: "Docs",
          icon: "alert",
          hue: 5,
          path: `/docs/${id}`
        });
      const e = this.catalog().byId.get(id);
      const hue = this.hueOf(id.split("/")[0]);
      if (e)
        return send(`docs:${id}`, {
          title: `/api/${id}`,
          subtitle: e.params.length ? `Parameter: ${e.params.join(", ")}` : "Tanpa parameter",
          tag: e.cat,
          icon: "file",
          hue,
          chips: [e.method, `${e.params.length} param`, e.kind],
          path: `/docs/${id}`
        });
      const n = this.catalog().list.filter(x => x.id.startsWith(id + "/")).length;
      return send(`docs:${id}`, {
        title: `/api/${id}`,
        subtitle: `Folder berisi ${n} endpoint. Jelajahi dan coba langsung.`,
        tag: "Folder",
        icon: "folder",
        hue,
        chips: [`${n} endpoint`],
        path: `/docs/${id}`
      });
    }
    if ((m = FROM_SLUG[rest]) !== undefined || rest === "docs") {
      const pp = FROM_SLUG[rest] ?? "/docs";
      const [title, desc, icon, hue] = PAGE_META[pp];
      const extra = pp === "/docs" ? [`${this.catalog().list.length} endpoint`] : [];
      return send(`page:${pp}`, {
        title,
        subtitle: desc,
        tag: pp === "/" ? "Dashboard" : title,
        icon,
        hue,
        path: pp === "/" ? "" : pp,
        chips: extra
      });
    }
    const [title, desc, icon, hue] = PAGE_META["/404"];
    return send("page:404", { title, subtitle: desc, tag: "404", icon, hue, path: "" });
  }

  hueOf(s) {
    let h = 0;
    for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) % 360;
    return h;
  }

  tryAllowed(ip) {
    const now = Date.now();
    const arr = (tryHits.get(ip) ?? []).filter(t => now - t < 6e4);
    if (arr.length >= 20) return false;
    arr.push(now);
    tryHits.set(ip, arr);
    return true;
  }

  async tryEndpoint(body, ip) {
    if (!this.tryAllowed(ip))
      throw Object.assign(new Error("Terlalu sering. Coba lagi sebentar lagi."), { status: 429 });
    const e = this.catalog().byId.get(cleanPath(body?.id));
    if (!e) throw Object.assign(new Error("Endpoint tidak ada di katalog."), { status: 404 });
    const version =
      Number.isInteger(+body?.version) && +body.version > 0 && +body.version < 1000
        ? +body.version
        : 0;
    const params = {};
    for (const [k, v] of Object.entries(body?.params ?? {}).slice(0, 40)) {
      if (!/^[\w.-]{1,40}$/.test(k) || v == null || v === "") continue;
      params[k] = String(v).slice(0, 8000);
    }
    const post = String(body?.method || e.method).toUpperCase() === "POST";
    const url = `${apiBase()}/api/${e.id}${version ? `/v${version}` : ""}`;
    const t0 = Date.now();
    let r;
    try {
      r = await fetch(post ? url : `${url}?${new URLSearchParams(params)}`, {
        method: post ? "POST" : "GET",
        headers: post ? { "Content-Type": "application/json", Accept: "*/*" } : { Accept: "*/*" },
        body: post ? JSON.stringify(params) : undefined,
        signal: AbortSignal.timeout(60_000)
      });
    } catch (err) {
      throw Object.assign(new Error(`Gagal menghubungi API: ${err.cause?.code || err.message}`), {
        status: 502
      });
    }
    const buf = Buffer.from(await r.arrayBuffer());
    const ct = r.headers.get("content-type") || "application/octet-stream";
    const out = {
      ok: r.ok,
      status: r.status,
      ms: Date.now() - t0,
      contentType: ct,
      size: buf.length,
      method: post ? "POST" : "GET",
      url: post ? url : `${url}?${new URLSearchParams(params)}`
    };
    if (buf.length > 6 * 1048576) return { ...out, truncated: true };
    if (/^(text\/|application\/(json|xml|javascript))/i.test(ct) || /\+json/i.test(ct))
      out.text = buf.toString("utf-8").slice(0, 300_000);
    else out.base64 = buf.toString("base64");
    return out;
  }

  /**
   * @returns {Promise<boolean>} true bila permintaan sudah ditangani.
   * h = { SECURITY, sendJson, readBody, clientIp }
   */
  async handle(req, res, url, p, h) {
    const { SECURITY, sendJson, readBody, clientIp } = h;
    const authed = () => auth.isAuthed(req);
    const isGet = req.method === "GET" || req.method === "HEAD";

    // gambar OG
    if (p.startsWith("/og/") && isGet) {
      await this.serveOg(req, res, p, SECURITY);
      return true;
    }

    // docs (halaman)
    if ((p === "/docs" || p.startsWith("/docs/")) && isGet) {
      const id = cleanPath(p.slice("/docs".length));
      if (!this.kindOf(id)) {
        this.servePage(req, res, "404.html", 404, this.pageMeta("/404"), SECURITY);
        return true;
      }
      this.servePage(req, res, "docs.html", 200, this.docsMeta(id), SECURITY);
      return true;
    }
    // playground
    if (p === "/playground" && isGet) {
      const id = cleanPath(url.searchParams.get("path") || "");
      const e = id && this.catalog().byId.get(id);
      const meta = e
        ? {
            title: `Playground • /api/${id}`,
            desc: `Coba /api/${id} langsung: ${e.params.join(", ") || "tanpa parameter"}.`,
            image: `/og/docs/${id}.png`,
            url: `/playground?path=${encodeURIComponent(id)}`
          }
        : this.pageMeta("/playground");
      this.servePage(req, res, "playground.html", 200, meta, SECURITY);
      return true;
    }
    // paste
    if (p === "/paste" && isGet) {
      this.servePage(req, res, "paste.html", 200, this.pageMeta("/paste"), SECURITY);
      return true;
    }
    let m;
    if ((m = /^\/p\/([a-z0-9]{4,16})(\/raw)?$/i.exec(p)) && isGet) {
      const v = paste.get(m[1], {
        count: !m[2] && req.method === "GET" && !BOT_UA.test(req.headers["user-agent"] || "")
      });
      if (!v) {
        this.servePage(req, res, "404.html", 404, this.pageMeta("/404"), SECURITY);
        return true;
      }
      if (m[2]) {
        res.writeHead(200, {
          ...SECURITY,
          "Content-Type": "text/plain; charset=utf-8",
          "Content-Disposition": "inline"
        });
        res.end(v.code);
        return true;
      }
      this.servePage(req, res, "paste-view.html", 200, this.pasteMeta(v), SECURITY);
      return true;
    }

    // API publik (baca saja)
    if (p === "/api/docs/tree" && isGet) {
      const q = Object.fromEntries(url.searchParams);
      const d = this.docsTree({ path: q.path, q: q.q, page: q.page, size: q.size });
      sendJson(res, d ? 200 : 404, d ?? { error: "Path tidak ditemukan." });
      return true;
    }
    if (p === "/api/docs/entry" && isGet) {
      const d = this.docsEntry(url.searchParams.get("id"));
      sendJson(res, d ? 200 : 404, d ?? { error: "Endpoint tidak ditemukan." });
      return true;
    }
    if ((m = /^\/api\/paste\/([a-z0-9]{4,16})$/i.exec(p)) && isGet) {
      const v = paste.get(m[1]);
      sendJson(res, v ? 200 : 404, v ?? { error: "Paste tidak ditemukan atau sudah kedaluwarsa." });
      return true;
    }
    if (p === "/api/site/session" && isGet) {
      sendJson(res, 200, { authed: authed(), brand: brand() });
      return true;
    }

    // API yang butuh login
    const guarded =
      p === "/api/docs/try" || p === "/api/paste" || /^\/api\/paste\/[a-z0-9]+$/i.test(p);
    if (!guarded) return false;
    if (!authed()) {
      sendJson(res, 401, { error: "Belum login." });
      return true;
    }
    if (req.method !== "GET" && req.headers["x-requested-with"] !== "webui") {
      sendJson(res, 403, { error: "Header X-Requested-With wajib." });
      return true;
    }
    try {
      if (p === "/api/docs/try" && req.method === "POST") {
        sendJson(res, 200, await this.tryEndpoint(await readBody(req, 65536), clientIp(req)));
      } else if (p === "/api/paste" && req.method === "GET") {
        sendJson(res, 200, {
          items: paste.list(),
          langs: paste.LANGS,
          expire: Object.keys(paste.EXPIRE)
        });
      } else if (p === "/api/paste" && req.method === "POST") {
        const v = paste.create(await readBody(req, 600_000));
        sendJson(res, 200, { ok: true, key: v.key, url: `/p/${v.key}` });
      } else if (req.method === "DELETE" && (m = /^\/api\/paste\/([a-z0-9]+)$/i.exec(p))) {
        sendJson(res, 200, { ok: paste.remove(m[1].toLowerCase()) });
      } else sendJson(res, 405, { error: "Metode tidak didukung." });
    } catch (e) {
      sendJson(res, e.status || 500, { error: e.message || "Gagal." });
    }
    return true;
  }
}
const siteService = new SiteService();
const origin = siteService.origin;
const metaTags = siteService.metaTags;
const injectMeta = siteService.injectMeta;
const pageMeta = siteService.pageMeta;
const sendHtml = siteService.sendHtml;
const readPage = siteService.readPage;
const servePage = siteService.servePage;
const crawlerStub = siteService.crawlerStub;
const catalog = siteService.catalog;
const kindOf = siteService.kindOf;
const brief = siteService.brief;
const docsTree = siteService.docsTree;
const docsEntry = siteService.docsEntry;
const docsMeta = siteService.docsMeta;
const pasteMeta = siteService.pasteMeta;
const serveOg = siteService.serveOg;
const hueOf = siteService.hueOf;
const tryAllowed = siteService.tryAllowed;
const tryEndpoint = siteService.tryEndpoint;
const handle = siteService.handle;

const attr = s =>
  String(s ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");








/* ───────────── katalog API → pohon folder/file ───────────── */
let CAT = null;

const cleanPath = p =>
  String(p ?? "")
    .split("/")
    .filter(s => /^[\w.-]+$/.test(s))
    .join("/");





/* ───────────── meta per jalur docs / playground / paste ───────────── */


/* ───────────── gambar OG ───────────── */


/* ───────────── proxy "coba API" (wajib login) ───────────── */
const tryHits = new TtlMap({ max: 5000, ttl: 60e3 });


/* ───────────── router ───────────── */

export {
  handle,
  pageMeta,
  injectMeta,
  crawlerStub,
  servePage,
  sendHtml,
  readPage,
  BOT_UA,
  PAGE_META,
  docsTree,
  docsEntry,
  catalog
};

export { siteService };
