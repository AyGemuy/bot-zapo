// @generated wudysoft-api — /api/anime/manga-plus (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/manga-plus","name":"manga-plus","params":["action"],"required":["action"],"actions":["manga_detail","chapters","chapter_detail","search"],"options":{"action":["manga_detail","chapters","chapter_detail","search"]},"primary":null,"image":null,"title":"Manga Plus"};

export default {
  name: "manga-plus",
  aliases: ["mangaplus"],
  description: "Manga Plus (API anime)",
  example: "manga-plus",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
