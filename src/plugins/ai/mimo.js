// @generated wudysoft-api — /api/ai/mimo (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/mimo","name":"mimo","params":["action","mode","prompt","messages","model","image","systemPrompt"],"required":["action"],"actions":["models","chat"],"options":{"action":["models","chat"]},"primary":"prompt","image":"image","title":"Mimo","resp":["status","mode","total","models"]};

export default {
  name: "mimo",
  aliases: [],
  description: "Mimo (API ai)",
  example: "mimo <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
