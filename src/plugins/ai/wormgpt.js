// @generated wudysoft-api — /api/ai/wormgpt (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/wormgpt","name":"wormgpt","params":["action","prompt"],"required":["action"],"actions":["register","chat","models","usage"],"options":{"action":["register","chat","models","usage"]},"primary":"prompt","image":null,"title":"Wormgpt"};

export default {
  name: "wormgpt",
  aliases: [],
  description: "Wormgpt (API ai)",
  example: "wormgpt <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
