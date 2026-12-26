// Tema/wallpaper OBROLAN WhatsApp (bukan tema bot): ProtocolMessage type 34 (CHAT_THEME_SETTING) + ChatThemeSetting.
// Dikirim lewat relayMessage ke chat tujuan; WhatsApp lawan bicara/anggota grup ikut menerapkan temanya.
import crypto from "node:crypto";

import { withStanzaNodes } from "@/client/wa/stanza.js";

import { autobind } from "@/helper/autobind.js";
const TYPE_CHAT_THEME_SETTING = 34;
const now = () => Date.now();
const ANIMATED = ["gradient", "iridescent", "aurora", "lavaLamp"];
const argb = h => (0xff000000 + parseInt(h.slice(1), 16)) >>> 0;

/** Preset warna solid (terang / gelap). */
const COLORS = {
  hijau: ["#C8E6C9", "#1B5E20"],
  biru: ["#BBDEFB", "#0D47A1"],
  ungu: ["#E1BEE7", "#4A148C"],
  pink: ["#F8BBD0", "#880E4F"],
  merah: ["#FFCDD2", "#B71C1C"],
  oranye: ["#FFE0B2", "#E65100"],
  kuning: ["#FFF9C4", "#F57F17"],
  tosca: ["#B2DFDB", "#004D40"],
  abu: ["#E0E0E0", "#212121"],
  hitam: ["#303030", "#000000"],
  putih: ["#FFFFFF", "#424242"]
};

const hex = c => {
  const s = String(c ?? "")
    .trim()
    .replace(/^#/, "");
  return /^[0-9a-f]{6}$/i.test(s) ? `#${s.toUpperCase()}` : null;
};

/** chat-theme: kumpulan fungsi modul ini dibungkus kelas (instance tunggal; fungsi bernama diekspor sebagai alias). */
class ChatThemeService {
  constructor() {
    autobind(this, ["themeSetting", "setChatTheme"]);
  }

  /** Susun ChatThemeSetting dari opsi sederhana. */
  themeSetting(opts = {}) {
    const base = { settingTimestampMs: now() };
    if (opts.colorSchemeId) base.colorSchemeId = String(opts.colorSchemeId);
    switch (opts.mode) {
      case "clear":
        return { ...base, clearTheme: true };
      case "default":
        return { ...base, defaultWallpaper: { isDoodleEnabled: opts.doodle !== false } };
      case "solid": {
        const [l, d] = COLORS[String(opts.color).toLowerCase()] ?? [];
        const light = hex(opts.colorLight ?? opts.color) ?? l;
        const dark = hex(opts.colorDark) ?? d ?? light;
        if (!light) throw new Error("warna tidak valid (pakai nama preset atau #RRGGBB)");
        return {
          ...base,
          solidColor: {
            backgroundLightArgb: argb(light),
            backgroundDarkArgb: argb(dark),
            isDoodleEnabled: opts.doodle === true
          }
        };
      }
      case "animated": {
        const id = ANIMATED.find(a => a.toLowerCase() === String(opts.animatedId).toLowerCase());
        if (!id) throw new Error(`animasi tidak dikenal (${ANIMATED.join(", ")})`);
        return { ...base, animatedWallpaper: { animatedWallpaperId: id, dimLevel: opts.dim ?? 0 } };
      }
      case "stock":
        return {
          ...base,
          stockImage: { stockImageId: String(opts.stockImageId), dimLevel: opts.dim ?? 0 }
        };
      case "image": {
        const m = opts.media;
        if (!m?.directPath) throw new Error("media wallpaper belum diunggah");
        return {
          ...base,
          customImage: {
            directPath: m.directPath,
            mediaKey: m.mediaKey,
            fileEncSha256: m.fileEncSha256,
            fileSha256: m.fileSha256,
            dimLevel: opts.dim ?? 0
          }
        };
      }
      default:
        throw new Error(`mode tema tidak dikenal: ${opts.mode}`);
    }
  }

  /** Unggah gambar wallpaper (kunci "WhatsApp Chat Wallpaper Keys", jalur chat-wallpaper-image). */
  async uploadWallpaper(sock, image) {
    const mediaKey = crypto.randomBytes(32);
    const k = Buffer.from(crypto.hkdfSync("sha256", mediaKey, Buffer.alloc(32), Buffer.from("WhatsApp Chat Wallpaper Keys"), 112));
    const iv = k.subarray(0, 16);
    const cipher = crypto.createCipheriv("aes-256-cbc", k.subarray(16, 48), iv);
    const enc = Buffer.concat([cipher.update(image), cipher.final()]);
    const mac = crypto.createHmac("sha256", k.subarray(48, 80)).update(iv).update(enc).digest().subarray(0, 10);
    const file = Buffer.concat([enc, mac]);
    const sha = b => crypto.createHash("sha256").update(b).digest();
    const fileEncSha256 = sha(file);
    const directPath = await uploadRaw(sock, "mms/chat-wallpaper-image", fileEncSha256.toString("base64url"), file);
    return { directPath, mediaKey, fileEncSha256, fileSha256: sha(image) };
  }

  /**
   * Ganti tema obrolan WhatsApp.
   * mode: "solid" | "default" | "stock" | "animated" | "image" (Buffer di `image`) | "clear"
   */
  async setChatTheme(sock, jid, opts = {}) {
    const o = { ...opts };
    if (o.mode === "image") {
      if (!o.image) throw new Error("gambar wallpaper wajib");
      o.media = await this.uploadWallpaper(sock, o.image);
    }
    const chatThemeSetting = this.themeSetting(o);
    // WhatsApp mengharapkan <message type="media"> dengan <enc mediatype="chat_theme">
    const id = await withStanzaNodes(
      [],
      () => sock.relayMessage(jid, { protocolMessage: { type: TYPE_CHAT_THEME_SETTING, chatThemeSetting } }, {}),
      [],
      markChatTheme
    );
    return { id, chatThemeSetting };
  }
}

function markChatTheme(node) {
  const walk = n => {
    if (!n || typeof n !== "object" || !n.tag) return n;
    const attrs = n.tag === "enc" ? { ...n.attrs, mediatype: "chat_theme" } : n.attrs;
    return { ...n, attrs, content: Array.isArray(n.content) ? n.content.map(walk) : n.content };
  };
  const out = walk(node);
  return { ...out, attrs: { ...out.attrs, type: "media" } };
}

/** Unggah mentah ke server media WhatsApp; mengembalikan direct_path. */
async function uploadRaw(sock, route, token, body, type = "application/octet-stream") {
  const find = n =>
    n?.tag === "media_conn" ? n : Array.isArray(n?.content) ? n.content.map(find).find(Boolean) : null;
  let status = 0;
  for (let i = 0; i < 4; i++) {
    const conn = find(
      await sock.query({
        tag: "iq",
        attrs: { type: "set", xmlns: "w:m", to: "s.whatsapp.net" },
        content: [{ tag: "media_conn", attrs: {} }]
      })
    );
    const hosts = (conn?.content ?? []).filter(n => n.tag === "host").map(n => n.attrs.hostname);
    if (!hosts.length) throw new Error("server media tidak tersedia");
    const t = encodeURIComponent(token);
    const res = await fetch(`https://${hosts[i % hosts.length]}/${route}/${t}?auth=${encodeURIComponent(conn.attrs.auth)}&token=${t}`, {
      method: "POST",
      headers: { "Content-Type": type, Origin: "https://web.whatsapp.com" },
      body,
      signal: AbortSignal.timeout(30_000)
    });
    status = res.status;
    const json = await res.json().catch(() => null);
    const path = json?.direct_path || json?.directPath;
    if (res.ok && path) return path;
  }
  throw new Error(`unggah media gagal (status ${status})`);
}
const chatThemeService = new ChatThemeService();
const themeSetting = chatThemeService.themeSetting;
const setChatTheme = chatThemeService.setChatTheme;


export { setChatTheme, themeSetting, uploadRaw, COLORS, ANIMATED, TYPE_CHAT_THEME_SETTING };

export { chatThemeService };
