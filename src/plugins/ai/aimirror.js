// @generated wudysoft-api — /api/ai/ai-mirror (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/ai-mirror","name":"aimirror","params":["action","imageUrl","task_id"],"required":["action"],"actions":["generate","status"],"primary":null,"image":"imageUrl","title":"Ai Mirror"};

export default {
  name: "aimirror",
  aliases: ["ai-mirror"],
  description: "Ai Mirror (API ai)",
  example: "aimirror",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
