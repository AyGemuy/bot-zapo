// @generated wudysoft-api — /api/ai/code12 (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/code12","name":"code12","params":["action","mode","image"],"required":["action"],"actions":["credits","models","generate"],"options":{"action":["credits","models","generate"]},"primary":null,"image":"image","title":"Code12","resp":["status","action"]};

export default {
  name: "code12",
  aliases: [],
  description: "Code12 (API ai)",
  example: "code12",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
