// @generated wudysoft-api — /api/anime/free-nigami (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/free-nigami","name":"freenigami","params":["action","query","mangaId","chapterId"],"required":["action"],"actions":["search","detail","download"],"primary":"query","image":null,"title":"Free Nigami"};

export default {
  name: "freenigami",
  aliases: ["free-nigami"],
  description: "Free Nigami (API anime)",
  example: "freenigami <query>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
