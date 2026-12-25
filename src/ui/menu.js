import * as custom from "@/core/custom.js";
import { app } from "@/core/state.js";
import { runtime } from "@/helper/utils/tools.js";
import * as fakeThumb from "@/media/fake-thumb.js";
import * as quotedMod from "@/media/quoted.js";
import { apiBase } from "@/render/api-base.js";
import { cardUrl } from "@/render/fallback.js";
import * as style from "@/ui/style.js";

const NUL = "\0"; // judul tombol kosong: WhatsApp memakai ikon bawaan

const SAMPLE_CATS = {
  Ai: ["gpt", "gemini", "imagine"],
  Downloader: ["tiktok", "ytmp3", "ig", "spotify"],
  Group: ["kick", "promote", "tagall"],
  Sticker: ["sticker", "toimg", "stickeraudio"],
  Tools: ["button", "ssweb", "translate"]
};

function API() {
  return apiBase();
}

function upper(s) {
  return String(s).toUpperCase();
}

/* ---------- data ---------- */
function greeting(h = new Date().getHours()) {
  return h < 4
    ? "Selamat Malam"
    : h < 11
      ? "Selamat Pagi"
      : h < 15
        ? "Selamat Siang"
        : h < 18
          ? "Selamat Sore"
          : "Selamat Malam";
}

function userInfo(ctx) {
  const num = String(ctx.sender ?? "")
    .split("@")[0]
    .split(":")[0];
  const u = app.db?.user?.[ctx.sender];
  const isOwner =
    u?.ownerAcces === true ||
    (app.config?.owner ?? []).flat(Infinity).some(o => String(o).replaceAll(/\D/g, "") === num);
  const isPremium = u?.premium?.status === true || isOwner;
  return {
    num,
    isOwner,
    isPremium,
    status: isOwner ? "Owner" : isPremium ? "Premium" : "Free User",
    level: u?.level || 1,
    limit: isOwner || isPremium ? "Unlimited" : (u?.limit ?? app.config?.defaultLimit ?? 20),
    name: ctx.pushname || num
  };
}

function botInfo() {
  return {
    name: app.config?.name || "Wudysoft",
    version: app.config?.versions || app.config?.version || "2.0.0",
    footer: app.config?.footer || "Wudysoft • Multi-Device",
    uptime: runtime(process.uptime())
  };
}

function catCmd(c) {
  return typeof c === "object" && c ? c : { name: String(c) };
}

/** Bangun tema+font efektif untuk menu (override khusus menu, atau ikut tema/font global). */
function resolveStyle(cfg = custom.getMenu()) {
  let th = (cfg.theme && custom.themeById(cfg.theme)) || custom.activeTheme();
  // pratinjau realtime: tema yang sedang diedit (belum disimpan) menggantikan tema bersangkutan
  if (cfg.__themeDraft && cfg.__themeDraft.id === th.id) th = { ...th, ...cfg.__themeDraft };
  const font = style.FONT_IDS.includes(cfg.font) ? cfg.font : custom.getStyle().font;
  return {
    th,
    font,
    sty(t) {
      return style.styleText(t, { theme: null, font });
    }
  };
}

/* ---------- teks ---------- */
function badgeOf(c) {
  return [c.limit ? "Ⓛ" : "", c.owner ? "Ⓞ" : "", c.premium ? "Ⓟ" : ""].filter(Boolean).join("");
}

function catBlock(cat, cmds, { prefix, cfg, th }) {
  const items = cmds
    .map(catCmd)
    .map(c => `${prefix}${c.name}${cfg.showBadges && badgeOf(c) ? " " + badgeOf(c) : ""}`);
  if (cfg.listStyle === "compact") return `${custom.heading(cat, th)}\n${items.join(" · ")}`;
  if (cfg.listStyle === "bullets")
    return `${custom.heading(cat, th)}\n${items.map(i => `${th.bullet || "•"} ${i}`).join("\n")}`;
  return `${custom.heading(cat, th)}\n\n${custom.lines(items, th)}`;
}

function mainText({ vars, cfg, th }) {
  return custom.fill(cfg.template || custom.menuTpl(th), vars);
}

function allText({ vars, cats, cat, cfg, th, prefix, user, bot }) {
  function q(s) {
    return custom.quote(s, th);
  }
  if (cat) {
    const cmds = cats[cat] ?? [];
    return [
      q(`Hi @${user.num}!\nBerikut daftar perintah kategori *${upper(cat)}*.`),
      "",
      custom.heading("Info", th),
      "",
      custom.box(
        [
          ["Category", upper(cat)],
          ["Total", `${cmds.length} Perintah`],
          ["Prefix", `[ ${prefix} ]`]
        ],
        th
      ),
      "",
      catBlock(cat, cmds, { prefix, cfg, th }),
      "",
      ...(cfg.showBadges
        ? [
            custom.heading("Note", th),
            "",
            custom.lines(
              ["Ⓛ Limit · Ⓟ Premium · Ⓞ Owner", `Ketik *${prefix}allmenu* untuk semua kategori.`],
              th
            ),
            ""
          ]
        : []),
      custom.heading(bot.footer, { ...th, titleStyle: "plain" })
    ].join("\n");
  }
  const total = Object.values(cats).flat().length;
  return [
    q(`Hi @${user.num}!\nBerikut seluruh katalog perintah yang tersedia.`),
    "",
    custom.heading("Info", th),
    "",
    custom.box(
      [
        ["Name", bot.name],
        ["Version", `v${bot.version}`],
        ["Prefix", `[ ${prefix} ]`],
        ["Runtime", bot.uptime],
        ["Category", `${Object.keys(cats).length} Kategori`],
        ["Commands", `${total} Fitur`]
      ],
      th
    ),
    "",
    custom.heading("User", th),
    "",
    custom.box(
      [
        ["User", `@${user.num}`],
        ["Limit", String(user.limit)],
        ["Level", `Lv. ${user.level}`],
        ["Status", user.status]
      ],
      th
    ),
    "",
    Object.entries(cats)
      .filter(([, c]) => c?.length)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([n, c]) => catBlock(n, c, { prefix, cfg, th }))
      .join("\n\n"),
    "",
    custom.heading(bot.footer, { ...th, titleStyle: "plain" })
  ].join("\n");
}

/* ---------- header & tombol ---------- */
function bannerUrl({ cfg, user, bot, total, label }) {
  if (cfg.bannerUrl) return cfg.bannerUrl;
  const p = new URLSearchParams({
    header: "NEBULA MECHA",
    tooltip: user.isOwner
      ? "CLEARANCE: ROOT"
      : user.isPremium
        ? "CLEARANCE: VIP"
        : "CLEARANCE: ALPHA",
    avatar: user.avatar || app.config?.media?.avatar || "https://i.pravatar.cc/400?img=58",
    badge: user.isOwner ? "OWNER 👑" : user.isPremium ? "PREMIUM ⭐" : `LEVEL ${user.level} 🎮`,
    info_pre: "✦ BOT ENGINE ✦",
    info_badge: `${total} CMDS`,
    name: upper(user.name).slice(0, 20),
    badge_line: label || `${bot.name} v${bot.version}`,
    role: user.isOwner
      ? "ROOT SYSTEM ADMIN"
      : user.isPremium
        ? "VIP RESEARCHER"
        : "STANDARD CITIZEN",
    email: `${user.num}@whatsapp.net`,
    phone: `+${user.num}`,
    pin: `UPTIME: ${bot.uptime.slice(0, 15)}`,
    valid: user.isOwner || user.isPremium ? "VALID: LIFETIME" : "VALID: 3025",
    clearance: user.isOwner ? "CLEARANCE: ROOT" : `CLEARANCE: NEB-${user.level}`,
    mag: user.isOwner || user.isPremium ? "LIMIT: INF" : `LIMIT: ${user.limit}`,
    model: String(Math.floor(Math.random() * 4) + 1)
  });
  return `${API()}/api/maker/id/v1?${p}`;
}

function qr(text, id) {
  return { name: "quick_reply", params: { display_text: text, id } };
}

function sel(title, sections, icon = "DEFAULT", label = NUL) {
  return {
    name: "single_select",
    params: { title: label, sections: [{ title, rows: sections }], icon }
  };
}

/**
 * Susunan mendatar: 3 tombol nyata + 1 tombol bernama kosong (`name: ""`) = 4 tombol,
 * supaya WhatsApp menampilkannya berjajar (horizontal), bukan menumpuk vertikal.
 */
function horizontal(buttons) {
  const blank = b => !b?.name;
  const real = buttons.filter(b => !blank(b)).length;
  if (real === 3 && !buttons.some(blank)) return [{ name: "", params: {} }, ...buttons];
  return buttons;
}

/** Bagi array menjadi potongan berukuran n. */
function chunk(arr, n) {
  const out = [];
  for (let i = 0; i < arr.length; i += n) out.push(arr.slice(i, i + n));
  return out;
}

function buildButtons({ kind, cat, cats, cfg, prefix, bot, shown }) {
  if (kind === "cat") {
    const S = cfg.sub ?? {};
    const fillRow = (t, c, n = "") =>
      t
        .replaceAll("{prefix}", prefix)
        .replaceAll("{cmd}", c.name)
        .replaceAll("{desc}", c.description || "Ketuk untuk menjalankan")
        .replaceAll(
          "{badges}",
          [c.limit && "[LIMIT]", c.owner && "[OWNER]", c.premium && "[PREM]"]
            .filter(Boolean)
            .join(" ")
        )
        .replaceAll("{category}", upper(cat))
        .replaceAll("{n}", String(n))
        .replaceAll(/\s+/g, " ")
        .trim();
    const rows = (cats[cat] ?? []).map(catCmd).map(c => ({
      title: fillRow(S.rowTitle ?? "{prefix}{cmd} {badges}", c).slice(0, 60),
      description: fillRow(S.rowDesc ?? "{desc}", c).slice(0, 100),
      id: `${prefix}${c.name}`
    }));
    const per = S.style === "grouped" && S.perSection > 0 ? S.perSection : 0;
    const chunks = per ? chunk(rows, per) : [rows];
    const sections = chunks.map((r, i) => ({
      title: per
        ? fillRow(S.sectionTitle ?? "{category} {n}", { name: "" }, i + 1).slice(0, 60)
        : `${bot.name} • ${upper(cat)}`,
      rows: r
    }));
    return [
      { name: "", params: {} },
      { name: "single_select", params: { title: `📂 Pilih Perintah`, sections, icon: "DEFAULT" } },
      ...(S.nav === false
        ? []
        : [
            sel(
              `${bot.name} • NAVIGASI`,
              [
                {
                  title: "All Menu",
                  description: "Semua kategori perintah",
                  id: `${prefix}allmenu`
                },
                { title: "Menu Utama", description: "Kembali ke beranda", id: `${prefix}menu` }
              ],
              "REVIEW",
              "🧭 Navigasi"
            )
          ]),
      qr("🏠 Menu Utama", `${prefix}menu`)
    ];
  }
  if (cfg.mode === "button") {
    const b = shown
      .slice(0, cfg.maxButtons)
      .map(c => qr(`${cfg.categoryIcon} ${c}`, `${prefix}allmenu ${c}`));
    if (cfg.showAllMenu) b.push(qr("All Menu", `${prefix}allmenu`));
    return b;
  }
  const catRows = shown.map(c => ({
    title: `${cfg.categoryIcon} ${upper(c)}`,
    description: `Koleksi ${cats[c]?.length ?? 0} menu perintah`,
    id: `${prefix}allmenu ${c}`
  }));
  return [
    { name: "", params: {} },
    qr("⚡ All Menu", `${prefix}allmenu`),
    sel(`${bot.name} • ${cfg.listHeading}`, catRows, "DEFAULT", `📂 ${cfg.listTitle}`),
    sel(
      `${bot.name} • MENU UTAMA`,
      [
        { title: "All Menu", description: "Buka semua perintah bot", id: `${prefix}allmenu` },
        { title: "Speed Test", description: "Cek kecepatan respon bot", id: `${prefix}ping` },
        { title: "Owner Bot", description: "Hubungi pemilik bot", id: `${prefix}owner` }
      ],
      "REVIEW",
      "🧰 Menu Utama"
    )
  ];
}

/* ---------- layout lanjutan (core/menu-layout.js) ---------- */
function cap(x) {
  return String(x).charAt(0).toUpperCase() + String(x).slice(1).toLowerCase();
}

/** Isi placeholder {name} {Name} {NAME} {count} {icon} (baris kategori) lalu variabel menu umum. */
function fx(text, vars, row = null) {
  let t = String(text ?? "");
  if (row)
    t = t
      .replaceAll("{NAME}", upper(row.name))
      .replaceAll("{Name}", cap(row.name))
      .replaceAll("{name}", String(row.name).toLowerCase())
      .replaceAll("{count}", String(row.count))
      .replaceAll("{icon}", row.icon);
  return custom.fill(t, vars);
}

function drop(o) {
  return Object.fromEntries(Object.entries(o).filter(([, v]) => v !== "" && v != null));
}

function section(title, highlight, rows) {
  return {
    title: title || "",
    ...(highlight ? { highlight_label: highlight } : {}),
    rows
  };
}

/** Tombol menu utama dari layout: [tombol kosong] + daftar kategori + daftar tambahan + tombol URL/balas-cepat/salin. */
function layoutButtons({ L, cats, shown, vars, prefix, cfg, sty }) {
  function f(t, row) {
    return sty(fx(t, vars, row));
  }
  const out = [];
  if (L.emptyButton) out.push({ name: "", params: {} });
  const rows = shown.map(c => {
    const row = { name: c, count: cats[c]?.length ?? 0, icon: cfg.categoryIcon };
    return drop({
      header: L.list.icons[c.toLowerCase()] || L.list.rowHeader,
      title: f(L.list.rowTitle, row),
      description: f(L.list.rowDesc, row),
      id: `${prefix}allmenu ${c}`
    });
  });
  out.push({
    name: "single_select",
    params: {
      title: L.list.button ? f(L.list.button) : NUL,
      sections: (L.list.perSection > 0 ? chunk(rows, L.list.perSection) : [rows]).map((r, i) =>
        section(
          f(L.list.section).replaceAll("{n}", String(i + 1)),
          i === 0 ? f(L.list.highlight) : "",
          r
        )
      ),
      icon: L.list.icon
    }
  });
  for (const x of L.selects) {
    if (!x.rows.length) continue;
    out.push({
      name: "single_select",
      params: {
        title: x.title ? f(x.title) : NUL,
        sections: [
          section(
            f(x.section),
            f(x.highlight),
            x.rows.map(r =>
              drop({
                header: r.header,
                title: f(r.title),
                description: f(r.description),
                id: fx(r.id, vars)
              })
            )
          )
        ],
        icon: x.icon
      }
    });
  }
  for (const b of L.buttons) {
    const text = b.text ? f(b.text) : NUL;
    if (b.type === "cta_url") {
      if (!b.url) continue;
      const u = fx(b.url, vars);
      out.push({ name: "cta_url", params: { display_text: text, url: u, merchant_url: u } });
    } else if (b.type === "cta_copy") {
      if (!b.code) continue;
      out.push({ name: "cta_copy", params: { display_text: text, copy_code: fx(b.code, vars) } });
    } else
      out.push({
        name: "quick_reply",
        params: { display_text: text, id: fx(b.id || "{prefix}menu", vars) }
      });
  }
  return out;
}

/** Anotasi chip musik pada media header (bentuk sama dengan pesan contoh). */
function menuNote({ title, author }) {
  return [
    {
      polygonVertices: [],
      embeddedContent: {
        embeddedMusic: {
          musicContentMediaId: "12",
          songId: "11",
          author,
          title,
          artistAttribution: author
        }
      },
      embeddedAction: true
    }
  ];
}

/** Kutipan produk palsu (kartu produk) untuk gaya menu "product". */
function productQuote({ title, body, url }) {
  return {
    key: { participant: "0@s.whatsapp.net", remoteJid: "status@broadcast" },
    message: {
      productMessage: {
        product: {
          productImage: { mimetype: "image/jpeg", jpegThumbnail: fakeThumb.botThumb("pdf") },
          productId: String(Math.floor(1e8 + Math.random() * 9e8)),
          title,
          description: body,
          retailerId: title,
          url: url || "https://wa.me",
          productImageCount: 1
        },
        businessOwnerJid: "0@s.whatsapp.net"
      }
    }
  };
}

/** Rangkai seluruh tampilan menu (tanpa mengirim) — dipakai pengiriman nyata dan pratinjau dashboard. */
/* ---------- template kotak ---------- */
const CAT_DESC = {
  main: "Info & status bot",
  group: "Kelola grup",
  downloader: "Unduh media",
  download: "Unduh media",
  owner: "Khusus owner",
  premium: "Khusus premium",
  tools: "Alat serbaguna",
  game: "Permainan",
  ai: "Kecerdasan buatan",
  sticker: "Buat stiker",
  search: "Pencarian"
};

function uptimeLong(sec) {
  const s = Math.floor(sec);
  return `${Math.floor(s / 86400)}h ${Math.floor(s / 3600) % 24}j ${Math.floor(s / 60) % 60}m ${s % 60}d`;
}

function box(title, rows) {
  return [`╭┈┈⬡「 ${title} 」`, ...rows.map(r => `┃ ✧ ${r}`), "╰┈┈┈┈┈┈┈┈┈┈⬡"].join("\n");
}

function boxedMain({ cats, shown, user, bot, total, prefix }) {
  const zone = app.config?.timezone || "Asia/Jakarta";
  const when = new Intl.DateTimeFormat("id-ID", {
    dateStyle: "full",
    timeStyle: "short",
    timeZone: zone
  }).format(new Date());
  const text = [
    `⌥ Halo @${user.num}, ${greeting(Number(new Date().toLocaleTimeString("en-GB", { hour: "2-digit", timeZone: zone }))).toLowerCase()} di ${bot.name}, asisten pintar WhatsApp kamu. Siap membantu kapan saja dengan fitur yang cepat, simpel & lengkap.`,
    box("ɪɴꜰᴏ ʙᴏᴛ", [
      `ɴᴀᴍᴀ : ${bot.name}`,
      `ᴠᴇʀsɪ : v${bot.version}`,
      `ꜰɪᴛᴜʀ : ${total}`,
      `ᴍᴏᴅᴇ : ${app.config?.self ? "sᴇʟꜰ" : "ᴘᴜʙʟɪᴄ"}`,
      `ᴘʀᴇꜰɪx : [ ${prefix} ]`,
      `ʀᴜɴᴛɪᴍᴇ : ${uptimeLong(process.uptime())}`
    ]),
    box("ɪɴꜰᴏ ᴜsᴇʀ", [
      `ɴᴀᴍᴀ : ${user.name}`,
      `ᴀᴋsᴇs : ${user.status.toUpperCase()}`,
      `ᴡᴀᴋᴛᴜ : ${when}`
    ]),
    box("ᴄᴀᴛᴀᴛᴀɴ", ["Ⓟ = ᴋʜᴜsᴜs ᴘʀᴇᴍɪᴜᴍ", "Ⓞ = ᴋʜᴜsᴜs ᴏᴡɴᴇʀ", "Ⓛ = ᴘᴀᴋᴀɪ ʟɪᴍɪᴛ"])
  ].join("\n\n");
  const row = c => ({
    title: `${upper(c)} MENU`,
    description: `⌥ ${cats[c]?.length ?? 0} fitur • ${CAT_DESC[c.toLowerCase()] || `Fitur ${c}`}`,
    id: `${prefix}allmenu ${c}`
  });
  const sections = [
    {
      title: "Menu Utama",
      highlight_label: "Rekomendasi",
      rows: [{ title: "SEMUA FITUR", description: `⌥ ${total} fitur`, id: `${prefix}allmenu` }]
    },
    { title: "ᴋᴀᴛᴇɢᴏʀɪ ᴍᴇɴᴜ", rows: shown.map(row) }
  ];
  const link = app.config?.link;
  const buttons = [
    { name: "", params: {} },
    { name: "single_select", params: { title: "☰ menu", sections } },
    ...(link
      ? [{ name: "cta_url", params: { display_text: "⌕ saluran", url: link, merchant_url: link } }]
      : [])
  ];
  return { text, buttons };
}

function composeMenu({
  kind = "main",
  cat = "",
  cats,
  ctxLike,
  cfg = custom.getMenu(),
  prefix = "."
}) {
  const { th, font, sty } = resolveStyle(cfg);
  const user = ctxLike.user,
    bot = botInfo();
  const names = Object.keys(cats).sort();
  const shown = names.filter(c => !cfg.hiddenCategories.includes(c));
  const total = Object.values(cats).flat().length;
  const vars = {
    greeting: greeting(),
    user: `@${user.num}`,
    name: user.name,
    bot: bot.name,
    version: bot.version,
    prefix,
    runtime: bot.uptime,
    categories: shown.length,
    commands: total,
    limit: user.limit,
    level: user.level,
    status: user.status,
    footer: th.footer || bot.footer,
    date: new Intl.DateTimeFormat("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: app.config?.timezone || "Asia/Jakarta"
    })
      .format(new Date())
      .replace(/^(\S+),? (\d+) (\S+) (\d+)$/, "$1, $2 - $3 - $4"),
    time: new Date().toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: app.config?.timezone || "Asia/Jakarta"
    })
  };
  const matched = cat ? names.find(n => n.toLowerCase() === String(cat).toLowerCase()) : null;
  const k = kind === "main" ? "main" : matched ? "cat" : "all";
  let text =
    k === "main"
      ? mainText({ vars, cfg, th })
      : allText({ vars, cats, cat: matched, cfg, th, prefix, user, bot });
  if (k === "main" && cfg.mode === "text")
    text += `\n\n${custom.heading("Kategori", th)}\n\n${shown.map(c => `${cfg.categoryIcon} ${prefix}allmenu ${c} — ${cats[c]?.length ?? 0} perintah`).join("\n")}${cfg.showAllMenu ? `\n\n${cfg.categoryIcon} ${prefix}allmenu — semua perintah` : ""}`;
  text = sty(text);
  const L = cfg.layout?.enabled ? cfg.layout : null;
  const buttons = horizontal(
    L && k === "main" && cfg.mode !== "button"
      ? layoutButtons({ L, cats, shown, vars, prefix, cfg, sty })
      : k === "main" || k === "cat"
        ? buildButtons({ kind: k, cat: matched, cats, cfg, prefix, bot, shown })
        : buildButtons({ kind: "main", cats, cfg, prefix, bot, shown })
  );
  const boxed =
    k === "main" && app.config?.menuBoxed !== false
      ? boxedMain({ cats, shown, user, bot, total, prefix })
      : null;
  const header = boxed ? "image" : cfg.showBanner ? cfg.header : "none";
  return {
    boxed: Boolean(boxed),
    kind: k,
    header,
    text: boxed?.text ?? text,
    footerSmall: sty(th.footer || bot.footer),
    buttons: boxed?.buttons ?? buttons,
    theme: th.id,
    font,
    mode: k === "main" ? cfg.mode : "list",
    vars,
    matched,
    total,
    bot,
    shown,
    layout: boxed ? null : L
  };
}

/** Media pendamping (cfg.sidecar): gambar / dokumen / video dikirim sebagai pesan terpisah sebelum menu. */
async function sendSidecar(sock, ctx, { cfg, img, vars, sty, quoted }) {
  const c = cfg.sidecar;
  if (!c || c.kind === "none") return;
  const url = c.url || img;
  const caption = c.caption ? sty(fx(c.caption, vars)) : undefined;
  try {
    if (c.kind === "image") await sock.sendMessage(ctx.id, { image: { url }, caption }, { quoted });
    else if (c.kind === "video")
      await sock.sendMessage(ctx.id, { video: { url }, caption, gifPlayback: cfg.gif }, { quoted });
    else
      await sock.sendMessage(
        ctx.id,
        {
          document: { url },
          mimetype: fakeThumb.mimeForExt(fakeThumb.extOfName(c.name || cfg.docName) || "pdf"),
          fileName: c.name || cfg.docName,
          caption
        },
        { quoted }
      );
  } catch (e) {
    console.warn("[menu] media pendamping gagal:", e.message);
  }
}

/* ---------- pengiriman ---------- */
async function sendMenu(sock, ctx, msg, { kind = "main", cat = "" } = {}) {
  const cfg = custom.getMenu(),
    prefix = typeof ctx.prefix === "string" ? ctx.prefix : ".";
  const cats = app.runtime.loader?.getCommandsByCategory?.() ?? {};
  const user = userInfo(ctx);
  try {
    user.avatar = await sock.profilePictureUrl(ctx.sender, "image");
  } catch {}
  const mc = composeMenu({ kind, cat, cats, ctxLike: { user }, cfg, prefix });
  function sty(t) {
    return resolveStyle(cfg).sty(t);
  }
  const quoted =
    typeof quotedMod.metaQuoted === "function"
      ? quotedMod.metaQuoted(ctx)
      : typeof quotedMod.simpleQuoted === "function"
        ? quotedMod.simpleQuoted(ctx)
        : msg;
  if (mc.mode === "text" && mc.kind === "main")
    return ctx.reply(mc.text, { mentions: [ctx.sender] });
  if (mc.mode === "poll" && mc.kind === "main") {
    // Poll menu: memilih opsi = menjalankan perintahnya (handler membaca suara poll → .allmenu <kategori>)
    await ctx.reply(mc.text, { mentions: [ctx.sender] });
    return ctx.pollMenu(
      `${mc.bot.name} • ${cfg.listHeading}`,
      [
        ...mc.shown.slice(0, 11).map(c => `${cfg.categoryIcon} ${c}|${prefix}allmenu ${c}`),
        ...(cfg.showAllMenu ? [`📚 All Menu|${prefix}allmenu`] : [])
      ].slice(0, 12)
    );
  }
  const img = await cardUrl(
    bannerUrl({
      cfg,
      user,
      bot: mc.bot,
      total: mc.total,
      label: mc.matched
        ? `CAT: ${upper(mc.matched)}`
        : kind === "all"
          ? `${mc.bot.name} CATALOG`
          : undefined
    })
  );
  const L = mc.layout;
  function lf(t) {
    return sty(fx(t, mc.vars));
  } // placeholder layout (tanpa gaya font)
  const contextInfo = {
    mentionedJid: [ctx.sender],
    ...(app.config?.utils?.contextInfo || { forwardingScore: 999, isForwarded: true }),
    ...(L
      ? {
          ...(L.forward.score || L.forward.forwarded
            ? { forwardingScore: L.forward.score, isForwarded: L.forward.forwarded }
            : {}),
          ...(L.forward.expiration
            ? { expiration: L.forward.expiration, disappearingMode: { initiator: 0 } }
            : {})
        }
      : {})
  };
  const ctaButtons = mc.buttons.map(b => ({
    name: b.name,
    buttonParamsJson: JSON.stringify(b.params ?? {})
  }));
  const opts = {
    contextInfo,
    quoted,
    params: L
      ? {}
      : {
          bottom_sheet: {
            in_thread_buttons_limit: 1,
            divider_indices: [1],
            list_title: `${mc.bot.name} • Main Menu`,
            button_title: cfg.listTitle
          }
        }
  };
  if (mc.boxed) {
    opts.params.bottom_sheet = {
      in_thread_buttons_limit: 2,
      divider_indices: [],
      list_title: "Pilih Menu",
      button_title: "Pilih Menu"
    };
    const link = app.config?.link;
    if (link)
      opts.params.tap_target_configuration = {
        title: mc.bot.name,
        description: new Date()
          .toLocaleTimeString("en-GB", { timeZone: app.config?.timezone || "Asia/Jakarta" })
          .replaceAll(":", " : "),
        canonical_url: link,
        domain: link,
        buttonIndex: 0
      };
  }
  if (L) {
    opts.rawButtons = L.raw; // tombol apa adanya (beberapa daftar terpisah, tombol kosong, dsb.)
    if (L.quote.kind === "none") opts.quoted = undefined;
    else if (L.quote.kind === "product")
      opts.quoted = productQuote({
        title: lf(L.quote.title || "{bot}"),
        body: lf(L.quote.body || "Menu Bot"),
        url: fx(L.quote.url, mc.vars)
      });
    if (L.sheet.enabled)
      opts.params.bottom_sheet = {
        in_thread_buttons_limit: L.sheet.inThread,
        divider_indices: L.sheet.dividers,
        list_title: lf(L.sheet.listTitle || "{bot} • Main Menu"),
        button_title: lf(L.sheet.buttonTitle || cfg.listTitle)
      };
    if (L.tap.enabled)
      opts.params.tap_target_configuration = {
        title: lf(L.tap.title),
        description: lf(L.tap.description),
        canonical_url: fx(L.tap.url, mc.vars),
        domain: fx(L.tap.url, mc.vars),
        buttonIndex: L.tap.index
      };
    if (L.offer.enabled || mc.header === "offer")
      opts.params.limited_time_offer = drop({
        text: lf(L.offer.text || cfg.offerText),
        url: fx(L.offer.url || cfg.offerUrl, mc.vars),
        copy_code: fx(L.offer.code || cfg.offerCode, mc.vars),
        expiration_time: L.offer.days
          ? Math.floor(Date.now() / 1e3) + L.offer.days * 86400
          : undefined
      });
  }
  let body = mc.text,
    footer = mc.footerSmall;
  if (L?.textIn === "footer" && mc.header !== "a2ui") {
    body = NUL; // seluruh isi menu di footer, body kosong
    footer = mc.text;
  }
  const music =
    L && (L.music.title || L.music.author)
      ? menuNote({
          title: lf(L.music.title || "{bot}"),
          author: lf(L.music.author || "{bot}")
        })
      : null;
  switch (mc.header) {
    case "a2ui": {
      const a2ui = typeof ctx.a2ui === "function" ? ctx.a2ui() : null;
      if (a2ui) {
        const image = a2ui.raw("Image", { url: img, fit: "scale-down", variant: "mediumFeature" });
        a2ui.root([
          a2ui.card(a2ui.raw("Column", { children: [image], align: "center", justify: "center" }))
        ]);
        if (typeof a2ui.send === "function")
          return a2ui.send(sock, ctx.id, {
            bodyText: NUL,
            footer: mc.text,
            buttons: mc.buttons,
            header: {},
            contextInfo,
            quoted
          });
      }
      body = NUL;
      footer = mc.text;
      break; // fallback: teks di footer tanpa gambar
    }
    case "document":
      opts.document = img;
      {
        const dn = lf(cfg.docName);
        const ext = fakeThumb.extOfName(dn) || "pdf"; // .pdf/.docx/.xlsx/.pptx/.zip/.png… ikut ekstensi nama file
        opts.docOpts = {
          mimetype: fakeThumb.mimeForExt(ext),
          fileName: dn,
          ...(cfg.docPages
            ? { pageCount: cfg.docPages }
            : fakeThumb.EXT_INFO[ext]?.pages
              ? { pageCount: 2026 }
              : {}),
          fileLength: cfg.docSize ? Math.round(cfg.docSize * 1048576) : 99999999999,
          ...(cfg.docThumb !== false ? { jpegThumbnail: fakeThumb.botThumb(ext) } : {})
        };
      }
      break;
    case "location":
      opts.location = {
        thumbnail: img,
        name: lf(cfg.locName || mc.bot.name),
        address: lf(cfg.locAddress || mc.bot.footer)
      };
      break;
    case "offer": {
      opts.image = img;
      opts.params.limited_time_offer ||= {
        text: cfg.offerText,
        url: cfg.offerUrl ?? undefined,
        copy_code: cfg.offerCode ?? undefined,
        expiration_time: Math.floor(Date.now() / 1e3) + 7 * 86400
      };
      break;
    }
    case "video":
      opts.video = cfg.videoUrl || img;
      opts.mediaOpts = { gifPlayback: cfg.gif, ...(music ? { annotations: music } : {}) };
      break;
    case "none":
      break;
    default:
      opts.image = img; // image: teks panjang di body, ringkas di footer
      if (music) opts.mediaOpts = { annotations: music };
  }
  await sendSidecar(sock, ctx, { cfg, img, vars: mc.vars, sty, quoted });
  if (mc.header === "legacy" && typeof ctx.sendButtonLocation === "function") {
    // buttonsMessage asli: header lokasi + tombol balasan biasa (type 1), bukan nativeFlow/single_select
    const P = prefix || ".";
    const defs = cfg.legacyButtons?.length
      ? cfg.legacyButtons
      : [`Menu Lengkap|${P}allmenu`, `Ping|${P}ping`];
    const lb = defs.slice(0, 3).map(d => {
      const [text, id] = String(fx(d, mc.vars)).split("|");
      return { displayText: sty(text.trim()), id: (id || text).trim() };
    });
    return ctx.sendButtonLocation(
      lf(cfg.locName || mc.bot.name),
      mc.text,
      mc.footerSmall,
      {
        thumbnail: cfg.locBlank ? undefined : img,
        name: lf(cfg.locName || mc.bot.name),
        address: lf(cfg.locAddress || mc.bot.footer)
      },
      lb,
      { contextInfo, quoted: opts.quoted }
    );
  }
  opts.noStyle = true; // menu sudah menata sendiri (tema/font khusus menu) → jangan ditata ulang oleh tema global
  return ctx.send.cta(body, footer, ctaButtons, opts);
}

/** Pratinjau dashboard: komposisi nyata (tema+font+header+tombol) dari draf konfigurasi, dengan data contoh. */
function previewMenu(draft = {}, { kind = "main", cat = "", theme = null } = {}) {
  const cfg = { ...custom.cleanMenu(draft) };
  if (theme && typeof theme === "object") {
    try {
      cfg.__themeDraft = custom.normalizeTheme(theme);
    } catch {}
  }
  const cats = Object.fromEntries(
    Object.entries(SAMPLE_CATS).map(([k, v]) => [
      k,
      v.map(name => ({
        name,
        description: `Contoh ${name}`,
        limit: name === "gpt",
        premium: name === "spotify"
      }))
    ])
  );
  const user = {
    num: "628123456789",
    name: "Budi",
    isOwner: false,
    isPremium: true,
    status: "Premium",
    level: 7,
    limit: "Unlimited"
  };
  const mc = composeMenu({ kind, cat, cats, ctxLike: { user }, cfg, prefix: "." });
  const hdr =
    {
      image: "🖼️ Gambar header",
      video: "🎞️ Video / GIF header",
      document: `📄 ${cfg.docName}`,
      location: `📍 ${cfg.locName || mc.bot.name}`,
      legacy: `📍 ${cfg.locName || mc.bot.name} + tombol legacy`,
      offer: `🏷️ ${cfg.offerText}`,
      a2ui: "🧩 Kartu A2UI",
      none: ""
    }[mc.header] ?? "";
  return {
    header: mc.header,
    headerLabel: fx(hdr, mc.vars),
    text: mc.text,
    footer: mc.footerSmall,
    buttons: (mc.mode === "poll"
      ? mc.shown
          .slice(0, 11)
          .map(c => ({ name: "poll", params: { display_text: `☑ ${cfg.categoryIcon} ${c}` } }))
      : mc.buttons
    )
      .map(b => ({
        label:
          b.params?.display_text ||
          (b.name === "single_select"
            ? b.params.title && b.params.title !== NUL
              ? b.params.title
              : b.params.sections?.[0]?.title
            : b.name) ||
          "",
        name: b.name
      }))
      .filter(b => b.label && b.label !== NUL),
    sidecar: cfg.sidecar?.kind !== "none" ? cfg.sidecar.kind : "",
    theme: mc.theme,
    font: mc.font,
    mode: mc.mode,
    kind: mc.kind
  };
}

export {
  greeting,
  userInfo,
  botInfo,
  resolveStyle,
  mainText,
  allText,
  bannerUrl,
  buildButtons,
  layoutButtons,
  menuNote,
  productQuote,
  composeMenu,
  sendMenu,
  previewMenu
};
