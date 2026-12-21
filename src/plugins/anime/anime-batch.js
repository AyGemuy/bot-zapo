// @generated wudysoft-api — /api/anime/anime-batch
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/anime-batch","name":"anime-batch","params":["search","url"],"required":[],"primary":"url","image":null,"title":"Anime Batch","kind":"data","resp":["creator","status","data","msg"]};

export default {
  name: "anime-batch",
  aliases: ["animebatch"],
  description: "Anime Batch (API anime)",
  example: "anime-batch <url>",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
