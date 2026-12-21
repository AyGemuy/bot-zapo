// @generated wudysoft-api — /api/search/pixu (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/pixu","name":"pixu","params":["action","query","imageUrl"],"required":["action"],"actions":["search","generate"],"options":{"action":["search","generate"]},"primary":"query","image":"imageUrl","title":"Pixu"};

export default {
  name: "pixu",
  aliases: [],
  description: "Pixu (API search)",
  example: "pixu <query>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
