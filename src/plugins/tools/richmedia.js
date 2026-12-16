// Rich "unified" dengan media: teks + audio/gambar/video/dokumen dalam SATU bubble rich (relay + edit susulan).
const last = new Map(); // chat → { key, spec } untuk `.richmedia edit`
const MAX_KEEP = 8 * 1024 * 1024;

export default {
  name: "richmedia",
  aliases: ["unified", "rmedia", "podcastrich"],
  description:
    "Kirim teks + media (audio/gambar/video/dokumen) dalam satu pesan rich; bisa diedit (relay edit)",
  category: "Tools",
  example:
    "reply audio/gambar + .richmedia Judul|isi teks\n.richmedia url https://…/lagu.mp3 Judul|teks\n.richmedia edit teks baru",
  async execute({ ctx, sock, msg, app }) {
    const P = ctx.prefix || ".";
    const query = String(ctx.query ?? "").trim();
    const [sub, ...rest] = query.split(/\s+/);
    const jid = ctx.chat || ctx.id;
    const footer = app.config?.footer || "";

    // ── edit pesan rich terakhir (relay edit) ──
    if (/^edit$/i.test(sub)) {
      const prev = last.get(jid);
      if (!prev)
        return ctx.fail("Belum ada pesan rich bermedia di chat ini. Kirim dulu dengan .richmedia");
      const text = rest.join(" ").trim();
      if (!text) return ctx.usage(`${P}richmedia edit <teks baru>`);
      const u = ctx.unified().setTitle(prev.spec.title).setFooter(footer);
      u.addText(text);
      for (const it of prev.spec.items) u.addMedia(it.src, it);
      await u.edit(jid, prev.key);
      prev.spec.text = text;
      return ctx.react?.("✅");
    }

    // ── sumber media: URL, pesan ini, atau pesan yang di-reply ──
    const items = [];
    let body = query;
    if (/^url$/i.test(sub) && rest[0]) {
      items.push({ src: rest[0] });
      body = rest.slice(1).join(" ").trim();
    } else {
      const holder = ctx.isMedia ? ctx : ctx.quoted?.isMedia ? ctx.quoted : null;
      if (holder) {
        const src = await holder.download?.();
        if (!Buffer.isBuffer(src)) return ctx.fail("Gagal mengunduh media dari pesan.");
        items.push({
          src,
          mimetype: holder.mimetype || undefined,
          name: holder.fileName || undefined
        });
      }
    }
    if (!items.length && !body) {
      return ctx.usage(
        `Reply audio/gambar/video/dokumen + ${P}richmedia Judul|teks\n${P}richmedia url <link> Judul|teks\n${P}richmedia edit <teks baru>`
      );
    }
    const [title, ...t] = body.includes("|") ? body.split("|") : ["", body];
    const text = t.join("|").trim() || (title && !body.includes("|") ? title : "");

    await ctx.react?.("⏳");
    const u = ctx.unified().setFooter(footer);
    const ttl = body.includes("|") ? title.trim() : "";
    if (ttl) u.setTitle(ttl);
    if (text) u.addText(text);
    for (const it of items) u.addMedia(it.src, it);
    try {
      const sent = await u.send(jid, { quoted: msg });
      const keep = items.filter(i => !Buffer.isBuffer(i.src) || i.src.length <= MAX_KEEP);
      last.set(jid, { key: sent?.key, spec: { title: ttl, text, items: keep } });
      if (last.size > 50) last.delete(last.keys().next().value);
      await ctx.react?.("✅");
    } catch (e) {
      await ctx.react?.("❌");
      return ctx.fail(`Gagal mengirim rich bermedia: ${e?.message || e}`);
    }
  }
};
