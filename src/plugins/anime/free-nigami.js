// @generated wudysoft-api — /api/anime/free-nigami (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/free-nigami","name":"free-nigami","params":["action","query","mangaId","chapterId"],"required":["action"],"actions":["search","detail","download"],"options":{"action":["search","detail","download"]},"primary":"query","image":null,"title":"Free Nigami"};

export default {
  name: "free-nigami",
  aliases: ["freenigami"],
  description: "Free Nigami (API anime)",
  example: "free-nigami <query>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
