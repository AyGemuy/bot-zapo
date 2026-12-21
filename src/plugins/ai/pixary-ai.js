// @generated wudysoft-api — /api/ai/pixary-ai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/pixary-ai","name":"pixary-ai","params":["action"],"required":["action"],"primary":null,"image":null,"title":"Pixary Ai","resp":["status","action"]};

export default {
  name: "pixary-ai",
  aliases: ["pixaryai"],
  description: "Pixary Ai (API ai)",
  example: "pixary-ai",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
