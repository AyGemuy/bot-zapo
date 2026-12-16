// @generated wudysoft-api — /api/anime/komikcast (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "anime/komikcast",
  name: "komikcast",
  params: ["action", "query", "page", "url"],
  required: [],
  actions: ["getHotUpdate", "getProjectList", "getKomik", "getSearch", "getDetails", "getChapter"],
  primary: "query",
  image: null,
  title: "Komikcast"
};

export default {
  name: "komikcast",
  aliases: [],
  description: "Komikcast (API anime)",
  example: "komikcast <query>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
