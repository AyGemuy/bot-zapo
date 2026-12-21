// @generated wudysoft-api — /api/ai/lipsync (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/lipsync","name":"lipsync","params":["action"],"required":["action"],"actions":["create","status"],"options":{"action":["create","status"]},"primary":null,"image":null,"title":"Lipsync"};

export default {
  name: "lipsync",
  aliases: [],
  description: "Lipsync (API ai)",
  example: "lipsync",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
