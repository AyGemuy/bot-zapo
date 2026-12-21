// @generated wudysoft-api — /api/anime/kitsu
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/kitsu","name":"kitsu","params":["action","query","offset"],"required":[],"actions":["searchAnime","listAnime","searchManga","listManga","searchDrama","listDrama","listUsers","getUser","listGenres","findCharacter"],"options":{"action":["searchAnime","listAnime","searchManga","listManga","searchDrama","listDrama","listUsers","getUser","listGenres","findCharacter"]},"primary":"query","image":null,"title":"Kitsu","kind":"data","resp":["data"]};

export default {
  name: "kitsu",
  aliases: [],
  description: "Kitsu (API anime)",
  example: "kitsu <query>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
