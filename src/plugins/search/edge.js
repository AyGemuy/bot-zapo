// @generated wudysoft-api — /api/search/edge (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/edge","name":"edge","params":["action","q","image"],"required":["action"],"actions":["web","news","images","videos","suggest","visual","weather","translate","app_info"],"options":{"action":["web","news","images","videos","suggest","visual","weather","translate","app_info"]},"primary":"q","image":"image","title":"Edge","resp":["action"]};

export default {
  name: "edge",
  aliases: [],
  description: "Edge (API search)",
  example: "edge <q>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
