// Tema/wallpaper OBROLAN WhatsApp (bukan tema bot): ProtocolMessage type 34 (CHAT_THEME_SETTING) + ChatThemeSetting.
// Dikirim lewat relayMessage ke chat tujuan; WhatsApp lawan bicara/anggota grup ikut menerapkan temanya.
import * as wa from "@/client/wa/index.js";

import { autobind } from "@/helper/autobind.js";
const TYPE_CHAT_THEME_SETTING = 34;
const now = () => Date.now();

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
          solidColor: { colorLight: light, colorDark: dark, isDoodleEnabled: opts.doodle === true }
        };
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

  /**
   * Ganti tema obrolan WhatsApp.
   * mode: "solid" | "default" | "stock" | "image" (Buffer/path/URL di `image`) | "clear"
   */
  async setChatTheme(sock, jid, opts = {}) {
    const o = { ...opts };
    if (o.mode === "image") {
      if (!o.image) throw new Error("gambar wallpaper wajib");
      const m = await wa.prepMedia({ image: o.image }, { client: sock.client });
      o.media = m.imageMessage;
    }
    const chatThemeSetting = this.themeSetting(o);
    const id = await sock.relayMessage(
      jid,
      { protocolMessage: { type: TYPE_CHAT_THEME_SETTING, chatThemeSetting } },
      {}
    );
    return { id, chatThemeSetting };
  }
}
const chatThemeService = new ChatThemeService();
const themeSetting = chatThemeService.themeSetting;
const setChatTheme = chatThemeService.setChatTheme;


export { setChatTheme, themeSetting, COLORS, TYPE_CHAT_THEME_SETTING };

export { chatThemeService };
