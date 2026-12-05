// Uji UI: setiap halaman dimuat di jsdom terhadap server nyata; tidak boleh ada error JS, elemen kunci harus terisi.
import fs from "fs";
import os from "os";
import path from "path";
import { JSDOM, VirtualConsole } from "jsdom";
const work = fs.mkdtempSync(path.join(os.tmpdir(), "zapo-ui-"));
process.chdir(work);
process.env.WEB_TOKEN = "token-ui-1234567890";
process.env.PORT = String(30000 + Math.floor(Math.random() * 20000));
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const { app } = await import(`${root}/src/core/state.js`);
const { installLogCapture } = await import(`${root}/src/ui/logger.js`);
const { startWebServer, stopWebServer } = await import(`${root}/src/server/index.js`);
installLogCapture();
const cmd = {
  name: "ping",
  aliases: ["p"],
  category: "General",
  description: "uji <img src=x onerror=alert(1)>",
  owner: true
};
app.config = { name: "UjiBot", owner: ["6281234567890"], anticall: true, web: {} };
app.db = {
  user: {
    "6285550001111@s.whatsapp.net": {
      name: "<script>alert(1)</script>Alice",
      exp: 5,
      premium: { status: true }
    }
  },
  group: { "1203@g.us": { name: "<b>Grup</b>", antilink: true } }
};
app.runtime.loader = {
  commandMap: new Map([
    ["ping", cmd],
    ["p", cmd]
  ])
};
app.runtime.pairing.qr = "2@abc,def,ghi,jkl";
app.runtime.pairing.qrAt = Date.now();
app.runtime.pairing.registered = false;
await startWebServer();
const base = `http://127.0.0.1:${process.env.PORT}`;
const login = await fetch(`${base}/api/login`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ token: process.env.WEB_TOKEN })
});
const cookie = login.headers.get("set-cookie").split(";")[0];
console.log("[ui] login ok:", login.status);

let pass = 0,
  fail = 0;
const ok = (c, n) => {
  c ? (pass++, console.log("  ✓", n)) : (fail++, console.log("  ✗", n));
};

async function openPage(p) {
  const errors = [];
  const vc = new VirtualConsole();
  vc.on("jsdomError", e => errors.push(e.message));
  vc.on("error", e => errors.push(String(e)));
  const html = await (await fetch(base + p, { headers: { Cookie: cookie } })).text();
  const dom = new JSDOM(html, {
    url: base + p,
    runScripts: "dangerously",
    pretendToBeVisual: true,
    virtualConsole: vc
  });
  const w = dom.window;
  w.fetch = (u, o = {}) =>
    fetch(new URL(u, base + p), { ...o, headers: { ...(o.headers || {}), Cookie: cookie } });
  w.EventSource = class {
    constructor(u) {
      this.u = u;
      setTimeout(() => this.onopen?.(), 10);
    }
    close() {}
  };
  w.matchMedia = () => ({
    matches: false,
    addEventListener() {},
    removeEventListener() {},
    addListener() {},
    removeListener() {}
  });
  w.ResizeObserver = class {
    observe() {}
    disconnect() {}
  };
  w.structuredClone = structuredClone;
  w.alert = () => errors.push("alert dipanggil (XSS!)");
  w.confirm = () => true;
  const scripts = [...w.document.querySelectorAll("script[src]")].map(s => s.getAttribute("src"));
  for (const src of scripts) {
    const el = w.document.createElement("script");
    el.setAttribute("data-t", "1");
    el.textContent = await (await fetch(base + src)).text();
    w.document.body.appendChild(el);
  }
  w.document.dispatchEvent(new w.Event("DOMContentLoaded"));
  await new Promise(r => setTimeout(r, 900));
  return { w, d: w.document, errors };
}

for (const [p, name, check] of [
  [
    "/",
    "Dashboard",
    d =>
      /Online|connecting|starting/.test(d.querySelector("#cards")?.textContent || "") === false
        ? d.querySelectorAll("#cards .card").length >= 5
        : d.querySelectorAll("#cards .card").length >= 5
  ],
  [
    "/logs",
    "Live Log",
    d => d.querySelector("#log") && d.querySelector("#st").textContent === "live"
  ],
  [
    "/start",
    "Start & Pairing",
    d =>
      d.querySelector("#qrbox img")?.src.startsWith("data:image/png") &&
      d.querySelector("#mig") &&
      d.querySelector("#pf")
  ],
  [
    "/stats",
    "Stats",
    d => d.querySelectorAll("#kpis .card").length >= 6 && d.querySelector("#cMem svg")
  ],
  ["/jadibot", "Jadibot", d => d.querySelector("#rows")?.textContent.includes("Belum ada jadibot")],
  [
    "/commands",
    "Perintah",
    d =>
      d.querySelector("#rows")?.textContent.includes("ping") &&
      d.querySelector("#cnt").textContent.includes("1 / 1")
  ],
  [
    "/groups",
    "Grup",
    d => d.querySelector("#rows")?.textContent.includes("Grup") && d.querySelector("#rows .badge")
  ],
  [
    "/users",
    "User",
    d => d.querySelector("#rows")?.textContent.includes("Alice") && d.querySelector("#rows .b-ok")
  ],
  [
    "/appearance",
    "Tampilan",
    d =>
      d.querySelectorAll("#mHeader button").length === 7 &&
      d.querySelectorAll(".fontopt").length >= 10 &&
      d.querySelector("#mPrev")?.textContent.length > 40
  ],
  ["/settings", "Pengaturan", d => d.querySelectorAll("#tg input[type=checkbox]").length >= 8]
]) {
  const { d, errors } = await openPage(p);
  ok(
    errors.length === 0,
    `${name}: tanpa error JS${errors.length ? " → " + errors.join(" | ").slice(0, 200) : ""}`
  );
  ok(Boolean(check(d)), `${name}: konten terisi`);
  ok(
    !d.querySelector("script:not([src]):not([data-t])") &&
      !d.querySelector("img[onerror]") &&
      d.querySelectorAll("img[src='x']").length === 0,
    `${name}: tidak ada XSS (data dari DB di-escape)`
  );
  ok(
    d.querySelector(".side") && d.querySelectorAll(".sb-nav a").length === 13,
    `${name}: navigasi 13 menu`
  );
}
// login page
{
  const { d, errors } = await openPage("/login");
  ok(errors.length === 0 && Boolean(d.querySelector("#f")), "Login: form tampil tanpa error");
}

// ── Fitur On/Off: pohon direktori + paginasi ──
{
  const mk = (cat, dir, n) =>
    Array.from({ length: n }, (_, i) => ({
      name: `${dir}cmd${i}`,
      description: "d",
      filePath: path.join(process.cwd(), "plugins", dir, `file${i}.js`),
      category: cat
    }));
  app.runtime.loader.getCommandsByCategory = () => ({
    Tools: mk("Tools", "tools", 20),
    Game: mk("Game", "game", 10)
  });
  const { w, d, errors } = await openPage("/features");
  ok(errors.length === 0, "Fitur: tanpa error JS " + errors.join("|"));
  ok(
    d.querySelectorAll(".ftree-cat").length >= 1 &&
      d.querySelector(".ftree-dir")?.textContent.includes("plugins/"),
    "Fitur: pohon kategori → folder → file"
  );
  ok(d.querySelector(".ftree-fn")?.textContent.includes("file"), "Fitur: baris file tampil");
  ok(
    d.querySelectorAll(".ftree-file").length === 12,
    "Fitur: 12 file per halaman (" + d.querySelectorAll(".ftree-file").length + ")"
  );
  ok(d.querySelector(".pgbar")?.textContent.includes("1 / 3"), "Fitur: pager 1 / 3");
  d.querySelector('[data-pg="3"]').click();
  ok(
    d.querySelectorAll(".ftree-file").length === 6 &&
      d.querySelector(".pgbar")?.textContent.includes("3 / 3"),
    "Fitur: halaman terakhir 6 file"
  );
  const fq = d.querySelector("#fq");
  fq.value = "game";
  fq.dispatchEvent(new w.Event("input"));
  ok(
    d.querySelectorAll(".ftree-file").length === 10 && !d.querySelector(".pgbar"),
    "Fitur: cari → hasil tanpa pager bila muat satu halaman"
  );
}

console.log(`\nHASIL: ${pass} lulus, ${fail} gagal`);
await stopWebServer();
process.exit(fail ? 1 : 0);
