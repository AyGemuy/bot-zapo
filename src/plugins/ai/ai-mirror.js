// @generated wudysoft-api — /api/ai/ai-mirror (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/ai-mirror","name":"ai-mirror","params":["action","imageUrl","task_id"],"required":["action"],"actions":["generate","status"],"options":{"action":["generate","status"]},"primary":null,"image":"imageUrl","title":"Ai Mirror"};

export default {
  name: "ai-mirror",
  aliases: ["aimirror"],
  description: "Ai Mirror (API ai)",
  example: "ai-mirror",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
