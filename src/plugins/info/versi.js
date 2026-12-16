import fs from "node:fs";
import path from "node:path";

// .versi — info zapo-js yang SEDANG DIPAKAI bot (dibaca dari node_modules) + status update dari npm.
// .versi npm | .versi <paket> — info lengkap sesuai registry npm.
const REGISTRY = "https://registry.npmjs.org";

const DL = "https://api.npmjs.org/downloads/point";

const TTL = 10 * 60 * 1000;

const cache = new Map();

const __test = { cmpVer, formatInfo, fetchInfo, localInfo, formatLocal };

function num(n) {
  return Number(n).toLocaleString("id-ID");
}

function bytes(n) {
  return !n ? "-" : n > 1048576 ? `${(n / 1048576).toFixed(2)} MB` : `${(n / 1024).toFixed(1)} KB`;
}

function tgl(s) {
  try {
    return (
      new Date(s).toLocaleString("id-ID", {
        timeZone: "Asia/Jakarta",
        dateStyle: "medium",
        timeStyle: "short"
      }) + " WIB"
    );
  } catch {
    return "-";
  }
}

function ago(s) {
  const d = Date.now() - new Date(s).getTime();
  if (!(d >= 0)) return "";
  const m = Math.floor(d / 6e4),
    h = Math.floor(m / 60),
    dd = Math.floor(h / 24);
  return dd > 0 ? `${dd} hari lalu` : h > 0 ? `${h} jam lalu` : `${m} menit lalu`;
}

function cmpVer(a, b) {
  const pa = String(a)
      .split(/[.-]/)
      .map(x => parseInt(x) || 0),
    pb = String(b)
      .split(/[.-]/)
      .map(x => parseInt(x) || 0);
  for (let i = 0; i < 3; i++)
    if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) > (pb[i] || 0) ? 1 : -1;
  return 0;
}

function repoUrl(r) {
  return String(typeof r === "string" ? r : r?.url || "")
    .replace(/^git\+/, "")
    .replace(/\.git$/, "")
    .replace(/^git:\/\//, "https://")
    .replace(/^ssh:\/\/git@/, "https://");
}

function person(p) {
  return typeof p === "string"
    ? p.replaceAll(/\s*<[^>]*>/g, "").replaceAll(/\s*\([^)]*\)/g, "")
    : p?.name || "";
}

function installedVersion(pkg, cwd = process.cwd()) {
  try {
    return (
      JSON.parse(fs.readFileSync(path.join(cwd, "node_modules", pkg, "package.json"), "utf8"))
        .version || null
    );
  } catch {
    return null;
  }
}

async function getJson(url, fetcher, timeout = 10000) {
  const r = await fetcher(url, {
    headers: { accept: "application/json" },
    signal: AbortSignal.timeout(timeout)
  });
  if (r.status === 404)
    throw Object.assign(new Error("Paket tidak ditemukan di npm."), { notFound: true });
  if (!r.ok) throw new Error(`npm HTTP ${r.status}`);
  return r.json();
}

/** Ambil & rangkum metadata npm (dengan cache 10 menit). Unduhan bersifat opsional. */
async function fetchInfo(pkg, { fetcher = fetch, cwd = process.cwd(), noCache = false } = {}) {
  const hit = cache.get(pkg);
  if (!noCache && hit && Date.now() - hit.at < TTL) return hit.data;
  const enc = pkg.replace("/", "%2f");
  const [meta, week, month] = await Promise.all([
    getJson(`${REGISTRY}/${enc}`, fetcher),
    getJson(`${DL}/last-week/${enc}`, fetcher, 6000).catch(() => null),
    getJson(`${DL}/last-month/${enc}`, fetcher, 6000).catch(() => null)
  ]);
  const latest = meta["dist-tags"]?.latest,
    v = meta.versions?.[latest] || {};
  const data = {
    name: meta.name,
    latest,
    tags: meta["dist-tags"] || {},
    description: v.description || meta.description || "-",
    license: v.license || meta.license || "-",
    author: person(v.author || meta.author) || "-",
    maintainers: (meta.maintainers || []).map(m => m.name).filter(Boolean),
    created: meta.time?.created,
    modified: meta.time?.modified,
    published: meta.time?.[latest],
    versions: Object.keys(meta.versions || {}).length,
    recent: Object.keys(meta.versions || {})
      .slice(-5)
      .reverse(),
    size: v.dist?.unpackedSize,
    files: v.dist?.fileCount,
    engines: v.engines || {},
    deps: Object.keys(v.dependencies || {}),
    peers: v.peerDependencies || {},
    homepage: v.homepage || meta.homepage || "",
    repo: repoUrl(v.repository || meta.repository),
    bugs: v.bugs?.url || meta.bugs?.url || "",
    keywords: v.keywords || meta.keywords || [],
    types: Boolean(v.types || v.typings),
    type: v.type || "commonjs",
    week: week?.downloads ?? null,
    month: month?.downloads ?? null,
    installed: installedVersion(pkg, cwd)
  };
  cache.set(pkg, { at: Date.now(), data });
  return data;
}

function formatInfo(d, { prefix = ".", node = process.versions.node } = {}) {
  const st = !d.installed
    ? "⚠️ belum terpasang"
    : cmpVer(d.installed, d.latest) === 0
      ? "✅ terbaru"
      : cmpVer(d.installed, d.latest) < 0
        ? `⬆️ tersedia ${d.latest}`
        : "🧪 lebih baru dari rilis latest";
  const eng = d.engines?.node,
    nodeOk = eng
      ? (() => {
          const m = String(eng).match(/(\d+)(?:\.(\d+))?/);
          return m ? cmpVer(node, `${m[1]}.${m[2] || 0}`) >= 0 : true;
        })()
      : true;
  const peers = Object.entries(d.peers).map(
    ([k, v]) => `${k}@${v} (${installedVersion(k) || "–"})`
  );
  const L = [
    `– *${d.name.toUpperCase().split("").join(" ")}*`,
    "",
    `_${d.description}_`,
    "",
    `┌ ◦ *Terpasang* : ${d.installed || "-"}`,
    `│ ◦ *Terbaru (latest)* : ${d.latest}`,
    `│ ◦ *Status* : ${st}`,
    `│ ◦ *Dirilis* : ${tgl(d.published)}${d.published ? ` (${ago(d.published)})` : ""}`,
    `│ ◦ *Pertama dibuat* : ${tgl(d.created)}`,
    `│ ◦ *Update terakhir* : ${tgl(d.modified)}`,
    `│ ◦ *Total versi* : ${num(d.versions)}`,
    `│ ◦ *Dist-tags* : ${
      Object.entries(d.tags)
        .map(([k, v]) => `${k}=${v}`)
        .join(", ") || "-"
    }`,
    `│ ◦ *Lisensi* : ${d.license}`,
    `│ ◦ *Author* : ${d.author}`,
    `│ ◦ *Maintainer* : ${d.maintainers.join(", ") || "-"}`,
    `│ ◦ *Modul* : ${d.type === "module" ? "ESM" : "CommonJS"}${d.types ? " + TypeScript types" : ""}`,
    `│ ◦ *Ukuran* : ${bytes(d.size)}${d.files ? ` • ${num(d.files)} file` : ""}`,
    `│ ◦ *Unduhan* : ${d.week == null ? "-" : `${num(d.week)}/minggu`}${d.month == null ? "" : ` • ${num(d.month)}/bulan`}`,
    `│ ◦ *Node.js* : ${eng || "-"} (bot: ${node} ${nodeOk ? "✅" : "❌"})`,
    `│ ◦ *Dependensi* : ${d.deps.length ? d.deps.join(", ") : "tanpa dependensi"}`,
    `│ ◦ *Peer deps* : ${peers.join(", ") || "-"}`,
    `│ ◦ *Rilis terbaru* : ${d.recent.join(", ") || "-"}`,
    ...(d.keywords.length ? [`│ ◦ *Keyword* : ${d.keywords.slice(0, 8).join(", ")}`] : []),
    `└ ◦ *Install* : npm i ${d.name}@latest`
  ];
  const links = [
    ["npm", `https://www.npmjs.com/package/${d.name}`],
    ["Home", d.homepage],
    ["Repo", d.repo],
    ["Issues", d.bugs]
  ].filter(([, u]) => u);
  L.push("", ...links.map(([k, u]) => `• *${k}* : ${u}`));
  const sibs =
    fs.existsSync(path.join(process.cwd(), "node_modules/@zapo-js")) && d.name === "zapo-js"
      ? fs
          .readdirSync(path.join(process.cwd(), "node_modules/@zapo-js"))
          .map(n => `${n}@${installedVersion("@zapo-js/" + n) || "?"}`)
      : [];
  if (sibs.length) L.push("", `*Paket @zapo-js terpasang:* ${sibs.join(" • ")}`);
  if (d.installed && cmpVer(d.installed, d.latest) < 0)
    L.push("", `💡 Update: \`npm i ${d.name}@latest\` lalu restart bot.`);
  return L.join("\n");
}

/* ---------- info versi yang sedang dipakai (lokal) ---------- */
function dirStats(dir) {
  let size = 0,
    files = 0;
  function walk(d) {
    let es;
    try {
      es = fs.readdirSync(d, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of es) {
      const f = path.join(d, e.name);
      if (e.isDirectory()) walk(f);
      else {
        try {
          size += fs.statSync(f).size;
          files++;
        } catch {}
      }
    }
  }
  walk(dir);
  return { size, files };
}

function localInfo(pkg = "zapo-js", cwd = process.cwd()) {
  const dir = path.join(cwd, "node_modules", pkg);
  let j;
  try {
    j = JSON.parse(fs.readFileSync(path.join(dir, "package.json"), "utf8"));
  } catch {
    return null;
  }
  let installedAt = null;
  try {
    installedAt = fs.statSync(path.join(dir, "package.json")).mtime;
  } catch {}
  const st = dirStats(dir);
  function ver(n) {
    return installedVersion(n, cwd);
  }
  const scope = path.join(cwd, "node_modules", "@zapo-js");
  return {
    name: j.name,
    version: j.version,
    description: j.description || "-",
    license: j.license || "-",
    author: person(j.author) || "-",
    homepage: j.homepage || "",
    repo: repoUrl(j.repository),
    engines: j.engines || {},
    type: j.type || "commonjs",
    types: Boolean(j.types || j.typings),
    deps: Object.entries(j.dependencies || {}).map(([k, v]) => `${k}@${v} (${ver(k) || "–"})`),
    peers: Object.entries(j.peerDependencies || {}).map(([k, v]) => `${k}@${v} (${ver(k) || "–"})`),
    siblings: fs.existsSync(scope)
      ? fs.readdirSync(scope).map(n => `${n}@${ver("@zapo-js/" + n) || "?"}`)
      : [],
    installedAt,
    size: st.size,
    files: st.files
  };
}

function formatLocal(
  l,
  up,
  {
    node = process.versions.node,
    botName = "Wudysoft",
    botVersion = "",
    platform = `${process.platform}/${process.arch}`
  } = {}
) {
  const eng = l.engines?.node,
    m = eng && String(eng).match(/(\d+)(?:\.(\d+))?/),
    nodeOk = !m || cmpVer(node, `${m[1]}.${m[2] || 0}`) >= 0;
  const status = !up
    ? "ℹ️ status update tidak tersedia (npm tak terjangkau)"
    : cmpVer(l.version, up.latest) === 0
      ? "✅ sudah versi terbaru"
      : cmpVer(l.version, up.latest) < 0
        ? `⬆️ tersedia ${up.latest} (dirilis ${ago(up.published) || tgl(up.published)})`
        : `🧪 lebih baru dari latest (${up.latest})`;
  const L = [
    `– *Z A P O  •  Y A N G  D I P A K A I*`,
    "",
    `_${l.description}_`,
    "",
    `┌ ◦ *Paket* : ${l.name}`,
    `│ ◦ *Versi* : *${l.version}*`,
    `│ ◦ *Status* : ${status}`,
    `│ ◦ *Lisensi* : ${l.license}`,
    `│ ◦ *Author* : ${l.author}`,
    `│ ◦ *Modul* : ${l.type === "module" ? "ESM" : "CommonJS"}${l.types ? " + TypeScript types" : ""}`,
    `│ ◦ *Terpasang* : ${l.installedAt ? tgl(l.installedAt) : "-"}`,
    `│ ◦ *Ukuran* : ${bytes(l.size)} • ${num(l.files)} file`,
    `│ ◦ *Node.js* : ${eng || "-"} (bot: ${node} ${nodeOk ? "✅" : "❌"})`,
    `│ ◦ *Dependensi* : ${l.deps.join(", ") || "tanpa dependensi"}`,
    `│ ◦ *Peer deps* : ${l.peers.join(", ") || "-"}`,
    ...(l.siblings.length ? [`│ ◦ *Paket @zapo-js* : ${l.siblings.join(", ")}`] : []),
    `│ ◦ *Bot* : ${botName}${botVersion ? ` v${botVersion}` : ""}`,
    `└ ◦ *Platform* : ${platform}`
  ];
  const links = [
    ["Home", l.homepage],
    ["Repo", l.repo]
  ].filter(([, u]) => u);
  if (links.length) L.push("", ...links.map(([k, u]) => `• *${k}* : ${u}`));
  if (up && cmpVer(l.version, up.latest) < 0)
    L.push("", `💡 Update: \`npm i ${l.name}@latest\` lalu restart bot.`);
  L.push("", `_Info lengkap npm: .versi npm_`);
  return L.join("\n");
}

export default {
  name: "versi",
  aliases: ["zapoversi", "versizapo", "zapoinfo", "zapover", "zapo"],
  description:
    "Info zapo-js yang sedang dipakai bot (versi, lisensi, dependensi, status update); .versi npm = info lengkap npm",
  category: "Info",
  example: ".versi | .versi npm | .versi @zapo-js/voip",
  async execute({ sock, ctx, app }) {
    const tokens = String(ctx.query || (ctx.args || []).join(" ") || "")
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);
    const fresh = tokens.some(t => t === "--fresh" || t === "-f");
    const arg = tokens.find(t => !t.startsWith("-"));
    const footer = `\n\n_${app.config?.footer || app.config?.name || "Wudysoft"}_`;
    try {
      await ctx.react?.("⏳");
      // Tanpa argumen → info zapo-js yang sedang dipakai bot (+ status update dari npm bila terjangkau).
      if (!arg || (arg === "zapo-js" && !tokens.includes("npm") && !tokens.includes("--npm"))) {
        const l = localInfo("zapo-js");
        if (!l) return ctx.fail("zapo-js tidak ditemukan di node_modules.");
        const up = await fetchInfo("zapo-js", { noCache: fresh }).catch(() => null);
        await ctx.reply(
          formatLocal(l, up, {
            botName: app.config?.name || "Wudysoft",
            botVersion: app.config?.versions || app.config?.version || ""
          }) + footer
        );
        return ctx.react?.("✅");
      }
      const raw = arg === "npm" ? "zapo-js" : arg;
      const pkg = /^(@[a-z0-9][\w.-]*\/)?[a-z0-9][\w.-]*$/.test(raw) ? raw : null;
      if (!pkg)
        return ctx.fail(
          "Nama paket tidak valid. Contoh: .versi, .versi npm, atau .versi @zapo-js/voip"
        );
      const d = await fetchInfo(pkg, { noCache: fresh });
      await ctx.reply(formatInfo(d, { prefix: ctx.prefix || "." }) + footer);
      await ctx.react?.("✅");
    } catch (e) {
      await ctx.react?.("❌");
      const target = !arg || arg === "npm" ? "zapo-js" : arg,
        local = installedVersion(target);
      await ctx.reply(
        e?.notFound
          ? `❌ Paket *${arg}* tidak ada di npm.`
          : `⚠️ Tidak bisa menghubungi npm (${e?.message || e}).${local ? `\n\nVersi terpasang: *${target}@${local}*` : ""}`
      );
    }
  }
};

export { installedVersion, fetchInfo, formatInfo, localInfo, formatLocal, __test };
