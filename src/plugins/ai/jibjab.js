// @generated wudysoft-api — /api/ai/jibjab (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/jibjab","name":"jibjab","params":["action","query","image","slug"],"required":["action"],"actions":["search","generate"],"options":{"action":["search","generate"]},"primary":"query","image":"image","title":"Jibjab"};

export default {
  name: "jibjab",
  aliases: [],
  description: "Jibjab (API ai)",
  example: "jibjab <query>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
