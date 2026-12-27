// Fallback kartu/gambar: bila API maker/canvas gagal (HTTP 500, jaringan, atau badan bukan gambar), kartu dibuat ulang
// sebagai HTML bertema modern lalu dirender lewat html2img adaptif (src/render). Brat video memakai ffmpeg.
// Dipasang SEKALI sebagai interceptor axios (install) sehingga semua plugin/handler yang memanggil API itu terlindungi
// tanpa mengubah kode pemanggilnya.
import { execFile } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import axios from "axios";
import * as ffmpeg from "@/media/ffmpeg.js";
import { renderCard } from "@/media/card-ffmpeg.js";
import { renderHtml } from "@/render/index.js";

import { TtlMap } from "@/helper/ttlmap.js";
const run = promisify(execFile);

const stats = { hits: 0, fail: 0, last: null };

// ── util ────────────────────────────────────────────────────────────────────
const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

// ── tema modern ─────────────────────────────────────────────────────────────
const CSS = `
*{box-sizing:border-box;margin:0;padding:0}
html{background:#0a0e1c}
body{font-family:Inter,"Plus Jakarta Sans","Segoe UI",system-ui,sans-serif;color:#f4f6ff;overflow:hidden}
.stage{position:relative;overflow:hidden;background:radial-gradient(1200px 500px at 0% 0%,#2b1d6e 0%,transparent 60%),radial-gradient(900px 500px at 100% 100%,#04586b 0%,transparent 55%),#0a0e1c}
.glass{background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.14);border-radius:22px;backdrop-filter:blur(8px)}
.chip{display:inline-block;padding:5px 14px;border-radius:99px;font-size:13px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;
 background:linear-gradient(90deg,#7c5cff,#00d4ff);color:#06101f}
.muted{color:#9aa4c7}.big{font-weight:800;letter-spacing:-.02em}
.av{border-radius:50%;object-fit:cover;background:linear-gradient(135deg,#7c5cff,#00d4ff);display:flex;align-items:center;justify-content:center;font-weight:800;color:#06101f;overflow:hidden;position:relative}
.av img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.bar{height:16px;border-radius:99px;background:rgba(255,255,255,.12);overflow:hidden}
.bar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#7c5cff,#00d4ff)}
.row{display:flex;align-items:center}.col{display:flex;flex-direction:column}
.dot{width:10px;height:10px;border-radius:50%;background:#2ee59d;display:inline-block;box-shadow:0 0 10px #2ee59d}
`;

// ── rute ────────────────────────────────────────────────────────────────────
// out: "image" (badan = gambar) | "json" (badan = { url }). draw: pembuat HTML, atau make: pembuat buffer.
const ROUTES = [
  [/\/maker\/welcome\//, { out: "image", draw: welcome, kind: "welcome" }],
  [/\/maker\/grup\//, { out: "image", draw: info, kind: "grup" }],
  [/\/maker\/id\//, { out: "image", draw: idcard, kind: "id" }],
  [/\/canvafy\/rank/, { out: "image", draw: rank, kind: "rank" }],
  [/\/canvafy\/levelup/, { out: "image", draw: levelup, kind: "levelup" }],
  [/\/canvafy\/security/, { out: "image", draw: security, kind: "security" }],
  [/\/maker\/ktp/, { out: "json", draw: ktp, kind: "ktp" }],
  [/\/maker\/wanted/, { out: "json", draw: wanted, kind: "wanted" }],
  [/\/maker\/message/, { out: "image", draw: msgbox, kind: "msgbox" }],
  [/\/maker\/iqc/, { out: "image", draw: p => chat(p, "iqc"), kind: "iqc" }],
  [/\/maker\/ngl/, { out: "image", draw: p => chat(p, "ngl"), kind: "ngl" }],
  [/\/maker\/carbon/, { out: "image", draw: carbon, kind: "carbon" }],
  [
    /\/maker\/brat\/video/,
    { out: "image", make: p => bratVideo(p.text), kind: "brat-video", mime: "video/mp4" }
  ],
  [/\/maker\/brat\/v1/, { out: "image", draw: brat, kind: "brat" }]
];

const health = new TtlMap({ max: 64, ttl: 10 * 60e3 }); // kind -> { ok, at } — hindari probe tiap menu/level-up

const HEALTH_TTL = 6e4;

let render = renderHtml;

let installed = null;

function esc(v) {
  return String(v ?? "").replaceAll(/[&<>"']/g, c => ESC[c]);
}

function clip(v, n) {
  const s = String(v ?? "");
  return s.length > n ? s.slice(0, n - 1) + "…" : s;
}

function hex(v, d = "7c5cff") {
  const s = String(v || "").replace("#", "");
  return /^[0-9a-f]{3,8}$/i.test(s) ? `#${s}` : `#${d}`;
}

function num(v, d = 0) {
  const n = Number(v);
  return Number.isFinite(n) ? n : d;
}

function initial(name) {
  return esc(
    String(name || "?")
      .trim()
      .slice(0, 1)
      .toUpperCase() || "?"
  );
}

function page(w, h, body, extra = "") {
  return `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}${extra}</style></head><body><div class="stage" style="width:${w}px;height:${h}px">${body}</div></body></html>`;
}

function av(src, name, size, ring = "#7c5cff") {
  return `<div class="av" style="width:${size}px;height:${size}px;font-size:${size / 2.4}px;box-shadow:0 0 0 4px ${ring},0 12px 40px rgba(0,0,0,.5)">${initial(name)}${src ? `<img src="${esc(src)}" onerror="this.remove()">` : ""}</div>`;
}

// ── kartu ───────────────────────────────────────────────────────────────────
function welcome(p) {
  const w = 1000,
    h = 400;
  return {
    w,
    h,
    html: page(
      w,
      h,
      `<div class="glass" style="position:absolute;inset:24px;padding:36px 44px" >
  <div class="row" style="gap:40px;height:100%">
    ${av(p.avatar, p.username, 220)}
    <div class="col" style="flex:1;gap:12px;min-width:0">
      <div><span class="chip">${esc(clip(p.title || "Welcome", 18))}</span></div>
      <div class="big" style="font-size:54px;line-height:1.05;overflow:hidden;white-space:nowrap;text-overflow:ellipsis">${esc(clip(p.username || "User", 24))}</div>
      <div class="muted" style="font-size:22px;line-height:1.4">${esc(clip(p.message ?? "", 120))}</div>
      <div class="row" style="gap:14px;margin-top:auto;font-size:16px" >
        <span class="dot"></span><span>${esc(clip(p.group_name || "WhatsApp Group", 30))}</span>
        <span class="muted" style="margin-left:auto">${esc(clip(p.foot_up ?? "", 40))}</span>
      </div>
    </div>
  </div>
  <div class="muted" style="position:absolute;right:44px;bottom:12px;font-size:12px">${esc(clip(p.foot_end ?? "", 60))}</div>
</div>`
    )
  };
}

function info(p) {
  const w = 1000,
    h = 460;
  const title = `${p.title_l || p.header || ""}${p.title_r ?? ""}`.trim() || "INFO";
  const tags = ["tag_a", "tag_b", "tag_c"].map(k => p[k]).filter(Boolean);
  const stats = [
    [p.avg_title, p.avg_count],
    [p.msg_title, p.msg_count],
    [p.file_title, p.file_count]
  ].filter(s => s[0]);
  const adm = [
    [p.adm_name, p.adm_stat],
    [p.cr_name, p.cr_stat],
    [p.ds_name, p.ds_stat]
  ].filter(s => s[0]);
  return {
    w,
    h,
    html: page(
      w,
      h,
      `<div class="glass" style="position:absolute;inset:22px;padding:30px 38px">
  <div class="row" style="gap:32px">
    ${av(p.avatar, title, 150)}
    <div class="col" style="gap:8px;flex:1;min-width:0">
      <div class="row" style="gap:10px;flex-wrap:wrap"><span class="chip">${esc(clip(p.sub_title ?? "", 36))}</span>${tags.map(t => `<span class="chip" style="background:rgba(255,255,255,.14);color:#f4f6ff">${esc(clip(t, 16))}</span>`).join("")}</div>
      <div class="big" style="font-size:50px;line-height:1.05">${esc(clip(title, 22))}</div>
      <div class="muted" style="font-size:19px;line-height:1.35">${esc(clip(p.desc ?? "", 150))}</div>
    </div>
    <div class="col" style="align-items:flex-end"><div class="big" style="font-size:44px">${esc(clip(p.users ?? "", 10))}</div><div class="muted" style="font-size:14px">${esc(clip(p.u_title ?? "", 20))}</div></div>
  </div>
  <div class="row" style="gap:20px;margin-top:26px">
    <div class="glass col" style="flex:1;padding:18px 22px;gap:8px"><div class="muted" style="font-size:13px;letter-spacing:.12em">${esc(p.adm_title || "ADMIN")}</div>${adm.map(a => `<div class="row" style="justify-content:space-between;font-size:17px"><span>${esc(clip(a[0], 16))}</span><span class="muted">${esc(a[1] ?? "")}</span></div>`).join("")}</div>
    <div class="glass col" style="flex:1;padding:18px 22px;gap:8px"><div class="muted" style="font-size:13px;letter-spacing:.12em">${esc(p.act_title || "STATS")}</div>${stats.map(a => `<div class="row" style="justify-content:space-between;font-size:17px"><span>${esc(a[0])}</span><b>${esc(a[1] ?? "")}</b></div>`).join("")}</div>
  </div>
  <div class="muted" style="position:absolute;right:38px;bottom:12px;font-size:12px">${esc(p.version ?? "")} ${esc(p.est ?? "")}</div>
</div>`
    )
  };
}

function idcard(p) {
  const w = 900,
    h = 520;
  const rows = [
    ["Role", p.role],
    ["Email", p.email],
    ["Phone", p.phone],
    ["Info", p.pin],
    ["Status", p.valid],
    ["Akses", p.clearance],
    ["Saldo", p.mag]
  ].filter(r => r[1]);
  return {
    w,
    h,
    html: page(
      w,
      h,
      `<div class="glass" style="position:absolute;inset:24px;padding:30px 36px">
  <div class="row" style="justify-content:space-between"><span class="chip">${esc(clip(p.info_pre || p.header || "ID CARD", 24))}</span><span class="muted" style="font-size:15px">${esc(clip(p.badge ?? "", 26))}</span></div>
  <div class="row" style="gap:34px;margin-top:22px">
    ${av(p.avatar, p.name, 190)}
    <div class="col" style="gap:6px;flex:1;min-width:0">
      <div class="big" style="font-size:42px;line-height:1.05">${esc(clip(p.name || "USER", 18))}</div>
      <div class="muted" style="font-size:18px;margin-bottom:8px">${esc(clip(p.badge_line ?? "", 36))} ${p.info_badge ? "· " + esc(clip(p.info_badge, 16)) : ""}</div>
      ${rows.map(r => `<div class="row" style="font-size:17px;gap:12px"><span class="muted" style="width:70px">${r[0]}</span><span>${esc(clip(r[1], 34))}</span></div>`).join("")}
    </div>
  </div>
</div>`
    )
  };
}

function bar(pct) {
  return `<div class="bar"><i style="width:${Math.max(2, Math.min(100, pct))}%"></i></div>`;
}

function rank(p) {
  const w = 900,
    h = 300;
  const cur = num(p.currentXp),
    req = Math.max(1, num(p.requiredXp, 100));
  const ring = hex(p.borderColor, "00b4d8");
  return {
    w,
    h,
    html: page(
      w,
      h,
      `<div class="glass" style="position:absolute;inset:20px;padding:28px 36px"><div class="row" style="gap:32px;height:100%">
  ${av(p.avatar, p.username, 190, ring)}
  <div class="col" style="flex:1;gap:10px;min-width:0">
    <div class="row" style="justify-content:space-between"><span class="big" style="font-size:38px">${esc(clip(p.username || "User", 16))}</span><span class="chip">${esc(clip(p.status || "online", 12))}</span></div>
    <div class="row" style="gap:28px"><div><div class="muted" style="font-size:13px">RANK</div><div class="big" style="font-size:34px">#${esc(p.rank ?? "-")}</div></div><div><div class="muted" style="font-size:13px">LEVEL</div><div class="big" style="font-size:34px">${esc(p.level ?? "-")}</div></div></div>
    ${bar((cur / req) * 100)}
    <div class="row muted" style="justify-content:space-between;font-size:15px"><span>XP</span><span>${cur.toLocaleString("id-ID")} / ${req.toLocaleString("id-ID")}</span></div>
  </div></div></div>`
    )
  };
}

function levelup(p) {
  const w = 900,
    h = 380;
  const ring = hex(p.avatarBorderColor || p.borderColor, "ffffff");
  return {
    w,
    h,
    html: page(
      w,
      h,
      `<div class="glass" style="position:absolute;inset:20px;padding:30px 40px"><div class="col" style="align-items:center;gap:14px;height:100%;justify-content:center">
  ${av(p.avatar, p.username, 140, ring)}
  <span class="chip">LEVEL UP</span>
  <div class="big" style="font-size:36px">${esc(clip(p.username || "User", 18))}</div>
  <div class="row big" style="gap:22px;font-size:60px"><span class="muted">${esc(p.currentLevel ?? "")}</span><span style="font-size:36px;color:#00d4ff">➜</span><span style="background:linear-gradient(90deg,#7c5cff,#00d4ff);-webkit-background-clip:text;color:transparent">${esc(p.nextLevel ?? "")}</span></div>
</div></div>`
    )
  };
}

function security(p) {
  const w = 900,
    h = 320;
  const ring = hex(p.borderColor, "f0f0f0");
  return {
    w,
    h,
    html: page(
      w,
      h,
      `<div class="glass" style="position:absolute;inset:20px;padding:30px 40px"><div class="row" style="gap:34px;height:100%">
  ${av(p.avatar, "✓", 190, ring)}
  <div class="col" style="gap:10px"><span class="chip" style="align-self:flex-start">VERIFIED</span><div class="big" style="font-size:44px">Akun Aman</div><div class="muted" style="font-size:20px;line-height:1.4">Verifikasi keamanan berhasil. Akun ini terdaftar dan tidak terdeteksi mencurigakan.</div></div>
</div></div>`
    )
  };
}

function ktp(p) {
  const w = 1000,
    h = 630;
  const rows = [
    ["NIK", p.nik],
    ["Nama", p.nama],
    ["Tempat/Tgl Lahir", p.ttl],
    ["Jenis Kelamin", `${p.gender ?? ""}   Gol. Darah: ${p.darah ?? ""}`],
    ["Alamat", p.alamat],
    ["RT/RW", p.rt],
    ["Kel/Desa", p.desa],
    ["Kecamatan", p.kecamatan],
    ["Agama", p.agama],
    ["Status", p.status],
    ["Pekerjaan", p.pekerjaan],
    ["Kewarganegaraan", p.kewarganegaraan],
    ["Berlaku Hingga", p.berlaku]
  ];
  return {
    w,
    h,
    html: page(
      w,
      h,
      `<div class="glass" style="position:absolute;inset:18px;padding:22px 30px">
  <div style="text-align:center;font-weight:800;letter-spacing:.12em;font-size:20px">PROVINSI ${esc(p.provinsi ?? "")}<br>KABUPATEN ${esc(p.kabupaten ?? "")}</div>
  <div class="row" style="gap:28px;margin-top:14px;align-items:flex-start">
    <div class="col" style="flex:1;gap:4px;font-size:16px">${rows.map(r => `<div class="row" style="gap:10px"><span class="muted" style="width:190px">${r[0]}</span><span>: ${esc(clip(r[1], 40))}</span></div>`).join("")}</div>
    <div class="col" style="align-items:center;gap:10px;width:220px"><div class="av" style="width:200px;height:260px;border-radius:14px">${initial(p.nama)}${p.photo ? `<img src="${esc(p.photo)}" onerror="this.remove()">` : ""}</div><div class="muted" style="font-size:14px">${esc(p.dibuat ?? "")}, ${esc(p.terbuat ?? "")}</div><i style="font-family:cursive;font-size:22px">${esc(p.sign ?? "")}</i></div>
  </div></div>`
    )
  };
}

function wanted(p) {
  const w = 700,
    h = 900;
  return {
    w,
    h,
    html: page(
      w,
      h,
      `<div class="glass" style="position:absolute;inset:20px;padding:34px;text-align:center" ><div class="big" style="font-size:96px;letter-spacing:.06em">WANTED</div><div class="muted" style="font-size:22px;letter-spacing:.3em">DEAD OR ALIVE</div>
  <div class="av" style="width:520px;height:520px;border-radius:18px;margin:26px auto">?${p.imageUrl ? `<img src="${esc(p.imageUrl)}" onerror="this.remove()">` : ""}</div>
  <div class="big" style="font-size:54px;background:linear-gradient(90deg,#7c5cff,#00d4ff);-webkit-background-clip:text;color:transparent">$ 1.000.000.000</div></div>`
    )
  };
}

function msgbox(p) {
  const w = Math.max(340, num(p.width, 300) + 60),
    h = 260;
  const btns = String(p.buttons || "OK")
    .split(";")
    .slice(0, 4);
  return {
    w,
    h,
    html: page(
      w,
      h,
      `<div class="glass" style="position:absolute;inset:18px;padding:0;overflow:hidden">
  <div style="padding:12px 18px;font-weight:700;background:linear-gradient(90deg,${hex(p.barStart, "000080")},${hex(p.barEnd, "1084d0")});color:${hex(p.barText, "ffffff")}">${esc(clip(p.title || "Message", 30))}</div>
  <div style="padding:22px 20px;font-size:18px;line-height:1.4;min-height:84px">${esc(clip(p.text ?? "", 160))}</div>
  <div class="row" style="gap:10px;justify-content:center;padding-bottom:14px">${btns.map(b => `<span class="chip" style="letter-spacing:.04em">${esc(clip(b.trim(), 12))}</span>`).join("")}</div></div>`
    )
  };
}

function chat(p, kind) {
  const w = 720,
    h = 360;
  const t = p.timestamp || p.statusBarTime || "";
  return {
    w,
    h,
    html: page(
      w,
      h,
      `<div class="col" style="position:absolute;inset:22px;gap:12px;justify-content:center">
  ${kind === "ngl" ? `<div class="chip" style="align-self:center">anonymous message</div>` : `<div class="muted" style="text-align:center;font-size:14px">${esc(p.carrier ?? "")} ${esc(t)}</div>`}
  <div class="glass" style="padding:24px 28px;font-size:26px;line-height:1.35;${kind === "ngl" && p.backgroundColor ? `background:${hex(p.backgroundColor, "7c5cff")}55` : ""}">${esc(clip(p.text ?? "", 220))}</div></div>`
    )
  };
}

function carbon(p) {
  const lines = String(p.code ?? "")
    .split("\n")
    .slice(0, 28);
  const w = 900,
    h = Math.min(900, 120 + lines.length * 28);
  return {
    w,
    h,
    html: page(
      w,
      h,
      `<div class="glass" style="position:absolute;inset:24px;padding:20px 26px;background:rgba(8,12,28,.85)"><div class="row" style="gap:8px;margin-bottom:14px"><i class="dot" style="background:#ff5f56;box-shadow:none"></i><i class="dot" style="background:#ffbd2e;box-shadow:none"></i><i class="dot" style="background:#27c93f;box-shadow:none"></i></div>
  <pre style="font:18px/28px 'JetBrains Mono','Fira Code',Consolas,monospace;color:#dfe6ff;white-space:pre-wrap">${esc(lines.join("\n"))}</pre></div>`
    )
  };
}

/** Muat teks Brat ke kotak persegi: ukuran font terbesar yang muat + pembungkus kata (tebakan lebar huruf konservatif). */
function fitBrat(text, box = 440, cw = 0.5) {
  const words = String(text || " ")
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);
  const fits = size => {
    const maxCh = Math.max(1, Math.floor(box / (size * cw)));
    const lines = [[]];
    let len = 0;
    for (const wd of words) {
      const need = (len ? 1 : 0) + wd.length;
      if (len && len + need > maxCh) {
        lines.push([wd]);
        len = wd.length;
      } else {
        lines.at(-1).push(wd);
        len += need;
      }
    }
    const tooWide = words.some(x => x.length > maxCh);
    return tooWide || lines.length * size * 1.15 > box ? null : lines;
  };
  for (let s = 200; s >= 14; s -= 2) {
    const l = fits(s);
    if (l) return { size: s, lines: l };
  }
  return { size: 14, lines: words.map(x => [x]) };
}

function brat(p) {
  const { size, lines } = fitBrat(p.text, 440, 0.46);
  return {
    w: 512,
    h: 512,
    html: `<!doctype html><html><head><meta charset="utf-8"><style>*{margin:0}body{width:512px;height:512px;background:#8ace00;overflow:hidden}
 div{position:absolute;left:36px;top:30px;width:440px;font:${size}px/1.15 "Arial Narrow","Liberation Sans Narrow","Arimo",Arial,sans-serif;color:#000;filter:blur(1.4px)}</style></head>
 <body><div>${lines.map(l => esc(l.join(" "))).join("<br>")}</div></body></html>`
  };
}

// Sumber font untuk ffmpeg drawtext
async function findFont(
  queries = [
    "Arimo:style=Regular",
    "Liberation Sans:style=Regular",
    "DejaVu Sans:style=Book",
    "sans"
  ]
) {
  for (const q of queries) {
    try {
      const { stdout } = await run("fc-match", ["-f", "%{file}", q], { timeout: 5e3 });
      if (stdout && (await fs.stat(stdout).catch(() => null))) return stdout;
    } catch {}
  }
  throw new Error("font untuk ffmpeg drawtext tidak ditemukan");
}

/** Brat animasi murni ffmpeg: kata muncul satu per satu (tata letak final tetap), latar hijau, blur halus → MP4. */
async function bratVideo(text, { step = 0.55, hold = 1.6, fps = 15 } = {}) {
  const { size, lines } = fitBrat(text);
  const font = await findFont();
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "brat-"));
  try {
    const flat = [];
    lines.forEach((l, li) => l.forEach(wd => flat.push([li, wd])));
    const total = flat.length * step + hold;
    const draws = [];
    for (let k = 1; k <= flat.length; k++) {
      const shown = lines.map((l, li) =>
        flat
          .slice(0, k)
          .filter(f => f[0] === li)
          .map(f => f[1])
          .join(" ")
      );
      const f = path.join(dir, `t${k}.txt`);
      await fs.writeFile(f, shown.join("\n"));
      const a = ((k - 1) * step).toFixed(2),
        b = k === flat.length ? total.toFixed(2) : (k * step).toFixed(2);
      draws.push(
        `drawtext=fontfile='${font}':textfile='${f}':fontsize=${size}:fontcolor=black:x=36:y=30:line_spacing=${Math.round(size * 0.15)}:enable='between(t,${a},${b})'`
      );
    }
    const out = path.join(dir, "o.mp4");
    await ffmpeg.runEncode(
      enc => [
        "-f",
        "lavfi",
        "-i",
        `color=c=0x8ACE00:s=512x512:r=${fps}:d=${total.toFixed(2)}`,
        "-vf",
        `${draws.join(",")},gblur=sigma=1.1,format=yuv420p`,
        ...enc,
        "-movflags",
        "+faststart",
        out
      ],
      { crf: 20, quality: "fast" }
    );

    return await fs.readFile(out);
  } finally {
    await fs.rm(dir, { recursive: true, force: true }).catch(() => {});
  }
}

function matchRoute(url = "") {
  const u = String(url);
  for (const [re, r] of ROUTES) if (re.test(u)) return r;
  return null;
}

function payloadOf(cfg) {
  let body = {};
  try {
    body = typeof cfg.data === "string" ? JSON.parse(cfg.data) : (cfg.data ?? {});
  } catch {}
  const q = {};
  try {
    new URL(cfg.url, "http://x").searchParams.forEach((v, k) => (q[k] = v));
  } catch {}
  return { ...q, ...(cfg.params ?? {}), ...(body && typeof body === "object" ? body : {}) };
}

const isImage = d => {
  const b = Buffer.isBuffer(d) ? d : d ? Buffer.from(d) : null;
  return Boolean(
    b &&
    b.length > 512 &&
    ((b[0] === 0x89 && b[1] === 0x50) ||
      (b[0] === 0xff && b[1] === 0xd8) ||
      (b[0] === 0x52 && b[1] === 0x49) ||
      b.subarray(4, 8).toString() === "ftyp")
  );
};

/** Potong hasil render ke ukuran kartu (API bisa merender selebar viewport). Gagal → apa adanya. */
async function cropTo(buf, w, h) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "crop-"));
  try {
    const inp = path.join(dir, "i.img"),
      out = path.join(dir, "o.png");
    await fs.writeFile(inp, buf);
    const info = await ffmpeg.probeMedia(inp);
    const v = info?.video;
    if (!v || (v.width <= w && v.height <= h)) return buf;
    await ffmpeg.runFfmpeg([
      "-i",
      inp,
      "-vf",
      `crop=min(iw\\,${w}):min(ih\\,${h}):0:0`,
      "-frames:v",
      "1",
      out
    ]);
    return await fs.readFile(out);
  } catch {
    return buf;
  } finally {
    await fs.rm(dir, { recursive: true, force: true }).catch(() => {});
  }
}

/** kartu event/level: isi payload API → kartu ffmpeg lokal */
const LOCAL = {
  welcome: p => ({ title: p.title, username: p.username, message: p.message, group: p.group_name, footer: p.foot_end, avatar: p.avatar, background: p.group_avatar }),
  grup: p => ({ title: `${p.title_l ?? p.header ?? ""} ${p.title_r ?? ""}`.trim() || "INFO", username: p.u_title || p.users, message: p.desc, group: p.sub_title, footer: `${p.version ?? ""} ${p.est ?? ""}`, avatar: p.avatar, background: p.background }),
  levelup: p => ({ title: "LEVEL UP", username: p.username, message: `Level ${p.currentLevel ?? "-"} → ${p.nextLevel ?? "-"}`, avatar: p.avatar, background: p.background }),
  rank: p => ({ title: `RANK #${p.rank ?? "-"}`, username: p.username, message: `Level ${p.level ?? "-"} · XP ${p.currentXp ?? 0}/${p.requiredXp ?? 0}`, avatar: p.avatar, background: p.background }),
  security: p => ({ title: "VERIFIED", username: "Akun Aman", message: "Verifikasi keamanan berhasil.", avatar: p.avatar, background: p.background }),
  id: p => ({ title: p.info_pre || p.header || "ID CARD", username: p.name, message: [p.role, p.badge_line].filter(Boolean).join(" · "), group: p.email, footer: p.phone, avatar: p.avatar })
};

/** Buat kartu: kembalikan { buffer, url, mime } atau lempar error. */
async function makeCard(route, payload) {
  if (LOCAL[route.kind]) return { buffer: await renderCard(LOCAL[route.kind](payload)), mime: "image/png" };
  if (route.make) return { buffer: await route.make(payload), mime: route.mime || "video/mp4" };
  const { w, h, html } = route.draw(payload);
  const { url, buffer } = await render(html, { extra: { width: w, height: h } });
  if (!url && !buffer) throw new Error("html2img tidak menghasilkan gambar");
  let buf = buffer;
  if (!buf && route.out === "image")
    buf = Buffer.from((await axios.get(url, { responseType: "arraybuffer", timeout: 12e3 })).data);
  return { buffer: buf ? await cropTo(buf, w, h) : buf, url, mime: "image/png" };
}

async function fallback(cfg, why) {
  const route = matchRoute(cfg.url);
  if (!route || cfg.__cardFallback) return null;
  try {
    const res = await makeCard(route, payloadOf(cfg));
    stats.hits++;
    stats.last = { kind: route.kind, why, at: Date.now() };
    console.log(`[ CARD ] ${route.kind}: ${why} → fallback lokal`);
    const data =
      route.out === "json"
        ? {
            success: true,
            status: true,
            url: res.url,
            result: { url: res.url },
            fallback: "html2img"
          }
        : res.buffer;
    return {
      data,
      status: 200,
      statusText: "OK (fallback)",
      headers: { "content-type": res.mime },
      config: cfg,
      request: {}
    };
  } catch (e) {
    stats.fail++;
    console.log(`[ CARD ] ${route.kind}: fallback gagal — ${e?.message || e}`);
    return null;
  }
}

/** Pasang interceptor pada instance axios (default: axios global). Idempoten. */
function install(ax = axios) {
  if (installed === ax) return;
  installed = ax;
  ax.interceptors.response.use(
    async res => {
      const route = matchRoute(res.config?.url);
      if (
        route?.out === "image" &&
        res.config?.responseType === "arraybuffer" &&
        !isImage(res.data)
      ) {
        const fb = await fallback(res.config, `badan bukan gambar (HTTP ${res.status})`);
        if (fb) return fb;
      }
      return res;
    },
    async err => {
      const cfg = err?.config;
      if (cfg && !axios.isCancel(err)) {
        const st = err.response?.status;
        const fb = await fallback(cfg, st ? `HTTP ${st}` : err.code || "jaringan");
        if (fb) return fb;
      }
      return Promise.reject(err);
    }
  );
}

/** URL kartu yang dipakai langsung oleh WhatsApp: bila API gagal, ganti dengan URL hasil render fallback. */
async function cardUrl(url) {
  const route = matchRoute(url);
  if (!route || route.out !== "image") return url;
  const h = health.get(route.kind);
  if (h?.ok && Date.now() - h.at < HEALTH_TTL) return url;
  if (!h?.ok || Date.now() - h.at >= HEALTH_TTL) {
    try {
      const r = await axios.get(url, {
        responseType: "arraybuffer",
        timeout: 8e3,
        validateStatus: st => st < 400,
        __cardFallback: true
      });
      if (isImage(r.data)) {
        health.set(route.kind, { ok: true, at: Date.now() });
        return url;
      }
    } catch {}
    health.set(route.kind, { ok: false, at: Date.now() });
  }
  try {
    const res = await makeCard(route, payloadOf({ url }));
    if (res.url) {
      stats.hits++;
      console.log(`[ CARD ] ${route.kind}: URL kartu gagal → fallback html2img modern`);
      return res.url;
    }
    if (res.buffer) {
      stats.hits++;
      console.log(`[ CARD ] ${route.kind}: API kartu gagal → kartu ffmpeg lokal`);
      return res.buffer;
    }
  } catch {
    stats.fail++;
  }
  return url;
}

export { fitBrat, findFont, bratVideo, matchRoute, cropTo, makeCard, install, cardUrl };
