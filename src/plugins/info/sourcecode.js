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

export default {
  name: "script",
  aliases: ["sc", "sourcecode", "source", "repo"],
  description: "Info & link source code resmi bot (repo bisa diatur lewat app.config.repo)",
  category: "Info",
  async execute({ ctx, app }) {
    const repo = app.config?.repo || DEFAULT_REPO;
    const url = `https://github.com/${repo}`;
    await ctx.react("⏳");
    let d = null;
    try {
      d = await fetchRepo(repo);
    } catch (e) {
      console.warn("[SC] GitHub API gagal, pakai info statis:", e?.message || e);
    }
    const fields = d
      ? [
          ["Repo", d.full_name || repo],
          ["Deskripsi", d.description || "-"],
          ["Bahasa", d.language || "-"],
          ["Star / Fork", `${d.stargazers_count ?? 0} ⭐ / ${d.forks_count ?? 0} 🍴`],
          ["Issue", String(d.open_issues_count ?? 0)],
          ["Lisensi", d.license?.spdx_id || "-"],
          ["Ukuran", fmtBytes(d.size)],
          ["Update", fmtDate(d.pushed_at)]
        ]
      : [["Repo", repo]];
    try {
      await ctx.send.card({
        title: `📦 Source Code — ${app.config?.name || "Bot"}`,
        fields,
        code: { lang: "bash", code: `git clone ${d?.clone_url || url + ".git"}` },
        links: [{ text: "🌐 Buka di GitHub", url: d?.html_url || url }],
        footer: "Jangan lupa ⭐ repo-nya"
      });
      await ctx.react("✅");
    } catch (e) {
      console.error("[SC] card gagal:", e);
      await ctx.react("✅");
      await ctx.ok(
        fields.map(([k, v]) => `• *${k}* : ${v}`).join("\n") +
          `\n\n🔗 ${d?.html_url || url}\n\`\`\`git clone ${d?.clone_url || url + ".git"}\`\`\``
      );
    }
  }
};
