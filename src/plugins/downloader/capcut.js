// Unduh video/template CapCut. Ditulis manual (tidak tertimpa `npm run gen:api-plugins`).
//   .capcut <tautan>            → coba versi terbaru, lalu versi lain sampai dapat video
//   .capcut <tautan> --v 3      → versi tertentu · .capcut --v list
import { callApi } from "@/api/wudysoft.js";

const API = { id: "download/capcut", name: "capcut", versions: [1, 2, 3, 4, 5, 6, 7], params: ["url", "type"], required: ["url"], primary: "url", image: null, title: "CapCut Downloader", kind: "video", resp: ["videoUrl", "video", "url", "download"] };

export default {
  name: "capcut",
  aliases: ["cc", "capcutdl"],
  description: "Unduh video CapCut tanpa ribet (otomatis pindah versi bila gagal)",
  example: "capcut https://www.capcut.com/tv2/xxxx/",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
