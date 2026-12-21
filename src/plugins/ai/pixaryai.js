// @generated wudysoft-api — /api/ai/pixary-ai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/pixary-ai","name":"pixaryai","params":["action"],"required":["action"],"primary":null,"image":null,"title":"Pixary Ai","resp":["status","action"]};

export default {
  name: "pixaryai",
  aliases: ["pixary-ai"],
  description: "Pixary Ai (API ai)",
  example: "pixaryai",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
