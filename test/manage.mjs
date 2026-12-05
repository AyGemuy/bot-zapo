// Uji kelola grup & user lewat dashboard: API (sock tiruan) + UI (jsdom): edit grup, foto, anggota berhalaman,
// kick/promote/demote, info user + inventory, ban/premium/owner.
import fs from "fs";
import os from "os";
import path from "path";
import { JSDOM, VirtualConsole } from "jsdom";
const work = fs.mkdtempSync(path.join(os.tmpdir(), "zapo-manage-"));
process.chdir(work);
process.env.WEB_TOKEN = "token-manage-1234567890";
process.env.PORT = String(30000 + Math.floor(Math.random() * 20000));
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const { app } = await import(`${root}/src/core/state.js`);
const { installLogCapture } = await import(`${root}/src/ui/logger.js`);
const { startWebServer } = await import(`${root}/src/server/index.js`);
installLogCapture();

const G = "120363000000000001@g.us";
const BOT = "6280000000000@s.whatsapp.net";
const mk = (n, admin = null, extra = {}) => ({
  id: `62811${String(n).padStart(7, "0")}@s.whatsapp.net`,
  admin,
  ...extra
});
// 1 pembuat, 2 admin, 1 bot (admin), 1 anggota via LID, 27 anggota biasa → 32 anggota
const participants = [
  mk(1, "superadmin"),
  mk(2, "admin"),
  mk(3, "admin"),
  { id: BOT, admin: "admin" },
  { id: "9990001@lid", lid: "9990001@lid", phoneNumber: undefined, admin: null },
  ...Array.from({ length: 27 }, (_, i) => mk(10 + i))
];
const calls = [];
let meta = {
  id: G,
  subject: "Grup <b>Uji</b>",
  desc: "Deskripsi awal",
  size: participants.length,
  creation: 1700000000,
  ownerPn: participants[0].id,
  announce: false,
  restrict: false,
  participants
};
let sockOpen = true;
const sock = {
  user: { id: "6280000000000:7@s.whatsapp.net", name: "Bot" },
  client: { getState: () => ({ connected: true }) },
  store: { groupMetadata: {} },
  cachedGroupMetadata: async () => undefined,
  groupMetadata: async jid => {
    calls.push(["groupMetadata", jid]);
    return JSON.parse(JSON.stringify(meta));
  },
  groupFetchAllParticipating: async () => ({ [G]: meta }),
  groupUpdateSubject: async (jid, s) => {
    calls.push(["subject", jid, s]);
    meta.subject = s;
  },
  groupUpdateDescription: async (jid, d) => {
    calls.push(["desc", jid, d]);
    meta.desc = d ?? "";
  },
  updateProfilePicture: async (jid, buf) =>
    calls.push(["pp", jid, Buffer.isBuffer(buf) ? buf.length : -1]),
  removeProfilePicture: async jid => calls.push(["ppdel", jid]),
  profilePictureUrl: async () => {
    throw new Error("item-not-found");
  },
  groupParticipantsUpdate: async (jid, list, action) => {
    calls.push(["parts", jid, list, action]);
    if (list.some(j => j.startsWith("62811000099")))
      return list.map(j => ({ status: "403", jid: j }));
    for (const j of list) {
      const i = meta.participants.findIndex(p => p.id === j);
      if (i < 0) continue;
      if (action === "remove") meta.participants.splice(i, 1);
      else meta.participants[i].admin = action === "promote" ? "admin" : null;
    }
    meta.size = meta.participants.length;
    return list.map(j => ({ status: "200", jid: j }));
  }
};
app.config = {
  name: "UjiBot",
  owner: ["6281234567890"],
  author: { number: "6281234567890" },
  web: {}
};
app.db = {
  user: {
    "628110000010@s.whatsapp.net": {
      name: "<img src=x onerror=alert(1)>Eve",
      exp: 20,
      level: 3,
      money: 5000,
      premium: { status: false, expiredAt: null },
      inventory: { ores: { coal: 4, iron: 0 }, fish: { tuna: 2 } },
      equipped: { weapon: "sword_iron", armor: null },
      pet: "kucing"
    }
  },
  group: { [G]: { name: "Grup", antilink: true } }
};
app.runtime.mainSock = sock;
app.runtime.connection = { status: "open", since: Date.now(), reason: null, code: null };
await startWebServer();
const base = `http://127.0.0.1:${process.env.PORT}`;
const login = await fetch(`${base}/api/login`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ token: process.env.WEB_TOKEN })
});
const cookie = login.headers.get("set-cookie").split(";")[0];
let pass = 0,
  fail = 0;
const ok = (c, n) => {
  c ? (pass++, console.log("  ✓", n)) : (fail++, console.log("  ✗", n));
};
const call = async (p, { method = "GET", body } = {}) => {
  const r = await fetch(base + p, {
    method,
    headers: {
      Cookie: cookie,
      "X-Requested-With": "webui",
      ...(body ? { "Content-Type": "application/json" } : {})
    },
    body: body ? JSON.stringify(body) : undefined
  });
  const t = await r.text();
  let j = null;
  try {
    j = JSON.parse(t);
  } catch {}
  return { status: r.status, json: j, text: t };
};
const enc = encodeURIComponent;

console.log("== API grup ==");
let r = await call(`/api/groups/${enc(G)}`);
ok(r.status === 200 && r.json.subject === "Grup <b>Uji</b>" && r.json.size === 32, "detail grup");
ok(
  r.json.botAdmin === true && r.json.admins === 4 && r.json.ownerNumber === "628110000001",
  "bot admin, jumlah admin, pembuat"
);
ok(
  r.json.features.includes("antilink") && r.json.picture === null,
  "fitur dari DB; tanpa foto → null"
);
ok((await call(`/api/groups/${enc("abc")}`)).status === 400, "ID grup tidak valid → 400");
r = await call(`/api/groups/${enc(G)}/members?page=1&limit=10`);
ok(
  r.json.total === 32 && r.json.pages === 4 && r.json.members.length === 10,
  "anggota: pagination 32 → 4 halaman"
);
ok(
  r.json.members[0].role === "superadmin" && r.json.members[1].role === "admin",
  "admin diurutkan paling atas"
);
r = await call(`/api/groups/${enc(G)}/members?page=4&limit=10`);
ok(r.json.members.length === 2, "halaman terakhir berisi sisa");
r = await call(`/api/groups/${enc(G)}/members?q=62811000001&limit=100`);
ok(
  r.json.total >= 10 && r.json.members.every(m => m.number.includes("62811000001")),
  "cari anggota"
);
r = await call(`/api/groups/${enc(G)}/members?role=admin&limit=100`);
ok(r.json.total === 4, "filter admin saja");
r = await call(`/api/groups/${enc(G)}/members?role=admin&limit=100`);
ok(
  r.json.members.filter(m => m.self).length === 1 && r.json.members.find(m => m.self).jid === BOT,
  "baris bot ditandai self"
);
r = await call(`/api/groups/${enc(G)}/members?q=9990001`);
const lidm = r.json.members[0];
ok(
  lidm && lidm.numberKnown === false && lidm.lid === "9990001@lid",
  "anggota LID ditandai nomor belum diketahui"
);
r = await call(`/api/groups/${enc(G)}/members?q=628110000010`);
ok(
  r.json.members[0].inDb === true && r.json.members[0].name.includes("Eve"),
  "anggota yang ada di DB membawa nama"
);

r = await call(`/api/groups/${enc(G)}/edit`, {
  method: "POST",
  body: { subject: "  Nama Baru  ", desc: "Desk baru" }
});
ok(
  r.status === 200 && meta.subject === "Nama Baru" && meta.desc === "Desk baru",
  "edit nama + deskripsi dikirim ke WhatsApp"
);
r = await call(`/api/groups/${enc(G)}/edit`, { method: "POST", body: { desc: "" } });
ok(r.status === 200 && calls.at(-1)[2] === null, "deskripsi kosong → null (dihapus)");
ok(
  (await call(`/api/groups/${enc(G)}/edit`, { method: "POST", body: { subject: "  " } })).status ===
    400,
  "nama kosong ditolak"
);
ok(
  (await call(`/api/groups/${enc(G)}/edit`, { method: "POST", body: { subject: "x".repeat(101) } }))
    .status === 400,
  "nama >100 karakter ditolak"
);
ok(
  (await call(`/api/groups/${enc(G)}/edit`, { method: "POST", body: {} })).status === 400,
  "edit tanpa isi ditolak"
);
const live = (await call("/api/groups?refresh=1")).json;
ok(live.groups[0].subject === "Nama Baru", "daftar grup ikut nama baru");

// foto: PNG 1x1 → server memotong ke persegi JPEG lalu mengirim buffer
const png1 =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
r = await call(`/api/groups/${enc(G)}/picture`, { method: "POST", body: { dataUrl: png1 } });
const ppCall = calls.find(c => c[0] === "pp");
ok(
  r.status === 200 && ppCall && ppCall[1] === G && ppCall[2] > 100,
  "ganti foto grup: dikirim ke WhatsApp untuk jid grup"
);
ok(
  (
    await call(`/api/groups/${enc(G)}/picture`, {
      method: "POST",
      body: { dataUrl: "data:text/html;base64,AAAA" }
    })
  ).status === 400,
  "foto bukan gambar ditolak"
);
ok(
  (
    await call(`/api/groups/${enc(G)}/picture`, {
      method: "POST",
      body: { dataUrl: "data:image/png;base64,AAAA" }
    })
  ).status === 400,
  "gambar rusak ditolak (400, bukan 500)"
);
r = await call(`/api/groups/${enc(G)}/picture`, { method: "POST", body: { remove: true } });
ok(r.status === 200 && calls.some(c => c[0] === "ppdel" && c[1] === G), "hapus foto grup");

console.log("== API kick / promote / demote ==");
const victim = participants.find(p => p.id.endsWith("0000015@s.whatsapp.net")).id;
r = await call(`/api/groups/${enc(G)}/members/kick`, { method: "POST", body: { jids: [victim] } });
ok(r.json.ok === true && !meta.participants.some(p => p.id === victim), "kick anggota");
r = await call(`/api/groups/${enc(G)}/members/kick`, { method: "POST", body: { jids: [BOT] } });
ok(
  r.json.ok === false && /bot sendiri/.test(r.json.results[0].error),
  "bot tidak bisa kick dirinya sendiri"
);
r = await call(`/api/groups/${enc(G)}/members/kick`, {
  method: "POST",
  body: { jids: [participants[0].id] }
});
ok(
  r.json.ok === false && /Pembuat/.test(r.json.results[0].error),
  "pembuat grup tidak bisa di-kick"
);
r = await call(`/api/groups/${enc(G)}/members/kick`, {
  method: "POST",
  body: { jids: ["62899999999@s.whatsapp.net"] }
});
ok(
  r.json.ok === false && /Bukan anggota/.test(r.json.results[0].error),
  "non-anggota ditolak sebelum menyentuh WhatsApp"
);
const before = calls.length;
r = await call(`/api/groups/${enc(G)}/members/kick`, { method: "POST", body: { jids: [] } });
ok(r.status === 400 && calls.length === before, "kick tanpa target → 400");
const pro = participants.find(p => p.id.endsWith("0000011@s.whatsapp.net")).id;
r = await call(`/api/groups/${enc(G)}/members/promote`, { method: "POST", body: { jids: [pro] } });
ok(
  r.json.ok === true && meta.participants.find(p => p.id === pro).admin === "admin",
  "promote jadi admin"
);
r = await call(`/api/groups/${enc(G)}/members/promote`, { method: "POST", body: { jids: [pro] } });
ok(
  r.json.ok === false && /Sudah/.test(r.json.results[0].error),
  "promote admin yang sudah admin ditolak"
);
r = await call(`/api/groups/${enc(G)}/members/demote`, { method: "POST", body: { jids: [pro] } });
ok(r.json.ok === true && meta.participants.find(p => p.id === pro).admin === null, "demote");
r = await call(`/api/groups/${enc(G)}/members/ban`, { method: "POST", body: { jids: [pro] } });
ok(r.status === 404, "aksi anggota tak dikenal → 404");
r = await call(`/api/groups/${enc(G)}/members/kick`, {
  method: "POST",
  body: { jids: ["62811000099@s.whatsapp.net"] }
});
ok(r.json.ok === false, "anggota tak dikenal oleh grup tidak lolos (cek di sisi server)");
meta.participants.push({ id: "62811000099@s.whatsapp.net", admin: null });
r = await call(`/api/groups/${enc(G)}/members/kick`, {
  method: "POST",
  body: { jids: ["62811000099@s.whatsapp.net"] }
});
ok(
  r.json.ok === false && /403/.test(r.json.results[0].error),
  "penolakan WhatsApp (403) diteruskan ke UI"
);
app.runtime.connection.status = "closed";
ok((await call(`/api/groups/${enc(G)}`)).status === 503, "bot offline → 503 jelas");
app.runtime.connection.status = "open";

console.log("== API user ==");
const EVE = "628110000010@s.whatsapp.net";
r = await call(`/api/users/${enc(EVE)}`);
ok(
  r.json.exists && r.json.level === 3 && r.json.money === 5000 && r.json.itemsTotal === 6,
  "info user + total item"
);
ok(
  r.json.inventory.ores.coal === 4 && r.json.equipped.weapon === "sword_iron",
  "inventory & equipped"
);
ok(
  r.json.extra.some(([k, v]) => k === "pet" && v === "kucing"),
  "field tambahan ikut tampil"
);
ok(!JSON.stringify(r.json).includes("password"), "tidak ada rahasia");
r = await call(`/api/users/${enc("62855500009999@s.whatsapp.net")}`);
ok(r.status === 200 && r.json.exists === false, "user belum di DB → exists:false (bukan 404)");
ok((await call(`/api/users/${enc("bukan-jid")}`)).status === 400, "ID user tidak valid → 400");

r = await call(`/api/users/${enc(EVE)}/ban`, {
  method: "POST",
  body: { value: true, reason: "spam" }
});
ok(r.json.banned === true && app.db.user[EVE].banReason === "spam", "ban dengan alasan");
r = await call(`/api/users/${enc(EVE)}/ban`, { method: "POST", body: { value: false } });
ok(r.json.banned === false && app.db.user[EVE].banReason === "", "unban menghapus alasan");
r = await call(`/api/users/${enc(EVE)}/premium`, { method: "POST", body: { duration: "7hari" } });
const e1 = app.db.user[EVE].premium.expiredAt;
ok(
  app.db.user[EVE].premium.status === true && Math.abs(e1 - (Date.now() + 7 * 864e5)) < 5000,
  "tambah premium 7 hari"
);
await call(`/api/users/${enc(EVE)}/premium`, { method: "POST", body: { duration: "1bulan" } });
ok(
  Math.abs(app.db.user[EVE].premium.expiredAt - (e1 + 30 * 864e5)) < 5000,
  "premium aktif diperpanjang dari sisa masa aktif"
);
await call(`/api/users/${enc(EVE)}/premium`, { method: "POST", body: { duration: "permanen" } });
ok(app.db.user[EVE].premium.expiredAt === Number.MAX_SAFE_INTEGER, "premium permanen");
await call(`/api/users/${enc(EVE)}/premium`, { method: "POST", body: { duration: "3hari" } });
ok(
  app.db.user[EVE].premium.expiredAt === Number.MAX_SAFE_INTEGER,
  "permanen tidak dipendekkan oleh tambah durasi"
);
ok(
  (await call(`/api/users/${enc(EVE)}/premium`, { method: "POST", body: { duration: "banyak" } }))
    .status === 400,
  "durasi ngawur ditolak"
);
r = await call(`/api/users/${enc(EVE)}/premium`, { method: "POST", body: { remove: true } });
ok(
  app.db.user[EVE].premium.status === false && r.json.premiumInfo.status === false,
  "cabut premium"
);
r = await call(`/api/users/${enc(EVE)}/owner`, { method: "POST", body: { value: true } });
ok(
  r.json.owner === true &&
    app.db.user[EVE].ownerAcces === true &&
    app.config.owner.includes("628110000010"),
  "jadikan owner (db + config)"
);
ok(
  (await call(`/api/users?filter=owner`)).json.users.some(u => u.id === EVE),
  "filter owner di daftar user"
);
r = await call(`/api/users/${enc(EVE)}/ban`, { method: "POST", body: { value: true } });
ok(r.status === 409, "owner tidak bisa di-ban");
r = await call(`/api/users/${enc(EVE)}/owner`, { method: "POST", body: { value: false } });
ok(r.json.owner === false && !app.config.owner.includes("628110000010"), "cabut owner");
r = await call(`/api/users/${enc("6281234567890@s.whatsapp.net")}/owner`, {
  method: "POST",
  body: { value: false }
});
ok(
  r.status === 409 && app.config.owner.includes("6281234567890"),
  "owner utama tidak bisa dicabut"
);
const NEW = "62855500001234@s.whatsapp.net";
r = await call(`/api/users/${enc(NEW)}/ban`, {
  method: "POST",
  body: { value: true, reason: "x" }
});
ok(
  r.status === 200 && app.db.user[NEW]?.banned === true,
  "ban user yang belum pernah pakai bot (dibuat otomatis)"
);
ok(
  (await call(`/api/users/${enc(EVE)}/hapus`, { method: "POST", body: {} })).status === 404,
  "aksi user tak dikenal → 404"
);

console.log("== API reaksi ==");
r = await call("/api/custom");
ok(
  r.json.reactions?.wait === "⏳" &&
    r.json.reactions.defaults.error === "❌" &&
    r.json.reactions.auto === false,
  "GET /api/custom memuat reaksi + bawaan"
);
r = await call("/api/custom/reactions", {
  method: "POST",
  body: { wait: "🕒", error: "💥", auto: true }
});
ok(
  r.status === 200 &&
    r.json.reactions.wait === "🕒" &&
    r.json.reactions.error === "💥" &&
    r.json.reactions.auto === true &&
    r.json.reactions.success === "✅",
  "simpan sebagian: yang lain tetap"
);
r = await call("/api/custom/reactions", { method: "POST", body: { success: "yes" } });
ok(r.status === 400 && /satu emoji/.test(r.text), "emoji tidak valid → 400 dengan pesan jelas");
r = await call("/api/custom/reactions", { method: "POST", body: { reset: true } });
ok(r.json.reactions.wait === "⏳" && r.json.reactions.auto === false, "reset");

console.log("== API merek ==");
r = await call("/api/custom");
ok(
  r.json.brand?.footer === true &&
    r.json.brand.title === false &&
    r.json.brand.forwarded === false &&
    r.json.brand.defaults.footer === true,
  "GET /api/custom memuat pengaturan merek (bawaan minimal)"
);
r = await call("/api/custom/brand", { method: "POST", body: { footer: false, forwarded: true } });
ok(
  r.status === 200 &&
    r.json.brand.footer === false &&
    r.json.brand.forwarded === true &&
    r.json.brand.title === false,
  "simpan sebagian"
);
r = await call("/api/custom/brand", { method: "POST", body: { reset: true } });
ok(r.json.brand.footer === true && r.json.brand.forwarded === false, "reset merek");

console.log("== UI (jsdom) ==");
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
  const confirms = [];
  w.confirm = m => (confirms.push(m), true);
  for (const src of [...w.document.querySelectorAll("script[src]")].map(s =>
    s.getAttribute("src")
  )) {
    const el = w.document.createElement("script");
    el.setAttribute("data-t", "1");
    el.textContent = await (await fetch(base + src)).text();
    w.document.body.appendChild(el);
  }
  w.document.dispatchEvent(new w.Event("DOMContentLoaded"));
  await new Promise(r => setTimeout(r, 900));
  return { w, d: w.document, errors, confirms };
}
const wait = ms => new Promise(r => setTimeout(r, ms));
const click = (w, el) => el.dispatchEvent(new w.MouseEvent("click", { bubbles: true }));

{
  // reset keadaan grup untuk UI
  meta.participants = JSON.parse(JSON.stringify(participants));
  meta.size = meta.participants.length;
  meta.subject = "Grup UI";
  meta.desc = "Desk UI";
  calls.length = 0;
  const { w, d, errors, confirms } = await openPage("/groups");
  const btn = d.querySelector("#rows button");
  ok(!!btn && /Kelola/.test(btn.textContent), "grup: tombol Kelola ada");
  click(w, btn);
  await wait(500);
  const dl = d.querySelector(".dlg");
  ok(
    !!dl &&
      d.querySelector("#g_name")?.value === "Grup UI" &&
      d.querySelector("#g_desc")?.value === "Desk UI",
    "dialog grup terisi nama & deskripsi"
  );
  d.querySelector("#g_name").value = "Nama dari UI";
  click(w, d.querySelector("#g_save"));
  await wait(500);
  ok(
    calls.some(c => c[0] === "subject" && c[2] === "Nama dari UI") &&
      !calls.some(c => c[0] === "desc"),
    "simpan hanya mengirim field yang berubah"
  );
  click(
    w,
    [...d.querySelectorAll("[data-tab]")].find(b => b.dataset.tab === "mem")
  );
  await wait(600);
  ok(d.querySelectorAll("#memBody tr[data-i]").length === 15, "anggota: 15 baris per halaman");
  ok(/1 \/ 3/.test(d.querySelector("#pg").textContent), "anggota: indikator halaman 1 / 3");
  click(w, d.querySelector("#next"));
  await wait(500);
  ok(
    /2 \/ 3/.test(d.querySelector("#pg").textContent) && !d.querySelector("#prev").disabled,
    "tombol berikutnya pindah halaman"
  );
  click(w, d.querySelector("#prev"));
  await wait(400);
  const selfBtns = [...d.querySelectorAll("#memBody tr")]
    .filter(tr => [...tr.querySelectorAll(".badge")].some(b => b.textContent === "bot"))
    .flatMap(tr => [
      ...tr.querySelectorAll("button[data-a=kick],button[data-a=demote],button[data-a=promote]")
    ]);
  ok(
    selfBtns.length === 2 && selfBtns.every(b => b.disabled),
    "baris bot: kick/demote dinonaktifkan"
  );
  const kickBtn = [...d.querySelectorAll("#memBody button[data-a=kick]")].find(b => !b.disabled);
  const row = kickBtn.closest("tr");
  click(w, kickBtn);
  await wait(600);
  ok(
    confirms.some(m => /Keluarkan/.test(m)) &&
      calls.some(c => c[0] === "parts" && c[3] === "remove"),
    "kick lewat UI minta konfirmasi lalu memanggil WhatsApp"
  );
  ok(
    row && d.querySelectorAll("#memBody tr[data-i]").length >= 1,
    "daftar anggota dimuat ulang setelah kick"
  );
  const infoBtn = d.querySelector("#memBody button[data-a=info]");
  click(w, infoBtn);
  await wait(500);
  ok(
    d.querySelectorAll(".dlg").length === 2,
    "tombol Info anggota membuka dialog user di atas dialog grup"
  );
  w.document.dispatchEvent(new w.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  await wait(100);
  ok(d.querySelectorAll(".dlg").length === 1, "Esc menutup dialog paling atas saja");
  ok(
    errors.length === 0,
    "grup: tanpa error JS" + (errors.length ? " → " + errors.join(" | ").slice(0, 200) : "")
  );
}
{
  const { w, d, errors, confirms } = await openPage("/users");
  const eveRow = [...d.querySelectorAll("#rows tr")].find(tr => tr.textContent.includes("Eve"));
  ok(!!eveRow, "user: Eve tampil di daftar");
  ok(
    !d.querySelector("img[onerror]") && !d.querySelector("#rows img"),
    "user: nama berisi HTML di-escape"
  );
  click(w, eveRow.querySelector("[data-a=info]"));
  await wait(500);
  ok(
    d.querySelector(".dlg") && /Level/.test(d.querySelector(".dlg").textContent),
    "dialog info user tampil"
  );
  ok(!d.querySelector(".dlg img[onerror]"), "dialog user: tanpa XSS");
  click(w, d.querySelector("[data-tab=inv]"));
  await wait(150);
  const items = [...d.querySelectorAll(".inv-item")].map(e => e.textContent);
  ok(
    items.some(t => /Coal/.test(t) && /4/.test(t)) &&
      items.some(t => /Tuna/.test(t)) &&
      !items.some(t => /Iron/.test(t)),
    "inventory: item >0 saja secara default"
  );
  const sw = d.querySelector("#inv_all");
  sw.checked = true;
  sw.dispatchEvent(new w.Event("change", { bubbles: true }));
  await wait(100);
  ok(
    [...d.querySelectorAll(".inv-item")].some(e => /Iron/.test(e.textContent)),
    "toggle menampilkan item kosong"
  );
  click(w, d.querySelector("[data-tab=act]"));
  await wait(150);
  d.querySelector("#prem_dur").value = "30hari";
  click(w, d.querySelector("#a_prem"));
  await wait(600);
  ok(app.db.user[EVE].premium.status === true, "UI: tambah premium");
  d.querySelector("#ban_reason").value = "uji";
  click(w, d.querySelector("#a_ban"));
  await wait(600);
  ok(
    app.db.user[EVE].banned === true && app.db.user[EVE].banReason === "uji",
    "UI: ban dengan alasan"
  );
  click(w, d.querySelector("#a_owner"));
  await wait(600);
  ok(
    confirms.some(m => /OWNER/.test(m)),
    "UI: jadikan owner meminta konfirmasi tegas"
  );
  ok(
    errors.length === 0,
    "user: tanpa error JS" + (errors.length ? " → " + errors.join(" | ").slice(0, 200) : "")
  );
}
console.log(`\nHASIL: ${pass} lulus, ${fail} gagal`);
process.exit(fail ? 1 : 0);
