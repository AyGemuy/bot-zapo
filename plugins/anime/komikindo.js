// @generated wudysoft-api — /api/anime/komikindo (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "anime/komikindo",
  name: "komikindo",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Komikindo",
  kind: "data",
  resp: [
    "mangaData",
    "spoilerImages",
    "relatedPosts",
    "chapters",
    "title",
    "chapterDescription",
    "prevChapterLink",
    "nextChapterLink",
    "chapterImages"
  ]
};

export default {
  name: "komikindo",
  aliases: [],
  description: "Komikindo (API anime)",
  example: "komikindo",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
