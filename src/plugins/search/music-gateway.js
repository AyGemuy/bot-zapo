// @generated wudysoft-api — /api/search/music-gateway (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/music-gateway","name":"music-gateway","params":["action","query","slug"],"required":["action"],"actions":["search","detail"],"options":{"action":["search","detail"]},"primary":"query","image":null,"title":"Music Gateway","resp":["status","action"]};

export default {
  name: "music-gateway",
  aliases: ["musicgateway"],
  description: "Music Gateway (API search)",
  example: "music-gateway <query>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
