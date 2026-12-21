// @generated wudysoft-api — /api/nsfw/xpanas (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"nsfw/xpanas","name":"xpanas","params":["action","query","url"],"required":["action"],"actions":["search","detail"],"options":{"action":["search","detail"]},"primary":"query","image":null,"title":"Xpanas"};

export default {
  name: "xpanas",
  aliases: [],
  description: "Xpanas (API nsfw)",
  example: "xpanas <query>",
  category: "NSFW",
  limit: false,
  nsfw: true,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
