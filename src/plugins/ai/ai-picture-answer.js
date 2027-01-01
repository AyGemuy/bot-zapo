// @generated wudysoft-api — /api/ai/ai-picture-answer (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/ai-picture-answer","name":"ai-picture-answer","params":["image"],"required":["image"],"primary":null,"image":"image","title":"Ai Picture Answer","resp":["status","solution","shareUrl","plan","freeRemaining","error"]};

export default {
  name: "ai-picture-answer",
  aliases: [],
  description: "Ai Picture Answer (API ai)",
  example: "ai-picture-answer",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
