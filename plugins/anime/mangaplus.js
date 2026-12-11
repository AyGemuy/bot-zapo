// @generated wudysoft-api — /api/anime/mangaplus (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "anime/mangaplus",
  name: "mangaplus",
  params: ["action"],
  required: ["action"],
  actions: ["manga_detail", "chapters", "chapter_detail", "search"],
  primary: null,
  image: null,
  title: "Mangaplus"
};

export default {
  name: "mangaplus",
  aliases: [],
  description: "Mangaplus (API anime)",
  example: "mangaplus",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
