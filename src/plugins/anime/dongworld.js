// @generated wudysoft-api — /api/anime/dongworld
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/dongworld","name":"dongworld","params":["action","slug"],"required":["action"],"actions":["home","browse","detail","watch"],"options":{"action":["home","browse","detail","watch"]},"primary":null,"image":null,"title":"Dongworld","kind":"data","resp":["status","action","result"]};

export default {
  name: "dongworld",
  aliases: [],
  description: "Dongworld (API anime)",
  example: "dongworld",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
