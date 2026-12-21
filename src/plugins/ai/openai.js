// @generated wudysoft-api — /api/ai/openai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/openai","name":"openai","params":["action","prompt","audio","image"],"required":["action"],"actions":["models","generate","status"],"options":{"action":["models","generate","status"]},"primary":"prompt","image":"image","title":"Openai","resp":["status","action"]};

export default {
  name: "openai",
  aliases: [],
  description: "Openai (API ai)",
  example: "openai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
