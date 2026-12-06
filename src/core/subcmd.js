// Pembantu plugin berbasis sub-perintah: "<cmd> <sub> <argumen>" → tabel handler, hasil tampil sebagai kartu rich.
const MAX_JSON = 3200;

export function jidOf(ctx, text = "") {
  const num = String(text).replace(/\D/g, "");
  if (ctx.mentionedJid?.[0]) return ctx.mentionedJid[0];
  if (ctx.quoted?.sender) return ctx.quoted.sender;
  if (num.length >= 8) return `${num}@s.whatsapp.net`;
  return ctx.sender;
}

export function asJson(text, fallback) {
  const t = String(text || "").trim();
  if (!t) return fallback;
  return JSON.parse(t);
}

export function flagsOf(text) {
  const flags = {};
  const rest = String(text || "")
    .replace(/--([\w-]+)(?:=("[^"]*"|\S+))?/g, (_, k, v) => {
      flags[k] = v === undefined ? true : v.replace(/^"|"$/g, "");
      return "";
    })
    .trim();
  return { flags, rest };
}

function show(v) {
  if (v == null) return "-";
  if (typeof v === "string") return v;
  return JSON.stringify(v, (_, x) => (typeof x === "bigint" ? String(x) : x instanceof Uint8Array ? `<${x.length} byte>` : x), 2);
}

/**
 * Jalankan sub-perintah.
 * table: { nama: { help, run: async ({ sock, ctx, args, text, flags }) => hasil } }
 * Hasil string → teks; objek/array → blok JSON; { card: spec } → kartu rich apa adanya.
 */
export async function runSub(sock, ctx, { title, table, usage }) {
  const raw = (ctx.query || ctx.args?.join(" ") || "").trim();
  const [first = "", ...more] = raw.split(/\s+/);
  const sub = first.toLowerCase();
  const text = more.join(" ");
  const item = table[sub];
  const p = ctx.prefix || ".";
  if (!item) {
    const rows = Object.entries(table).map(([k, v]) => [`${p}${usage} ${k}`, v.help]);
    return ctx.send.card({ title, text: "Pilih salah satu sub-perintah.", table: [["Perintah", "Fungsi"], ...rows], tip: "Contoh: " + `${p}${usage} ${Object.keys(table)[0]}` });
  }
  try {
    await ctx.react("⏳");
    const { flags, rest } = flagsOf(text);
    const out = await item.run({ sock, ctx, args: rest.split(/\s+/).filter(Boolean), text: rest, flags });
    await ctx.react("✅");
    if (out?.card) return ctx.send.card(out.card);
    const body = show(out);
    if (typeof out === "string") return ctx.send.card({ title, text: body });
    return ctx.send.card({ title: `${title} · ${sub}`, code: { lang: "json", code: body.slice(0, MAX_JSON) } });
  } catch (e) {
    await ctx.react("❌");
    return ctx.reply(`❌ ${title} · ${sub} gagal: ${e?.message || e}`);
  }
}
