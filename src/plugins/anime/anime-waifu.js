// @generated wudysoft-api — /api/anime/waifu
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"anime/waifu","name":"anime-waifu","versions":[1,2,3,4,5,6,7],"params":["action","id","type"],"required":[],"actions":["tags","artists","images","image_detail"],"options":{"action":["tags","artists","images","image_detail"]},"primary":"id","image":null,"title":"Waifu","kind":"data","resp":["status","action","data","result","buffer","contentType","error","available","mode","type"]};

export default {
  name: "anime-waifu",
  aliases: ["animewaifu"],
  description: "Waifu (API anime) · 7 versi",
  example: "anime-waifu <id> --v 7",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
