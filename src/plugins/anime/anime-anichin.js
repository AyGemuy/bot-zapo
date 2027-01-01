// @generated wudysoft-api — /api/anime/anichin (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/anichin","name":"anime-anichin","versions":[1,2,3],"params":["action"],"required":["action"],"actions":["home","latest","popular","search","detail","episode","schedule","filters","filter"],"options":{"action":["home","latest","popular","search","detail","episode","schedule","filters","filter"]},"primary":null,"image":null,"title":"Anichin"};

export default {
  name: "anime-anichin",
  aliases: ["animeanichin"],
  description: "Anichin (API anime) · 3 versi",
  example: "anime-anichin --v 3",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
