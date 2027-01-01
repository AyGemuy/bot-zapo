// @generated wudysoft-api — /api/ai/gochu (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/gochu","name":"ai-gochu","params":["action"],"required":["action"],"actions":["character","characters","chat"],"options":{"action":["character","characters","chat"]},"primary":null,"image":null,"title":"Gochu","resp":["status","action"]};

export default {
  name: "ai-gochu",
  aliases: ["aigochu"],
  description: "Gochu (API ai)",
  example: "ai-gochu",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
