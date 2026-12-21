// @generated wudysoft-api — /api/ai/kkv (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/kkv","name":"kkv","params":["action","prompt"],"required":["action"],"actions":["chat","image"],"options":{"action":["chat","image"]},"primary":"prompt","image":null,"title":"Kkv"};

export default {
  name: "kkv",
  aliases: [],
  description: "Kkv (API ai)",
  example: "kkv <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
