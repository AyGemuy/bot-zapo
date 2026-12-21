// @generated wudysoft-api — /api/ai/poyo (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/poyo","name":"poyo","params":["action"],"required":["action"],"actions":["create","status","upload"],"options":{"action":["create","status","upload"]},"primary":null,"image":null,"title":"Poyo"};

export default {
  name: "poyo",
  aliases: [],
  description: "Poyo (API ai)",
  example: "poyo",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
