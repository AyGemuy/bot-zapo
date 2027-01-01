import { sendSystem } from "@/ui/system-msg.js";
import fs from "node:fs";
import path from "node:path";

import axios from "axios";

import { THEMES } from "@/ui/card-image.js";
import { richOrText, htmlCard, sendCardImage } from "@/ui/rich-info.js";
import { kvBlock, bullets, section, note, dots } from "@/ui/text-standard.js";

const DEFAULT_REPO = "AyGemuy/bot-zapo";
const CACHE_MS = 10 * 60 * 1000;
let cache = { at: 0, repo: "", data: null };
const GH = { "User-Agent": "WhatsApp-Bot-Client", Accept: "application/vnd.github+json" };

const fmtBytes = kb => {
  const b = (kb || 0) * 1024;
  if (!b) return "0 B";
  const u = ["B", "KB", "MB", "GB"];
  const i = Math.min(u.length - 1, Math.floor(Math.log(b) / Math.log(1024)));
  return `${(b / 1024 ** i).toFixed(i ? 1 : 0)} ${u[i]}`;
};
const fmtDate = d =>
  d
    ? new Date(d).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" })
    : "-";

const fmtDateTime = d =>
  d
    ? new Date(d).toLocaleString("id-ID", {
        timeZone: "Asia/Jakarta",
        dateStyle: "medium",
        timeStyle: "short"
      })
    : "-";

/** GET JSON ke GitHub API (null bila gagal, supaya satu bagian gagal tidak mematikan yang lain). */
async function gh(pathname) {
  try {
    const { data } = await axios.get(`https://api.github.com/${pathname}`, {
      headers: GH,
      timeout: 10000
    });
    return data;
  } catch {
    return null;
  }
}

/** Detail repo lengkap dari GitHub: repo, rilis terbaru, commit terakhir, dan bahasa. */
async function fetchRepo(repo) {
  if (cache.data && cache.repo === repo && Date.now() - cache.at < CACHE_MS) return cache.data;
  const data = await gh(`repos/${repo}`);
  if (!data) throw new Error(`GitHub: repo ${repo} tidak terbaca`);
  const [release, commit, languages] = await Promise.all([
    gh(`repos/${repo}/releases/latest`),
    gh(`repos/${repo}/commits?per_page=1`),
    gh(`repos/${repo}/languages`)
  ]);
  const detail = {
    ...data,
    release: release ?? null,
    commit: Array.isArray(commit) ? (commit[0] ?? null) : null,
    languages: languages ?? null
  };
  cache = { at: Date.now(), repo, data: detail };
  return detail;
}

/** Versi bot dari package.json lokal (tanpa menghentikan bot bila berkas tidak ada). */
function localVersion() {
  try {
    const pkg = JSON.parse(fs.readFileSync(path.join(process.cwd(), "package.json"), "utf8"));
    return { version: pkg.version || "-", name: pkg.name || "-" };
  } catch {
    return { version: "-", name: "-" };
  }
}

// Demo fitur: nama → { plugin, query bawaan, keterangan }. `.sc <demo>` menjalankan plugin terkait.
const DEMOS = {
  poll: ["poll", "Fitur favoritmu? | Poll | Quiz | Sticker Pack | Rich", "Poll biasa"],
  quiz: [
    "poll",
    "quiz Ibukota Indonesia? | Jakarta | Bandung | Surabaya | 1",
    "Kuis tebak jawaban"
  ],
  pollimage: ["pollimage", "", "Poll + gambar (kirim/balas gambar)"],
  pollmedia: ["pollmedia", "", "Poll gambar asli per opsi"],
  pack: ["tspk", "", "Sticker pack (reply stiker .addtspk dulu)"],
  lottie: ["lottie", "", "Stiker lottie (reply stiker lottie)"],
  ai: ["stattr", "", "Stiker berlabel AI (reply stiker webp)"],
  premium: ["sprem", "", "Stiker premium (khusus premium)"],
  rich: ["airich", "Rich message | tabel, kode, latex dalam satu bubble", "Rich message"],
  widget: ["richwidget", "", "Widget blocks geser"],
  bloks: ["bloks", "", "Widget Bloks / A2UI"],
  list: ["listmsg", "", "Pesan daftar klasik"],
  viewonce: ["toviewonce", "", "Kirim ulang media jadi View Once (reply gambar/video/audio)"],
  rvo: ["rvo", "", "Buka View Once (reply pesan sekali lihat)"],
  kartu: ["kartu", "", "Kartu gambar bertema (jimp + ffmpeg)"]
};

export default {
  name: "script",
  aliases: ["sc", "sourcecode", "source", "repo"],
  description:
    "Pusat repo & source code: statistik GitHub, info owner, tutorial deploy, pair site, channel dukungan, plus demo semua fitur",
  category: "Info",
  select: true,
  example: ".sc  |  .sc owner  |  .sc deploy  |  .sc pairs  |  .sc support  |  .sc poll",
  async execute({ ctx, sock, msg, app }) {
    const P = ctx.prefix || ".";
    const repo = app.config?.repo || DEFAULT_REPO;
    const url = `https://github.com/${repo}`;
    const sub = String(ctx.args?.[0] || "").toLowerCase();

    /* ---------- tampilan hub: satu kartu rich + tombol pilihan ---------- */
    const hubRows = view =>
      [
        {
          title: "Statistik repo",
          description: "Bintang, fork, ukuran, commit terakhir",
          id: `${P}sc home`
        },
        { title: "Info owner", description: "Pemilik bot & kontak resmi", id: `${P}sc owner` },
        { title: "Tutorial deploy", description: "Langkah pasang dari nol", id: `${P}sc deploy` },
        { title: "Pair site", description: "Nomor & kode pairing bot ini", id: `${P}sc pairs` },
        { title: "Channel dukungan", description: "Info update dan bantuan", id: `${P}sc support` },
        { title: "Link repo", description: "Buka GitHub & berkas mentah", id: `${P}sc link` }
      ].filter(r => !(view === "home" && /home/.test(r.id)));
    const hubButton = (view = "home") => [
      {
        name: "single_select",
        buttonParamsJson: JSON.stringify({
          title: "Repo Hub",
          sections: [{ title: "Bagian", rows: hubRows(view) }]
        })
      },
      {
        name: "cta_url",
        buttonParamsJson: JSON.stringify({
          display_text: "GitHub",
          url,
          merchant_url: url
        })
      }
    ];
    const sendView = async (spec, view) => {
      const ok = await richOrText(ctx, spec, { quoted: msg });
      if (ok && typeof ctx.sendCta === "function") {
        await ctx
          .sendCta(
            String(spec.buttonBody ?? "Pilih bagian lain dari repo hub."),
            app.config?.footer || "",
            hubButton(view),
            { quoted: msg }
          )
          .catch(() => null);
      }
      return ok;
    };

    /* ---------- info owner ---------- */
    if (["owner", "pemilik", "author"].includes(sub)) {
      const a = app.config?.author || {};
      const owners = (app.config?.owner ?? []).map(n => `+${n}`).join(" · ") || "-";
      return sendView(
        {
          title: "👤 Info Owner",
          text: `Bot ini dijalankan oleh *${a.name || app.config?.name || "bot-zapo"}*.`,
          tables: [
            [
              ["Data", "Nilai"],
              ["Nama", a.name || "-"],
              ["Nomor", a.number ? `+${a.number}` : "-"],
              ["Kontak", a.url || "-"],
              ["Owner bot", owners],
              ["Channel", app.config?.link || "-"],
              ["Watermark", app.config?.watermark || "-"]
            ]
          ],
          links: [...(a.url ? [{ text: "Chat owner", url: a.url }] : []), { text: "GitHub", url }],
          tip: "Balas pesan ini atau buka tombol untuk bagian lain.",
          footer: app.config?.footer || ""
        },
        "owner"
      );
    }

    /* ---------- tutorial deploy ---------- */
    if (["deploy", "tutorial", "pasang", "install"].includes(sub)) {
      const name = repo.split("/")[1] || "bot";
      const steps = [
        ["1", "Clone repo", `git clone ${url}.git`],
        ["2", "Masuk folder", `cd ${name}`],
        ["3", "Pasang dependensi", "npm install --omit=dev"],
        ["4", "Atur nomor bot", "PAIRING_NUMBER=628xxx di panel/env"],
        ["5", "Jalankan", "npm start"],
        ["6", "Pairing", "Masukkan kode 8 karakter dari console / dashboard /pairing"],
        ["7", "Jaga sesi", "Folder data/session harus persisten agar tidak pairing ulang"]
      ];
      return sendView(
        {
          title: "🚀 Tutorial Deploy",
          text: "Pasang bot dari nol. Semua perintah di bawah bisa disalin.",
          tables: [["Langkah", "Perintah"], ...steps.map(([n, k, v]) => [`${n}. ${k}`, v])],
          code: {
            language: "bash",
            content: `git clone ${url}.git
cd ${name}
npm install --omit=dev
PAIRING_NUMBER=628xxx npm start`
          },
          links: [{ text: "Panduan di repo", url }],
          tip: "Dashboard web terbuka otomatis di PORT panel; halaman /pairing untuk kode baru.",
          footer: app.config?.footer || ""
        },
        "deploy"
      );
    }

    /* ---------- pair site ---------- */
    if (["pairs", "pair", "pairing", "kode"].includes(sub)) {
      const num = app.config?.pairing?.number || "-";
      const code = app.config?.pairing?.customCode || "acak";
      const port = process.env.PORT || app.config?.web?.port || 3000;
      const base =
        process.env.PUBLIC_URL || process.env.RENDER_EXTERNAL_URL || `http://localhost:${port}`;
      return sendView(
        {
          title: "🔑 Pair Site",
          text: "Gunakan nomor dan halaman pairing bot ini untuk membuat sesi baru.",
          tables: [
            [
              ["Item", "Nilai"],
              ["Nomor bot", num === "-" ? "-" : `+${num}`],
              ["Kode kustom", code],
              ["Mode", app.config?.pairing?.mode || "code"],
              ["Halaman pairing", `${base.replace(/\/+$/, "")}/pairing`],
              ["Dashboard", `${base.replace(/\/+$/, "")}/`]
            ]
          ],
          links: [{ text: "Dashboard pairing", url: `${base.replace(/\/+$/, "")}/pairing` }],
          tip: "Jangan bagikan folder sesi ke siapa pun.",
          footer: app.config?.footer || ""
        },
        "pairs"
      );
    }

    /* ---------- channel dukungan ---------- */
    if (["support", "dukungan", "channel", "salin"].includes(sub)) {
      const link = app.config?.link || "";
      const name = app.config?.utils?.newsletterName || app.config?.name || "bot-zapo";
      const text = `📡 *${name}*\n\nInfo pembaruan, bantuan, dan fitur baru ada di channel resmi.\n\n${link}`;
      try {
        await ctx.send.to(
          ctx.chat || ctx.id,
          { text, contextInfo: app.config?.utils?.contextInfo || {} },
          { quoted: msg }
        );
      } catch {
        await ctx.reply(text, { noButtons: true, quoted: msg });
      }
      if (typeof ctx.sendCta === "function" && link) {
        await ctx
          .sendCta(
            "Buka channel atau bagian lain repo hub.",
            app.config?.footer || "",
            [
              {
                name: "cta_url",
                buttonParamsJson: JSON.stringify({
                  display_text: "Channel",
                  url: link,
                  merchant_url: link
                })
              },
              ...hubButton("support")
            ],
            { quoted: msg }
          )
          .catch(() => null);
      }
      return;
    }

    /* ---------- kartu gambar bertema (jimp + ffmpeg, tanpa sharp) ---------- */
    if (["kartu", "card", "gambar"].includes(sub)) {
      const themeArg = String(ctx.args?.[1] || "").toLowerCase();
      const theme = THEMES[themeArg] ? themeArg : "sky";
      const name = app.config?.name || "bot-zapo";
      const ok = await sendCardImage(
        ctx,
        {
          title: `📦 ${name}`,
          tables: [
            [
              ["Repo", repo],
              ["Versi", localVersion().version],
              ["Node", process.version],
              ["Prefix", P]
            ]
          ],
          footer: app.config?.footer || name,
          theme
        },
        {
          quoted: msg,
          caption: "*Kartu bot*",
          selectTitle: "Ganti tema",
          buttonBody: "Mau tema lain? Pilih di bawah.",
          sections: [
            {
              title: "Tema kartu",
              rows: Object.keys(THEMES).map(t => ({
                title: t[0].toUpperCase() + t.slice(1),
                description: `Kartu tema ${t}`,
                id: `${P}sc kartu ${t}`
              }))
            }
          ]
        }
      );
      if (!ok) return ctx.fail("Kartu gagal dibuat. Coba lagi sebentar.");
      return;
    }

    /* ---------- layar HTML bertema (uji rich builder) ---------- */
    if (["html", "layar"].includes(sub)) {
      const name = app.config?.name || "bot-zapo";
      const html = htmlCard({
        title: `📦 ${name}`,
        text: [
          `Repo   : ${repo}`,
          `Versi  : ${localVersion().version}`,
          `Node   : ${process.version}`,
          `Prefix : ${P}`
        ].join("\n"),
        footer: app.config?.footer || name,
        accent: "#7dd3fc",
        bg1: "#0b2a3a",
        bg2: "#04121a"
      });
      return sendView(
        {
          title: "🎨 Layar HTML",
          text: "Contoh layar HTML bertema dari rich builder. Bila penerima belum mendukung layar HTML, isinya dikirim sebagai kartu gambar atau teks.",
          html,
          htmlTitle: "Kartu bot",
          links: [{ text: "GitHub", url }],
          tip: `Kartu gambar: ${P}sc kartu · tema: ${P}sc kartu sunset`,
          footer: app.config?.footer || ""
        },
        "home"
      );
    }

    /* ---------- link repo ---------- */
    if (["link", "repo", "github", "url"].includes(sub)) {
      const branch = "main";
      return sendView(
        {
          title: "🔗 Link Repo",
          text: `Repositori publik *${repo}*.`,
          tables: [
            [
              ["Tujuan", "URL"],
              ["Repo", url],
              ["Clone", `${url}.git`],
              ["package.json", `https://raw.githubusercontent.com/${repo}/${branch}/package.json`],
              ["Issue", `${url}/issues`]
            ]
          ],
          links: [
            { text: "GitHub", url },
            { text: "Issue", url: `${url}/issues` }
          ],
          tip: "Gunakan .sc deploy untuk langkah pemasangan.",
          footer: app.config?.footer || ""
        },
        "link"
      );
    }

    if (sub && DEMOS[sub]) {
      const [plugin, query] = DEMOS[sub];
      const cmd = app.runtime?.loader?.commandMap?.get(plugin);
      if (!cmd) return ctx.fail(`Plugin ${plugin} tidak ditemukan.`);
      if (sub === "premium" && !ctx.isPremium) return sendSystem(ctx, "premium");
      const keep = { q: ctx.query, a: ctx.args, c: ctx.command };
      ctx.query = query;
      ctx.args = query ? query.split(/\s+/) : [];
      ctx.command = plugin;
      try {
        return await cmd.execute({ ctx, sock, msg, app });
      } finally {
        ctx.query = keep.q;
        ctx.args = keep.a;
        ctx.command = keep.c;
      }
    }
    await ctx.react("⏳");
    let d = null;
    try {
      d = await fetchRepo(repo);
    } catch (e) {
      console.warn("[SC] GitHub API gagal, pakai info statis:", e?.message || e);
    }
    const local = localVersion();
    const loader = app.runtime?.loader;
    const commandTotal = loader?.commandMap?.size ?? 0;
    const pluginTotal = loader?.fileMap?.size ?? 0;
    const categoryTotal = new Set(
      [...(loader?.commandMap?.values?.() ?? [])].map(c => c?.category).filter(Boolean)
    ).size;
    const branch = d?.default_branch || "main";
    const langs = d?.languages
      ? Object.entries(d.languages)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 4)
          .map(([k, v]) => `${k} ${(v / 1024).toFixed(0)} KB`)
          .join(" · ")
      : null;
    const repoRows = d
      ? [
          ["Nama", d.full_name || repo],
          ["Deskripsi", (d.description || "-").slice(0, 90)],
          ["Cabang", branch],
          ["Bahasa", d.language || "-"],
          ["Lisensi", d.license?.spdx_id || "-"],
          ["Ukuran", fmtBytes(d.size)],
          ["Dibuat", fmtDate(d.created_at)],
          ["Diperbarui", fmtDate(d.pushed_at)]
        ]
      : [["Repo", repo]];
    const statsRows = d
      ? [
          ["Star", String(d.stargazers_count ?? 0)],
          ["Fork", String(d.forks_count ?? 0)],
          ["Watcher", String(d.subscribers_count ?? d.watchers_count ?? 0)],
          ["Issue terbuka", String(d.open_issues_count ?? 0)],
          ["Topik", (d.topics ?? []).slice(0, 5).join(", ") || "-"]
        ]
      : [];
    const releaseRows = [
      ["Versi lokal", `${local.name}@${local.version}`],
      ["Rilis GitHub", d?.release?.tag_name || "-"],
      ["Rilis tanggal", d?.release?.published_at ? fmtDate(d.release.published_at) : "-"],
      [
        "Commit terakhir",
        d?.commit?.sha
          ? `${String(d.commit.sha).slice(0, 7)} · ${(d.commit.commit?.message || "").split("\n")[0].slice(0, 48)}`
          : "-"
      ],
      [
        "Commit waktu",
        d?.commit?.commit?.author?.date ? fmtDateTime(d.commit.commit.author.date) : "-"
      ],
      ["Commit oleh", d?.commit?.commit?.author?.name || d?.commit?.author?.login || "-"]
    ];
    const botRows = [
      ["Nama bot", app.config?.name || "bot-zapo"],
      ["Node.js", process.version],
      ["Plugin", String(pluginTotal)],
      ["Perintah", String(commandTotal)],
      ["Kategori", String(categoryTotal)]
    ];
    const clone = `git clone ${d?.clone_url || url + ".git"}`;
    const rawBase = `https://raw.githubusercontent.com/${repo}/${branch}`;
    const quick = `${clone}\ncd ${d?.name || repo.split("/")[1] || "bot"}\nnpm install\nnpm start`;
    // Demo dikelompokkan agar mudah dipahami
    const GROUPS = {
      "Pesan interaktif": [
        "poll",
        "quiz",
        "pollimage",
        "pollmedia",
        "list",
        "widget",
        "bloks",
        "rich"
      ],
      Stiker: ["pack", "lottie", "ai", "premium"],
      Media: ["viewonce", "rvo"],
      Kartu: ["kartu"]
    };
    const sections = Object.entries(GROUPS).map(([title, keys]) => ({
      title,
      rows: keys
        .filter(k => DEMOS[k])
        .map(k => ({
          title: k[0].toUpperCase() + k.slice(1),
          description: DEMOS[k][2],
          id: `${P}sc ${k}`
        }))
    }));
    const ringkas = dots([
      d ? `${d.stargazers_count ?? 0} bintang` : null,
      d ? `${d.forks_count ?? 0} fork` : null,
      d ? `${d.open_issues_count ?? 0} issue` : null,
      d?.license?.spdx_id ? d.license.spdx_id : null
    ]);
    const spec = {
      title: `📦 Source Code — ${app.config?.name || "Bot"}`,
      text: [d?.description || "Bot WhatsApp multi-fitur.", ringkas].filter(Boolean).join("\n"),
      fields: repoRows,
      code: { lang: "bash", code: quick },
      links: [{ text: "🌐 Buka di GitHub", url: d?.html_url || url }],
      tip: `Cara pakai: pilih fitur di tombol "Demo Fitur", atau ketik ${P}sc <nama>.`,
      footer: app.config?.footer || ""
    };
    const tables = [
      [["Ringkasan", "Nilai"], ...repoRows],
      [["Bot ini", "Nilai"], ...botRows],
      [["Rilis & commit", "Nilai"], ...releaseRows]
    ];
    if (statsRows.length) tables.splice(1, 0, [["GitHub", "Nilai"], ...statsRows]);
    if (langs) tables.push([["Bahasa", "Ukuran"], ...langs.split(" · ").map(x => x.split(" "))]);
    try {
      // unified response rich (sama seperti .ping): teks, tabel info, blok kode, tautan sumber, tip
      const done = await richOrText(
        ctx,
        {
          title: spec.title,
          text: spec.text,
          tables,
          code: { language: "bash", content: quick },
          links: [
            { url: d?.html_url || url, title: "GitHub" },
            { url: `${rawBase}/package.json`, title: "package.json (raw)" },
            { url: `${url}/issues`, title: "Issue" }
          ],
          tip: spec.tip,
          footer: app.config?.footer || ""
        },
        { quoted: msg }
      );
      if (!done) await ctx.respond(spec);
      // tombol: bagian repo hub + demo fitur dalam satu daftar pilihan
      if (typeof ctx.sendCta === "function") {
        await ctx.sendCta(
          "Mau buka bagian repo atau coba fitur? Pilih satu.",
          app.config?.footer || "",
          [
            {
              name: "single_select",
              buttonParamsJson: JSON.stringify({
                title: "Repo & Demo",
                sections: [{ title: "Repo hub", rows: hubRows("home") }, ...sections]
              })
            },
            {
              name: "cta_url",
              buttonParamsJson: JSON.stringify({
                display_text: "GitHub",
                url: d?.html_url || url,
                merchant_url: d?.html_url || url
              })
            }
          ],
          { quoted: msg }
        );
      }
      await ctx.react("✅");
    } catch (e) {
      console.error("[SC] respons gagal:", e);
      await ctx.react("✅");
      await ctx.ok(
        [
          section(`source code ${app.config?.name || "bot"}`),
          kvBlock(repoRows),
          "",
          section("github"),
          kvBlock([
            ["Tautan", d?.html_url || url],
            ["Star", String(d?.stargazers_count ?? 0)],
            ["Fork", String(d?.forks_count ?? 0)],
            ["Issue", String(d?.open_issues_count ?? 0)]
          ]),
          "",
          section("bot ini"),
          kvBlock(botRows),
          "",
          section("pasang cepat"),
          bullets([`${clone}`, "npm install", "npm start"]),
          "",
          note(`Bagian lain: ${P}sc owner · ${P}sc deploy · ${P}sc pairs · ${P}sc kartu`)
        ].join("\n")
      );
    }
  }
};
