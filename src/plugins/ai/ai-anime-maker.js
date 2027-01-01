// @generated wudysoft-api — /api/ai/ai-anime-maker (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/ai-anime-maker","name":"ai-anime-maker","params":["action","url","style","lang","image","img","raw"],"required":["action"],"actions":["generate","styles"],"options":{"action":["generate","styles"]},"primary":"url","image":"image","title":"Ai Anime Maker","resp":["action"]};

export default {
  name: "ai-anime-maker",
  aliases: ["aianimemaker"],
  description: "Ai Anime Maker (API ai)",
  example: "ai-anime-maker <url>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
