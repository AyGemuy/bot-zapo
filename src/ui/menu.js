import { asMenu } from "@/client/wa/no-forward.js";
import { smallCaps } from "@/ui/unicode.js";
import { iconOf } from "@/ui/pro.js";
import { newId1 } from "@/helper/utils/wa.js";
import * as custom from "@/core/custom.js";
import { app } from "@/core/state.js";
import { runtime } from "@/helper/utils/tools.js";
import * as fakeThumb from "@/media/fake-thumb.js";
import * as quotedMod from "@/media/quoted.js";
import { apiBase } from "@/render/api-base.js";
import { cardUrl } from "@/render/fallback.js";
import * as style from "@/ui/style.js";
import { getOffer, offerParams } from "@/ui/offer.js";
import { getFormat } from "@/ui/button-format.js";
import { Button, Carousel, AIRich } from "@/client/msg-builder.js";
import "@/ui/decorate.js";
import { pickVariant, variantText, variantList, variantButtons, setButtons } from "@/ui/menu-variants.js";

import { cleanLabel } from "@/ui/button-look.js";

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
    name: app.config?.name || "bot-zapo",
    version: app.config?.versions || app.config?.version || "2.0.0",
    footer: app.config?.footer || "bot-zapo • Multi-Device",
    uptime: runtime(process.uptime())
  };
}

function catCmd(c) {
  return typeof c === "object" && c ? c : { name: String(c) };
}

/** Bangun tema+font efektif untuk menu (override khusus menu, atau ikut tema/font global). */
function resolveStyle(cfg = custom.getMenu(), category = null) {
  const st = custom.getStyle();
  // menu kategori: tema/font yang diset untuk kategori itu (Pengaturan › Tema per kategori) menang atas tema menu umum;
  // tanpa setelan kategori → tema menu → tema aktif global
  const catTheme = category ? custom.themeById(st.categoryThemes?.[category]) : null;
  let th = catTheme || (cfg.theme && custom.themeById(cfg.theme)) || custom.activeTheme();
  // pratinjau realtime: tema yang sedang diedit (belum disimpan) menggantikan tema bersangkutan
  if (cfg.__themeDraft && cfg.__themeDraft.id === th.id) th = { ...th, ...cfg.__themeDraft };
  const catFont = category ? st.categoryFonts?.[category] : null;
  const font = style.FONT_IDS.includes(catFont)
    ? catFont
    : style.FONT_IDS.includes(cfg.font)
      ? cfg.font
      : st.font;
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

/** ikon per kategori; bila owner mengganti ikon kategori, pilihannya yang dipakai */
const catIcon = (cfg, c) => (cfg.categoryIcon === "📁" ? iconOf(c) || "📁" : cfg.categoryIcon);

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

const PAGE_ROWS = 100;

/** "ai 2" → { cat: "ai", page: 2 }; nama kategori yang memang berakhiran angka tetap utuh. */
function splitPage(cat, names) {
  const raw = String(cat || "").trim();
  const has = v => names.some(n => n.toLowerCase() === v.toLowerCase());
  const m = raw.match(/^(.*\S)\s+(\d{1,3})$/);
  return m && !has(raw) && has(m[1]) ? { cat: m[1], page: Number(m[2]) } : { cat: raw, page: 1 };
}

function buildButtons({ kind, cat, cats, cfg, prefix, bot, shown, page = 1 }) {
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
    const all = cats[cat] ?? [];
    const pages = Math.max(1, Math.ceil(all.length / PAGE_ROWS));
    const now = Math.min(Math.max(page, 1), pages);
    const rows = all.slice((now - 1) * PAGE_ROWS, now * PAGE_ROWS).map(catCmd).map(c => ({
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
    if (pages > 1) {
      const next = (now % pages) + 1;
      sections.unshift({
        title: `Halaman ${now}/${pages}`,
        rows: [{ title: `➡️ Halaman ${next}`, description: `Total ${all.length} perintah`, id: `${prefix}allmenu ${cat} ${next}` }]
      });
    }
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
      .map(c => qr(`${catIcon(cfg, c)} ${c}`, `${prefix}allmenu ${c}`));
    if (cfg.showAllMenu) b.push(qr("All Menu", `${prefix}allmenu`));
    return b;
  }
  const catRows = shown.map(c => ({
    title: `${catIcon(cfg, c)} ${smallCaps(c)}`,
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
  // font khusus baris daftar (mis. "sansitalic" → 𝘈𝘥𝘮𝘪𝘯), tanpa menimpa font menu di bagian lain
  const rowFont = L.list.font && style.FONT_IDS.includes(L.list.font) ? L.list.font : "";
  const rf = (t, row) => (rowFont ? style.styleText(fx(t, vars, row), { theme: null, font: rowFont }) : f(t, row));
  const out = [];
  if (L.emptyButton) out.push({ name: "", params: {} });
  const rows = shown.map(c => {
    const row = { name: c, count: cats[c]?.length ?? 0, icon: catIcon(cfg, c) };
    return drop({
      header: L.list.icons[c.toLowerCase()] || L.list.rowHeader,
      title: rf(L.list.rowTitle, row), // font khusus hanya untuk judul baris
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
    const text = b.text ? f(b.text) : NUL; // "" = tombol ikon (tanpa teks)
    const icon = b.icon ? { icon: b.icon } : {};
    if (b.type === "cta_url") {
      // tanpa URL sendiri → pakai tautan/saluran bot supaya tombol CTA tidak hilang
      const u = fx(b.url || app.config?.link || "", vars);
      if (!u) continue;
      out.push({ name: "cta_url", params: { display_text: text, url: u, merchant_url: u, ...icon } });
    } else if (b.type === "cta_copy") {
      if (!b.code) continue;
      out.push({ name: "cta_copy", params: { display_text: text, copy_code: fx(b.code, vars), ...icon } });
    } else
      out.push({
        name: "quick_reply",
        params: { display_text: text, id: fx(b.id || "{prefix}menu", vars), ...icon }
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
function composeMenu({
  kind = "main",
  cat = "",
  cats,
  ctxLike,
  cfg = custom.getMenu(),
  prefix = ".",
  variant = null
}) {
  const { th, font, sty } = resolveStyle(cfg, kind === "all" ? cat || null : null);
  const user = ctxLike.user,
    bot = botInfo();
  const names = Object.keys(cats); // sudah diurutkan loader ("Tidak Diketahui" terakhir)
  const shown = names.filter(c => !cfg.hiddenCategories.includes(c));
  const total = Object.values(cats).flat().length;
  const vars = {
    greeting: greeting(),
    user: `@${user.num}`,
    name: user.name,
    bot: bot.name,
    version: bot.version,
    prefix,
    runtime: String(bot.uptime).replace(/ ?Hari/i, "h").replace(/ ?Jam/i, "j").replace(/ ?Menit/i, "m").replace(/ ?Detik/i, "d"),
    categories: shown.length,
    commands: total,
    limit: user.limit,
    level: user.level,
    status: user.status,
    footer: custom.store().packFooter || th.footer || bot.footer,
    date: new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: app.config?.timezone || "Asia/Jakarta" })
      .format(new Date())
      .replace(/^([^\s,]+),? (\d+) (\S+) (\d+)$/, "$1, $2 - $3 - $4"),
    time: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", timeZone: app.config?.timezone || "Asia/Jakarta" })
  };
  // "premium" bukan kategori asli: kumpulkan semua perintah bertanda premium
  if (String(cat).toLowerCase() === "premium") {
    const premium = Object.values(cats).flat().filter(c => c?.premium);
    cats = { ...cats, Premium: premium };
    names.push("Premium");
  }
  const paged = splitPage(cat, names);
  cat = paged.cat;
  const matched = cat ? names.find(n => n.toLowerCase() === cat.toLowerCase()) : null;
  const k = kind === "main" ? "main" : matched ? "cat" : "all";
  let text =
    k === "main"
      ? mainText({ vars, cfg, th })
      : allText({ vars, cats, cat: matched, cfg, th, prefix, user, bot });
  if (k === "main" && cfg.mode === "text")
    text += `\n\n${custom.heading("Kategori", th)}\n\n${shown.map(c => `${cfg.categoryIcon} ${prefix}allmenu ${c} — ${cats[c]?.length ?? 0} perintah`).join("\n")}${cfg.showAllMenu ? `\n\n${cfg.categoryIcon} ${prefix}allmenu — semua perintah` : ""}`;
  text = sty(text);
  if (variant) {
    if (k === "main") {
      text = variantText(variant, { vars, user, bot, total, prefix });
      if (variant === "teks")
        text += `\n\nKetik ${prefix}allmenu untuk semua fitur, atau ${prefix}allmenu <kategori>:\n${shown.join(", ")}`;
    } else text = variantList(variant, { cats, cat: matched, prefix });
  }
  const L = cfg.layout?.enabled ? cfg.layout : null;
  const buttons = horizontal(
    L && k === "main" && cfg.mode !== "button"
      ? layoutButtons({ L, cats, shown, vars, prefix, cfg, sty })
      : k === "main" || k === "cat"
        ? buildButtons({ kind: k, cat: matched, cats, cfg, prefix, bot, shown, page: paged.page })
        : buildButtons({ kind: "main", cats, cfg, prefix, bot, shown })
  );
  const styled = variant && !cfg.compose; // gaya siap pakai menentukan tampilan; saat dirakit, gaya hanya mengubah teks
  const header = styled ? (variant === "teks" ? "none" : "image") : cfg.showBanner ? cfg.header : "none";
  return {
    variant,
    kind: k,
    header,
    text,
    footerSmall: custom.store().packFooter || sty(th.footer || bot.footer),
    buttons: cfg.compose
      ? k === "main" && cfg.mode === "list"
        ? setButtons(cfg.buttonSet, { select: variantButtons({ cats, shown, total, prefix, variant }).find(b => b.name === "single_select"), prefix, copyCode: getOffer().code })
        : buttons
      : !variant
      ? buttons
      : variant === "teks"
        ? []
        : k === "main"
          ? variantButtons({ cats, shown, total, prefix, variant })
          : buttons,
    theme: th.id,
    font,
    mode: styled ? (variant === "teks" ? "text" : "list") : k === "main" ? cfg.mode : "list",
    vars,
    matched,
    total,
    bot,
    shown,
    layout: L
  };
}

/* ---------- menu buttonsMessage (header lokasi + ☰ menu + ⌕ saluran) ---------- */
function clock() {
  return new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
    timeZone: app.config?.timezone || "Asia/Jakarta"
  })
    .format(new Date())
    .split(":")
    .join(" : ");
}

function locationButtons({ cats, shown, total, prefix }) {
  const select = variantButtons({ cats, shown, total, prefix }).find(b => b.name === "single_select");
  const out = [
    {
      buttonId: `${prefix}menu`,
      buttonText: { displayText: "☰ menu" },
      type: 2, // NATIVE_FLOW
      nativeFlowInfo: { name: "single_select", paramsJson: JSON.stringify(select.params) }
    }
  ];
  if (app.config?.link)
    out.push({ buttonId: `${prefix}infosaluran`, buttonText: { displayText: "⌕ saluran" }, type: 1 });
  return out;
}

async function sendLocationMenu(ctx, { mc, body, footer, img, prefix, cats, contextInfo, quoted, messageId }) {
  const media = app.config?.media ?? {};
  if (mc.variant === "legacyhd") {
    // judul di badan, keterangan di footer, tombol "Pilih Menu" + "Owner"
    const select = variantButtons({ cats, shown: mc.shown, total: mc.total, prefix }).find(b => b.name === "single_select");
    return ctx.sendButtonLocation(
      mc.bot.name,
      `\`「 ${mc.bot.name} 」\``,
      mc.text,
      { thumbnail: media.banner1 || media.thumb || img, name: mc.bot.name, address: app.config?.location?.address || clock() },
      [
        {
          buttonId: "allmenu",
          buttonText: { displayText: "Pilih Menu" },
          type: 1,
          nativeFlowInfo: { name: "single_select", paramsJson: JSON.stringify({ ...select.params, title: "Pilih Kategori Menu" }) }
        },
        { buttonId: `${prefix}owner`, buttonText: { displayText: "Owner" }, type: 1 }
      ],
      { contextInfo, quoted, keepThumb: true, noStyle: true, messageId }
    );
  }
  return ctx.sendButtonLocation(
    mc.bot.name,
    body,
    footer,
    { thumbnail: media.banner1 || media.thumb || img, name: mc.bot.name, address: clock() },
    locationButtons({ cats, shown: mc.shown, total: mc.total, prefix }),
    { contextInfo, quoted, keepThumb: true, noStyle: true, messageId }
  );
}

/** menu lokasi versi interactiveMessage: dipakai untuk format CTA atau saat offer aktif (offer tidak ada di buttonsMessage) */
async function sendCtaMenu(sock, ctx, { mc, body, footer, img, prefix, cats, contextInfo, quoted, messageId }) {
  const media = app.config?.media ?? {};
  const card = new Button(sock);
  await card.setLocation(media.banner1 || media.thumb || img, mc.bot.name, clock());
  card
    .setBody(body)
    .setFooter(footer)
    .setContextInfo(contextInfo)
    .setParams({
      ...(getOffer().on ? { limited_time_offer: offerParams() } : {}),
      bottom_sheet: {
        in_thread_buttons_limit: 1,
        divider_indices: [1],
        list_title: `${mc.bot.name} • Main Menu`,
        button_title: "Menu"
      }
    });
  for (const b of variantButtons({ cats, shown: mc.shown, total: mc.total, prefix, variant: mc.variant }))
    if (b.name) card.addButton(b.name, b.params);
  return card.send(ctx.chat, { quoted, noStyle: true, buttonFormat: "cta", messageId });
}

/* ---------- menu dari builder lain ---------- */
/** Carousel: satu kartu geser per kategori, gambar header diunggah sekali lalu dipakai ulang. */
async function sendCarouselMenu(sock, ctx, { mc, cfg, prefix, cats, messageId, quoted }) {
  const media = app.config?.media ?? {};
  const head = new Button(sock).setImage(media.banner1 || media.thumb);
  head._noDecor = true;
  const { header } = await head.toCard();
  if (!header.imageMessage) throw new Error("gambar kartu tidak bisa diunggah");
  const cards = [];
  for (const c of mc.shown.slice(0, 10)) {
    const list = cats[c] ?? [];
    const card = new Button(sock)
      .setBody(`${cfg.categoryIcon} *${upper(c)}*\n${list.length} fitur\n${list.slice(0, 5).map(x => `${prefix}${typeof x === "string" ? x : x.name}`).join("\n")}`)
      .setFooter(mc.bot.name)
      .addReply("Buka", `${prefix}allmenu ${c}`);
    card._noDecor = true;
    cards.push({ ...(await card.toCard()), header });
  }
  return new Carousel(sock).setBody(mc.text.slice(0, 1000)).setFooter(mc.footerSmall).addCard(cards).send(ctx.chat, { quoted, messageId });
}

/** Rich: teks menu, tabel kategori, dan pil saran perintah. */
async function sendRichMenu(sock, ctx, { mc, cfg, prefix, cats, messageId, quoted }) {
  return new AIRich(sock)
    .addText(mc.text)
    .addTable([["Kategori", "Fitur"], ...mc.shown.map(c => [`${cfg.categoryIcon} ${c}`, String(cats[c]?.length ?? 0)])])
    .addSuggest([`${prefix}allmenu`, `${prefix}owner`, `${prefix}ping`, ...mc.shown.slice(0, 5).map(c => `${prefix}allmenu ${c}`)])
    .addTip(mc.footerSmall || mc.bot.name)
    .send(ctx.chat, { quoted, messageId });
}

/** Template "bingkai": header video (GIF) atau gambar, badan kosong, seluruh isi di footer. */
async function sendFrameMenu(sock, ctx, { mc, cfg, prefix, cats, img, quoted, messageId }) {
  const media = app.config?.media ?? {};
  const owner = String([app.config?.owner].flat()[0] ?? "").replace(/\D/g, "");
  const link = owner ? `https://wa.me/${owner}` : app.config?.link || "https://wa.me";
  const cap = t => String(t)[0].toUpperCase() + String(t).slice(1);
  const italic = t => Array.from(t, c => (/[a-z]/i.test(c) ? String.fromCodePoint(c.charCodeAt(0) + (c < "a" ? 0x1d608 - 65 : 0x1d622 - 97)) : c)).join("");
  const list = (highlight, rows) => [{ title: mc.bot.name, highlight_label: highlight, rows }];
  const card = new Button(sock);
  const video = cfg.videoUrl || media.video;
  if (video) await card.setVideo(video, { gifPlayback: true });
  else await card.setImage(media.banner1 || media.thumb || img);
  card
    .setBody("\u0000")
    .setFooter(mc.text)
    .addButton("", "")
    .addButton("single_select", {
      title: "\u0000",
      icon: "DEFAULT",
      sections: list("MENU CATEGORIES", mc.shown.map(c => ({ title: `⌁  ${italic(cap(c))}`, description: `» buka menu ${c.toLowerCase()} (${cats[c]?.length ?? 0})`, id: `${prefix}allmenu ${c}` })))
    })
    .addButton("single_select", {
      title: "\u0000",
      icon: "REVIEW",
      sections: list("MENU UTAMA", [
        { title: `⌁  ${italic("All Menu")}`, description: "» buka semua command", id: `${prefix}allmenu` },
        { title: `⌁  ${italic("Information")}`, description: "» informasi bot", id: `${prefix}menu` }
      ])
    })
    .addButton("cta_url", { display_text: "\u0000", url: link, merchant_url: link, icon: "PROMOTION" })
    .setParams({ limited_time_offer: { text: `${mc.bot.name} Support`, url: link, copy_code: mc.bot.name, expiration_time: Date.now() + 86400_000 } })
    .setContextInfo({ mentionedJid: [ctx.sender], forwardingScore: 99, isForwarded: true });
  return card.send(ctx.chat, { quoted, noStyle: true, buttonFormat: "cta", messageId });
}

/** Template "shizuku": satu tombol "Tap Here!" berisi Website + daftar command berlencana jumlah fitur. */
async function sendShizukuMenu(sock, ctx, { mc, prefix, cats, img, quoted, messageId }) {
  const media = app.config?.media ?? {};
  const url = app.config?.link || app.config?.author?.url || "https://wa.me";
  const cap = t => (t.length <= 2 ? t.toUpperCase() : t[0].toUpperCase() + t.slice(1));
  const sections = mc.shown.map(c => ({
    title: "",
    highlight_label: `${cats[c]?.length ?? 0} Fitur`,
    rows: [{ title: `${iconOf(c) || "📁"} ${cap(c)}`, description: `Buka kumpulan perintah ${c.toLowerCase()}`, id: `${prefix}allmenu ${c}` }]
  }));
  const card = new Button(sock);
  card._noDecor = true; // ikon di tiap baris daftar dipertahankan
  await card.setImage(media.banner1 || media.thumb || img);
  card
    .setBody(mc.text)
    .setFooter(mc.footerSmall)
    .addButton("cta_url", { display_text: "Website", url, merchant_url: url })
    .addButton("single_select", { title: "command", icon: "DEFAULT", sections })
    .setParams({ bottom_sheet: { in_thread_buttons_limit: 0, divider_indices: [1], list_title: "Select Menu", button_title: "Tap Here!" } })
    .setContextInfo({ mentionedJid: [ctx.sender] });
  return card.send(ctx.chat, { quoted, noStyle: true, buttonFormat: "cta", messageId });
}

/* ---------- pengiriman ---------- */
/** semua bentuk menu dikirim dalam lingkup menu: saluran palsu yang disetel di sini dipertahankan */
const sendMenu = (...args) => asMenu(() => buildAndSendMenu(...args));

async function buildAndSendMenu(sock, ctx, msg, { kind = "main", cat = "" } = {}) {
  const cfg = custom.getMenu(),
    prefix = typeof ctx.prefix === "string" ? ctx.prefix : ".";
  const cats = app.runtime.loader?.getCommandsByCategory?.() ?? {};
  const user = userInfo(ctx);
  try {
    user.avatar = await sock.profilePictureUrl(ctx.sender, "image");
  } catch {}
  const mc = composeMenu({ kind, cat, cats, ctxLike: { user }, cfg, prefix, variant: pickVariant(cfg) });
  function sty(t) {
    return resolveStyle(cfg, kind === "all" ? cat || null : null).sty(t);
  }
  const quoted =
    typeof quotedMod.metaQuoted === "function"
      ? quotedMod.metaQuoted(ctx)
      : typeof quotedMod.simpleQuoted === "function"
        ? quotedMod.simpleQuoted(ctx)
        : msg;
  // satu menu = satu id pesan: bila satu jalur kirim gagal lalu dicoba jalur lain, penerima tidak mendapat dua menu
  const messageId = newId1();
  // variasi "teks": pesan polos tanpa tombol, untuk menu utama maupun daftar
  if (mc.mode === "text" && (mc.kind === "main" || (mc.variant === "teks" && !cfg.compose)))
    return ctx.reply(mc.text, { mentions: [ctx.sender], messageId, quoted });
  if ((mc.mode === "carousel" || mc.mode === "rich") && mc.kind === "main") {
    try {
      const send = mc.mode === "carousel" ? sendCarouselMenu : sendRichMenu;
      return await send(sock, ctx, { mc, cfg, prefix, cats, messageId, quoted });
    } catch (e) {
      console.warn(`[menu] menu ${mc.mode} gagal, kirim teks:`, e.message);
      return ctx.reply(mc.text, { mentions: [ctx.sender], messageId, quoted });
    }
  }
  if (mc.mode === "poll" && mc.kind === "main") {
    // Poll menu (satu pesan): memilih opsi = menjalankan perintahnya (handler membaca suara poll → .allmenu <kategori>)
    return ctx.pollMenu(
      `${mc.bot.name} • ${cfg.listHeading} (${mc.total} fitur)`,
      [
        ...mc.shown.slice(0, cfg.showAllMenu ? 11 : 12).map(c => `${cfg.categoryIcon} ${c}|${prefix}allmenu ${c}`),
        ...(cfg.showAllMenu ? [`📚 All Menu|${prefix}allmenu`] : [])
      ],
      { messageId, quoted }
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
  if (mc.variant === "bingkai" && mc.kind !== undefined && !mc.layout) {
    try {
      return await sendFrameMenu(sock, ctx, { mc, cfg, prefix, cats, img, quoted, messageId });
    } catch (e) {
      console.warn("[menu] template bingkai gagal, pakai tombol biasa:", e.message);
    }
  }
  if (mc.variant === "shizuku" && mc.kind === "main" && !mc.layout) {
    try {
      return await sendShizukuMenu(sock, ctx, { mc, prefix, cats, img, quoted, messageId });
    } catch (e) {
      console.warn("[menu] template shizuku gagal, pakai tombol biasa:", e.message);
    }
  }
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
    messageId,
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
  if (mc.kind === "main" && (mc.variant || (cfg.compose && cfg.mode === "list"))) {
    opts.rawButtons = true;
    opts.params = {};
  }
  // panel "Menu": tombol diringkas dalam bottom_sheet (bisa dipadukan dengan offer dan header apa pun)
  if (!L && cfg.compose && cfg.sheet && mc.kind === "main" && cfg.mode === "list") {
    opts.rawButtons = true;
    opts.params = { bottom_sheet: { in_thread_buttons_limit: 1, divider_indices: [1], list_title: `${mc.bot.name} • Main Menu`, button_title: cfg.listTitle } };
  }
  // susunan "halaman": panel dengan 2 tombol di luar, pemisah, dan area ketuk menuju website
  if (!L && cfg.compose && cfg.buttonSet === "halaman" && mc.kind === "main" && cfg.mode === "list") {
    const link = app.config?.link;
    opts.rawButtons = true;
    if (opts.params?.bottom_sheet) opts.params.bottom_sheet = { ...opts.params.bottom_sheet, in_thread_buttons_limit: 2, divider_indices: [1, 2, 3, 4, 5, 999] };
    if (link) opts.params = { ...opts.params, tap_target_configuration: { title: mc.bot.name, description: "Menu Bot WhatsApp", canonical_url: link, domain: link, button_index: 0 } };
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
  if ((L?.textIn === "footer" || (cfg.compose && cfg.textIn === "footer" && mc.kind === "main")) && mc.header !== "a2ui") {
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
    case "product":
      opts.product = { image: img, title: `© ${mc.bot.name} v${mc.bot.version}`, url: app.config?.link || "https://wa.me" };
      opts.quoted = quotedMod.contactQuoted(ctx);
      break;
    case "a2ui": {
      const a2ui = typeof ctx.a2ui === "function" ? ctx.a2ui() : null;
      if (a2ui) {
        const image = a2ui.raw("Image", { url: img, fit: "scale-down", variant: "mediumFeature" });
        a2ui.root([
          a2ui.card(a2ui.raw("Column", { children: [image], align: "center", justify: "center" }))
        ]);
        if (typeof a2ui.send === "function")
          return a2ui.send(sock, ctx.id, {
            messageId,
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
          ...(cfg.docPages ? { pageCount: cfg.docPages } : fakeThumb.EXT_INFO[ext]?.pages ? { pageCount: 2026 } : {}),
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
  const format = getFormat();
  const locationMenu =
    mc.kind === "main" &&
    (cfg.compose
      ? mc.header === "legacy" || (mc.header === "location" && format === "legacy" && mc.mode === "list")
      : format !== "auto" || (mc.variant ? mc.variant !== "teks" : mc.header === "legacy")) &&
    typeof ctx.sendButtonLocation === "function";
  if (locationMenu && format !== "legacy" && (format === "cta" || getOffer().on)) {
    try {
      return await sendCtaMenu(sock, ctx, { mc, body, footer, img, prefix, cats, contextInfo, quoted: opts.quoted, messageId });
    } catch (e) {
      console.warn("[menu] menu CTA gagal, pakai buttonsMessage:", e.message);
    }
  }
  if (getOffer().on) opts.params.limited_time_offer ||= offerParams();
  if (locationMenu) {
    try {
      return await sendLocationMenu(ctx, { mc, body, footer, img, prefix, cats, contextInfo, quoted: opts.quoted, messageId });
    } catch (e) {
      console.warn("[menu] buttonsMessage lokasi gagal, pakai tombol interaktif:", e.message);
    }
  }
  opts.keepList = true; // daftar perintah tetap tertulis di teks, tidak hanya di tombol pilihan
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
  const mc = composeMenu({
    kind,
    cat,
    cats,
    ctxLike: { user },
    cfg,
    prefix: ".",
    variant: pickVariant(cfg, { preview: true })
  });
  // sama dengan yang dikirim bot: menu utama bergaya = header lokasi + "☰ menu" + "⌕ saluran"
  if (!cfg.compose && mc.variant && mc.variant !== "teks" && mc.kind === "main") {
    return {
      header: "location",
      headerLabel: `📍 ${mc.bot.name} · jam sekarang`,
      text: mc.text,
      footer: mc.footerSmall,
      buttons: [{ label: "menu", name: "single_select" }, ...(app.config?.link ? [{ label: cleanLabel("⌕ saluran"), name: "quick_reply" }] : [])],
      theme: mc.theme,
      font: mc.font,
      mode: mc.mode,
      kind: mc.kind
    };
  }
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
  // isi menu di footer juga berlaku untuk layout lanjutan (mis. template "GIF Ikon": body "\u0000", teks di footer)
  const footerText = ((cfg.compose && cfg.textIn === "footer") || (cfg.layout?.enabled && cfg.layout.textIn === "footer")) && mc.kind === "main";
  return {
    header: mc.header,
    headerLabel: fx(hdr, mc.vars),
    text: footerText ? "" : mc.text,
    footer: footerText ? mc.text : mc.footerSmall,
    offer: draft.offerOn === true ? getOffer().text : "",
    buttons: (mc.mode === "poll"
      ? mc.shown
          .slice(0, 11)
          .map(c => ({ name: "poll", params: { display_text: `☑ ${cfg.categoryIcon} ${c}` } }))
      : mc.buttons
    )
      .filter(b => b.name) // penanda mendatar bukan tombol
      .map(b => ({
        label:
          (b.params?.display_text && b.params.display_text !== NUL ? b.params.display_text : "") ||
          (b.name === "single_select"
            ? b.params.title && b.params.title !== NUL
              ? b.params.title
              : b.params.sections?.[0]?.title
            : "") ||
          // tombol ikon (tanpa teks): tampilkan penanda supaya pratinjau jujur
          (b.name === "cta_url" ? "Tombol ikon" : b.name === "cta_copy" ? "Salin ikon" : b.name === "cta_call" ? "Telepon ikon" : "Pilihan ikon"),
        name: b.name,
        icon: b.params?.icon || ""
      }))
      .filter(b => b.label)
      .map(b => ({ ...b, label: cleanLabel(b.label) })),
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
