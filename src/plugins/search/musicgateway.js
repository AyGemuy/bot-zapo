// @generated wudysoft-api — /api/search/music-gateway (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/music-gateway","name":"musicgateway","params":["action","query","slug"],"required":["action"],"actions":["search","detail"],"primary":"query","image":null,"title":"Music Gateway","resp":["status","action"]};

export default {
  name: "musicgateway",
  aliases: ["music-gateway"],
  description: "Music Gateway (API search)",
  example: "musicgateway <query>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
