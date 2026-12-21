// @generated wudysoft-api — /api/anime/komik-indo (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/komik-indo","name":"komik-indo","params":[],"required":[],"method":"get","primary":null,"image":null,"title":"Komik Indo","kind":"data","resp":["mangaData","spoilerImages","relatedPosts","chapters","title","chapterDescription","prevChapterLink","nextChapterLink","chapterImages"]};

export default {
  name: "komik-indo",
  aliases: ["komikindo"],
  description: "Komik Indo (API anime)",
  example: "komik-indo",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
