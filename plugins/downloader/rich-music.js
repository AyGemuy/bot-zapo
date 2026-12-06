import axios from "axios";
import { app } from "../../src/core/state.js";

const SEARCH = () => `${app.config?.api?.wudysoft}/api/search/spotify/v3`;
const DOWNLOAD = () => `${app.config?.api?.wudysoft}/api/download/spotify/v6`;
const TRACK = /https?:\/\/open\.spotify\.com\/(?:intl-[a-z]{2}\/)?track\/[a-zA-Z0-9]+/i;

function dur(ms = 0) {
  const s = Math.floor(ms / 1e3);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export default {
  name: "richmusic",
  aliases: ["rmusic", "lagu"],
  description:
    "Musik dengan kartu AI Rich: sampul, info lagu, saran lagu lain, dan audio siap putar",
  category: "Downloader",
  example: ".richmusic Adele - Hello | .richmusic https://open.spotify.com/track/xxx",
  async run({ sock, ctx }) {
    const p = ctx.prefix || ".";
    const q = (ctx.query || ctx.args?.join(" ") || ctx.quoted?.text || "").trim();
    if (!q)
      return ctx.reply(`Masukkan judul atau tautan lagu.\nContoh: *${p}richmusic Adele - Hello*`);
    try {
      await ctx.react("⏳");
      let url = q.match(TRACK)?.[0];
      let others = [];
      let found = null;
      if (!url) {
        const { data } = await axios.get(SEARCH(), {
          params: { action: "search", query: q },
          timeout: 6e4
        });
        const items = data?.data?.tracks?.items || [];
        if (!items.length) {
          await ctx.react("❌");
          return ctx.reply(`❌ Lagu tidak ditemukan: "${q}"`);
        }
        found = items[0];
        url = found.external_urls?.spotify;
        others = items
          .slice(1, 4)
          .map(t => `${p}richmusic ${t.artists?.[0]?.name || ""} ${t.name}`.trim());
      }
      const { data } = await axios.get(DOWNLOAD(), { params: { url }, timeout: 6e4 });
      const meta = data.meta || data.data?.meta || {};
      const dl = data.downloadUrl || data.data?.downloadUrl;
      if (!dl) throw new Error("Tautan audio tidak tersedia.");
      const artist =
        data.artist ||
        (meta.artists || found?.artists || []).map(a => a.name).join(", ") ||
        undefined;
      const res = await axios.get(dl, {
        responseType: "arraybuffer",
        timeout: 9e4,
        headers: { "User-Agent": "Mozilla/5.0" }
      });
      await ctx.send.music({
        title: data.title || meta.name || found?.name || "Lagu",
        artist,
        album: meta.album?.name || found?.album?.name,
        duration: dur(meta.duration_ms || found?.duration_ms),
        year:
          String(meta.album?.release_date || found?.album?.release_date || "").slice(0, 4) ||
          undefined,
        cover: meta.album?.images?.[0]?.url || found?.album?.images?.[0]?.url,
        audio: Buffer.from(res.data),
        suggest: others,
        links: url ? [{ text: "Buka di Spotify", url }] : []
      });
      await ctx.react("✅");
    } catch (e) {
      await ctx.react("❌");
      return ctx.reply(`❌ Musik gagal: ${e?.message || e}`);
    }
  }
};
