// @generated wudysoft-api — /api/ai/senzia (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/senzia","name":"ai-senzia","params":["action"],"required":["action"],"actions":["models","generate"],"options":{"action":["models","generate"]},"primary":null,"image":null,"title":"Senzia","resp":["status","action"]};

export default {
  name: "ai-senzia",
  aliases: ["aisenzia"],
  description: "Senzia (API ai)",
  example: "ai-senzia",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
