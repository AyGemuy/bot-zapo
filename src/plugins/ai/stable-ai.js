// @generated wudysoft-api — /api/ai/stable-ai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/stable-ai","name":"stable-ai","params":["action"],"required":["action"],"actions":["generate","claim","status","models","profile"],"options":{"action":["generate","claim","status","models","profile"]},"primary":null,"image":null,"title":"Stable Ai","resp":["status","action"]};

export default {
  name: "stable-ai",
  aliases: ["stableai"],
  description: "Stable Ai (API ai)",
  example: "stable-ai",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
