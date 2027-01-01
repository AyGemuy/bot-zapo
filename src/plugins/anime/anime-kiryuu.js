// @generated wudysoft-api — /api/anime/kiryuu
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/kiryuu","name":"anime-kiryuu","versions":[1,2,3],"params":["action","query","url","keyword","q","slug"],"required":[],"actions":["search","detail","latest","popular","download","home"],"options":{"action":["search","detail","latest","popular","download","home"]},"primary":"query","image":null,"title":"Kiryuu","kind":"image","resp":["title","altTitle","description","status","type","released","author","updatedOn","rating","image","chapters","thumbnail"]};

export default {
  name: "anime-kiryuu",
  aliases: ["animekiryuu"],
  description: "Kiryuu (API anime) · 3 versi",
  example: "anime-kiryuu <query> --v 3",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
