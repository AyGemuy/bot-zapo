// Jembatan "full auto" ke API wudysoft.
//
// Dua tugas:
//   1. dynamic()  → mendaftarkan SETIAP keluarga endpoint yang ditemukan otomatis dari server
//                   (GET /api/routes) sebagai perintah, walau belum ada berkas plugin-nya.
//                   Jadi endpoint baru langsung bisa dipakai tanpa generate ulang apa pun.
//   2. .api       → status, cari, segarkan, uji, lupa, dan menjalankan keluarga mana pun.
import { callApi } from "@/api/wudysoft.js";
import { apiBase } from "@/render/api-base.js";
import * as discovery from "@/api/api-discovery.js";
import * as learn from "@/api/api-learn.js";
import http from "@/core/http.js";

// kategori server → kategori menu bot (yang tidak terdaftar memakai nama kategori server)
const MENU_CATEGORY = {
  ai: "Ai",
  gpt: "Ai",
  download: "Downloader",
  search: "Search",
  info: "Info",
  anime: "Anime",
  maker: "Maker",
  canvas: "Maker",
  sticker: "Sticker",
  tools: "Tools",
  game: "Game",
  fun: "Fun",
  islami: "Islami",
  news: "Berita",
  quotes: "Quotes",
  random: "Random",
  sound: "Sound",
  film: "Film",
  music: "Music",
  stalker: "Stalker",
  apps: "Tools",
  nsfw: "Dewasa"
};
// kategori yang perintahnya ditampilkan di menu; sisanya tetap bisa dipanggil, hanya tidak memenuhi menu
const VISIBLE = new Set([
  "download",
  "search",
  "info",
  "anime",
  "maker",
  "canvas",
  "sticker",
  "tools",
  "game",
  "fun",
  "islami",
  "news",
  "quotes",
  "random",
  "sound",
  "film",
  "music",
  "stalker"
]);

const SLUG = /^[a-z0-9][a-z0-9-]*$/;
const nameOf = id => String(id).split("/").pop() ?? "";
const menuCategory = cat =>
  MENU_CATEGORY[String(cat ?? "").toLowerCase()] ?? String(cat || "Tools");
const titleOf = fam =>
  String(fam?.label || nameOf(fam?.id) || "").replace(/\b\w/g, c => c.toUpperCase());

/** Deskripsi API untuk satu keluarga: dipakai callApi seperti `const API` pada plugin hasil generate. */
export function descriptor(id) {
  const fam = discovery.family(id);
  if (!fam) return null;
  const routes = fam.versions.map(v => discovery.routeOf(id, v)).filter(Boolean);
  const params = [...new Set(routes.flatMap(r => r.p ?? []))];
  // wajib tidak digabung antar versi: callApi memakai aturan rute versi yang dipanggil
  const required = [];
  const text = [
    "prompt",
    "query",
    "q",
    "text",
    "url",
    "link",
    "input",
    "message",
    "question",
    "username",
    "title",
    "name",
    "id",
    "code",
    "html",
    "content"
  ];
  let primary = text.find(t => params.includes(t)) ?? null;
  // server sering membaca url/q lewat `...params` sehingga tidak tampak di metadata rute
  if (!primary) {
    const guess = String(fam.category).toLowerCase() === "search" ? "q" : "url";
    if (!params.includes(guess)) params.push(guess);
    primary = guess;
  }
  return {
    id,
    name: nameOf(id),
    title: titleOf(fam),
    params,
    required,
    primary,
    image: ["imageUrl", "image", "img", "photo"].find(p => params.includes(p)) ?? null,
    versions: fam.versions,
    ...(learn.kindOf(id) ? { kind: learn.kindOf(id) } : {}),
    ...(learn.respOf(id).length ? { resp: learn.respOf(id) } : {})
  };
}

/** Nama perintah untuk keluarga yang belum punya plugin: pakai segmen terakhir id yang aman. */
function commandName(id) {
  const base = nameOf(id).toLowerCase();
  return SLUG.test(base) && base.length <= 24 ? base : "";
}

/**
 * Daftar perintah tambahan (dipakai CommandLoader lewat `dynamic()`).
 * Hanya keluarga yang belum punya perintah dengan nama sama.
 */
export function dynamicCommands(existing = new Set()) {
  const out = [];
  const taken = new Set(existing);
  for (const fam of discovery.families()) {
    const name = commandName(fam.id);
    if (!name || taken.has(name)) continue;
    taken.add(name);
    const cat = String(fam.category ?? "").toLowerCase();
    out.push({
      name,
      aliases: [],
      category: menuCategory(cat),
      hidden: !VISIBLE.has(cat),
      meta: { family: fam.id }
    });
  }
  return out;
}

// aksi yang tersedia per keluarga (hasil tanya sekali, diingat 1 jam)
const ACTIONS = new Map();
const ACTION_TTL = 60 * 60 * 1000;

async function actionsOf(id) {
  const hit = ACTIONS.get(id);
  if (hit && Date.now() - hit.at < ACTION_TTL) return hit.list;
  try {
    const res = await http.request({
      url: `${apiBase()}/api/${id}`,
      method: "GET",
      responseType: "arraybuffer",
      timeout: 30e3
    });
    const data = JSON.parse(Buffer.from(res.data).toString("utf8"));
    const list = data?.available_actions ?? data?.actions ?? data?.data?.available_actions ?? [];
    const clean = (Array.isArray(list) ? list : [])
      .map(String)
      .filter(a => /^[a-z0-9_-]+$/i.test(a));
    ACTIONS.set(id, { at: Date.now(), list: clean });
    return clean;
  } catch {
    ACTIONS.set(id, { at: Date.now(), list: [] });
    return [];
  }
}

const PREFERRED = {
  download: ["download", "resolve", "video", "audio", "info"],
  search: ["search", "query", "find"],
  ai: ["chat", "ask", "generate"],
  gpt: ["chat", "ask", "generate"],
  anime: ["search", "info", "download"],
  info: ["info", "get", "search"],
  stalker: ["info", "profile", "get"]
};

/** Lengkapi --action bila perintahnya butuh, memakai aksi yang benar-benar disediakan server. */
async function withAction(ctx, api, fam) {
  const needsAction = (fam?.versions ?? []).some(v =>
    (discovery.routeOf(api.id, v)?.r ?? []).includes("action")
  );
  if (!needsAction) return ctx;
  const first = String(ctx.args?.[0] ?? "").toLowerCase();
  const known = await actionsOf(api.id);
  if (known.length) api.actions = known;
  if (known.includes(first)) return ctx; // pengguna sudah menulis aksinya sendiri
  const want = PREFERRED[String(fam?.category ?? "").toLowerCase()] ?? [
    "download",
    "search",
    "chat",
    "info"
  ];
  // server tidak membocorkan daftar aksi → pakai dugaan kategori, biar tidak berhenti di validasi
  const pick = want.find(a => known.includes(a)) ?? known[0] ?? want[0];
  if (!pick) return ctx;
  const body = String(ctx.query ?? "");
  ctx.query = `--action ${pick}${body ? ` ${body}` : ""}`;
  ctx.args = ["--action", pick, ...(ctx.args ?? [])];
  return ctx;
}

const rupiah = n => String(n ?? 0);
const ago = ms => {
  if (!ms) return "belum pernah";
  const s = Math.round(ms / 1000);
  if (s < 90) return `${s} detik lalu`;
  const m = Math.round(s / 60);
  if (m < 90) return `${m} menit lalu`;
  return `${Math.round(m / 60)} jam lalu`;
};

async function statusText(ctx) {
  const d = discovery.stats();
  const l = learn.summary();
  const lines = [
    "*Sinkron API otomatis*",
    `Sumber data : ${d.base || "belum tersambung"}`,
    `Rute server : ${rupiah(d.routes)}`,
    `Keluarga    : ${rupiah(d.families)} (${rupiah(d.versions)} versi)`,
    `Diperbarui  : ${ago(d.age)}`,
    `Penyegaran  : ${d.refreshing ? "sedang jalan" : "menunggu jadwal"}`,
    "",
    "*Hasil belajar*",
    `Keluarga dikenal : ${rupiah(l.families)}`,
    `Versi menjawab   : ${rupiah(l.ok)} keluarga`,
    `Versi mati       : ${rupiah(l.dead)}`,
    `Obrolan AI       : ${rupiah(l.chats)}`,
    `Param dipelajari : ${rupiah(l.params)}`
  ];
  if (d.lastError) lines.push("", `_Catatan:_ ${d.lastError}`);
  return lines.join("\n");
}

export default {
  name: "apisync",
  aliases: ["apisinkron", "syncapi", "apiwudy"],
  category: "Tools",
  description:
    "Sinkron API otomatis: status, cari endpoint, segarkan, uji versi, lupa hasil belajar",
  usage:
    ".apisync status | .apisync cari <kata> | .apisync segarkan | .apisync uji <keluarga> | .apisync lupa <keluarga> | .apisync <keluarga> <argumen>",
  example: ".apisync cari spotify",
  cooldown: 5,
  limit: { free: 2, premium: 5 },

  /** Perintah tambahan untuk keluarga endpoint yang belum punya plugin. */
  async dynamic({ existing } = {}) {
    return dynamicCommands(existing);
  },

  async execute({ ctx }) {
    const cmd = String(ctx.command ?? "").toLowerCase();
    const sub = String(ctx.args?.[0] ?? "").toLowerCase();
    const rest = ctx.args ?? [];

    // dipanggil lewat nama keluarga otomatis (mis. .ythub <url>)
    const MINE = new Set(["apisync", "apisinkron", "syncapi", "apiwudy"]);
    if (!MINE.has(cmd)) {
      const id =
        ctx.meta?.family ??
        ctx.commandMeta?.family ??
        discovery.families().find(f => commandName(f.id) === cmd)?.id;
      const api = id ? descriptor(id) : null;
      if (!api) return ctx.fail(`Endpoint *${cmd}* tidak dikenal. Coba *.apisync cari ${cmd}*.`);
      if (String(ctx.flag("v", { value: true }) ?? "") === "list")
        return ctx.reply(`${api.title} · versi ${api.versions.join(", ") || "-"}`);
      await withAction(ctx, api, discovery.family(id));
      return callApi(ctx, api);
    }

    if (!sub || sub === "status") return ctx.reply(await statusText(ctx));

    if (["segarkan", "sync", "refresh", "perbarui"].includes(sub)) {
      await ctx.react("⏳");
      const r = await discovery.refresh({ force: true });
      if (!r.ok) {
        await ctx.react("❌");
        return ctx.fail(`Gagal menyegarkan: ${r.error}`);
      }
      await ctx.react("✅");
      return ctx.reply(
        `*API disegarkan*\n${rupiah(r.routes)} rute · ${rupiah(r.families)} keluarga · ${r.ms} ms`
      );
    }

    if (["cari", "find", "search"].includes(sub)) {
      const q = rest.slice(1).join(" ");
      if (!q) return ctx.usage("Sebutkan kata yang dicari.\n\n_Contoh:_ .apisync cari spotify");
      const hits = discovery.find(q).slice(0, 40);
      if (!hits.length) return ctx.fail(`Tidak ada endpoint yang cocok dengan *${q}*.`);
      const P = ctx.prefix ?? ".";
      return ctx.pickList(
        `Endpoint: ${q}`,
        hits.map(f => ({
          title: f.id,
          description: `${f.versions.length} versi · ${f.category}`,
          id: `${P}${commandName(f.id) || nameOf(f.id)}`
        })),
        { body: `Ditemukan *${hits.length}* endpoint. Pilih satu untuk melihat contoh pakainya.` }
      );
    }

    if (["uji", "test", "tes"].includes(sub)) {
      const q = rest.slice(1).join(" ");
      if (!q)
        return ctx.usage("Sebutkan keluarga endpoint.\n\n_Contoh:_ .apisync uji download/spotify");
      const fam = discovery.family(q) ?? discovery.family(discovery.find(q)[0]?.id ?? "");
      if (!fam) return ctx.fail(`Keluarga *${q}* tidak dikenal.`);
      await ctx.react("⏳");
      const detail = learn.detail(fam.id);
      const lines = [
        `*${fam.id}*`,
        `Versi server : ${fam.versions.join(", ") || "-"}`,
        `Versi menjawab: ${detail?.ok?.join(", ") || "belum ada catatan"}`,
        `Versi mati    : ${detail?.dead?.join(", ") || "-"}`,
        `Param dipelajari: ${
          Object.values(detail?.params ?? {})
            .flat()
            .join(", ") || "-"
        }`
      ];
      await ctx.react("✅");
      return ctx.reply(lines.join("\n"));
    }

    if (["lupa", "reset", "hapus"].includes(sub)) {
      const q = rest.slice(1).join(" ");
      if (!q) {
        learn.forget();
        return ctx.reply(
          "Hasil belajar dihapus seluruhnya. Versi akan dipelajari ulang saat dipakai."
        );
      }
      const fam = discovery.family(q) ?? discovery.family(discovery.find(q)[0]?.id ?? "");
      if (!fam) return ctx.fail(`Keluarga *${q}* tidak dikenal.`);
      learn.forget(fam.id);
      return ctx.reply(`Catatan belajar *${fam.id}* dihapus.`);
    }

    // .api <keluarga> <argumen> → jalankan langsung
    const fam = discovery.family(sub) ?? discovery.family(discovery.find(sub)[0]?.id ?? "");
    if (fam) {
      const api = descriptor(fam.id);
      if (!api) return ctx.fail(`Endpoint *${fam.id}* belum bisa dipakai.`);
      const rest2 = rest.slice(1).join(" ");
      if (rest2) ctx.args = rest2.split(/\s+/);
      return callApi(ctx, api);
    }

    return ctx.usage(
      [
        "*Perintah .apisync*",
        "1. .apisync status — kondisi sinkron",
        "2. .apisync cari <kata> — cari endpoint",
        "3. .apisync segarkan — ambil ulang dari server",
        "4. .apisync uji <keluarga> — versi mana yang hidup",
        "5. .apisync lupa [keluarga] — hapus hasil belajar",
        "6. .apisync <keluarga> <argumen> — jalankan langsung"
      ].join("\n")
    );
  }
};
