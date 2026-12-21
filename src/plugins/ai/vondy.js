// @generated wudysoft-api — /api/ai/vondy (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/vondy","name":"vondy","params":["action","prompt"],"required":["action"],"actions":["chat","image"],"options":{"action":["chat","image"]},"primary":"prompt","image":null,"title":"Vondy"};

export default {
  name: "vondy",
  aliases: [],
  description: "Vondy (API ai)",
  example: "vondy <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
