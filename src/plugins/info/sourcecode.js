import axios from "axios";

const DEFAULT_REPO = "AyGemuy/bot-wudysoft";
const CACHE_MS = 10 * 60 * 1000;
let cache = { at: 0, repo: "", data: null };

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

async function fetchRepo(repo) {
  if (cache.data && cache.repo === repo && Date.now() - cache.at < CACHE_MS) return cache.data;
  const { data } = await axios.get(`https://api.github.com/repos/${repo}`, {
    headers: { "User-Agent": "WhatsApp-Bot-Client", Accept: "application/vnd.github+json" },
    timeout: 10000
  });
  cache = { at: Date.now(), repo, data };
  return data;
}

// Demo fitur: nama → { plugin, query bawaan, keterangan }. `.sc <demo>` menjalankan plugin terkait.
const DEMOS = {
  poll: ["poll", "Fitur favoritmu? | Poll | Quiz | Sticker Pack | Rich", "Poll biasa"],
  quiz: ["poll", "quiz Ibukota Indonesia? | Jakarta | Bandung | Surabaya | 1", "Kuis tebak jawaban"],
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
  rvo: ["rvo", "", "Buka View Once (reply pesan sekali lihat)"]
};

export default {
  name: "script",
  aliases: ["sc", "sourcecode", "source", "repo"],
  description: "Info source code + demo semua fitur (poll, quiz, sticker pack, lottie, AI, premium, rich, widget, view once)",
  category: "Info",
  example: ".sc  |  .sc poll  |  .sc widget",
  async execute({ ctx, sock, msg, app }) {
    const sub = String(ctx.args?.[0] || "").toLowerCase();
    if (sub && DEMOS[sub]) {
      const [plugin, query] = DEMOS[sub];
      const cmd = app.runtime?.loader?.commandMap?.get(plugin);
      if (!cmd) return ctx.fail(`Plugin ${plugin} tidak ditemukan.`);
      if (sub === "premium" && !ctx.isPremium) return ctx.fail("Demo ini khusus premium.");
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
    const repo = app.config?.repo || DEFAULT_REPO;
    const url = `https://github.com/${repo}`;
    await ctx.react("⏳");
    let d = null;
    try {
      d = await fetchRepo(repo);
    } catch (e) {
      console.warn("[SC] GitHub API gagal, pakai info statis:", e?.message || e);
    }
    const P = ctx.prefix || ".";
    const fields = d
      ? [
          ["Repo", d.full_name || repo],
          ["Bahasa", d.language || "-"],
          ["Star / Fork", `${d.stargazers_count ?? 0} ⭐ / ${d.forks_count ?? 0} 🍴`],
          ["Lisensi", d.license?.spdx_id || "-"],
          ["Ukuran", fmtBytes(d.size)],
          ["Update", fmtDate(d.pushed_at)]
        ]
      : [["Repo", repo]];
    const clone = `git clone ${d?.clone_url || url + ".git"}`;
    const quick = `${clone}\ncd ${(d?.name || repo.split("/")[1] || "bot")}\nnpm install\nnpm start`;
    // Demo dikelompokkan agar mudah dipahami
    const GROUPS = {
      "Pesan interaktif": ["poll", "quiz", "pollimage", "pollmedia", "list", "widget", "bloks", "rich"],
      "Stiker": ["pack", "lottie", "ai", "premium"],
      "Media": ["viewonce", "rvo"]
    };
    const sections = Object.entries(GROUPS).map(([title, keys]) => ({
      title,
      rows: keys
        .filter(k => DEMOS[k])
        .map(k => ({ title: k[0].toUpperCase() + k.slice(1), description: DEMOS[k][2], id: `${P}sc ${k}` }))
    }));
    const spec = {
      title: `📦 Source Code — ${app.config?.name || "Bot"}`,
      text: d?.description || "Bot WhatsApp multi-fitur. Salin perintah di bawah untuk memasang sendiri.",
      fields,
      code: { lang: "bash", code: quick },
      links: [{ text: "🌐 Buka di GitHub", url: d?.html_url || url }],
      tip: `Cara pakai: pilih fitur di tombol "Demo Fitur", atau ketik ${P}sc <nama>.`,
      footer: `${P}respon <normal|annotation|rich> sc — ganti gaya tampilan`
    };
    try {
      let done = false;
      if (ctx.respondMode() === "rich" && typeof sock.sendRichFromObject === "function") {
        // rich penuh: judul + deskripsi, tabel info repo, kode, tombol salin, sumber, saran demo
        try {
          await sock.sendRichFromObject(
            ctx.chat,
            {
              title: spec.title,
              texts: [spec.text, `_${spec.tip}_`],
              table: [["Info", "Nilai"], ...fields],
              code: { language: "bash", code: quick },
              copyText: clone,
              copyLabel: "Salin perintah clone",
              sources: [{ url: d?.html_url || url, title: "GitHub" }],
              suggestPrompts: ["poll", "quiz", "rich", "widget"].map(k => `${P}sc ${k}`),
              footer: spec.footer
            },
            { quoted: msg }
          );
          done = true;
        } catch (e) {
          console.warn("[SC] rich penuh gagal, pakai kartu:", e?.message || e);
        }
      }
      if (!done) await ctx.respond(spec);
      await ctx.send.cta("Mau coba fitur apa? Pilih satu demo.", app.config?.footer || "", [
        { name: "single_select", buttonParamsJson: JSON.stringify({ title: "Demo Fitur", sections }) }
      ]);
      await ctx.react("✅");
    } catch (e) {
      console.error("[SC] respons gagal:", e);
      await ctx.react("✅");
      await ctx.ok(
        fields.map(([k, v]) => `• *${k}* : ${v}`).join("\n") +
          `\n\n🔗 ${d?.html_url || url}\n\nDemo: ${P}sc ${Object.keys(DEMOS).join(" | ")}`
      );
    }
  }
};
