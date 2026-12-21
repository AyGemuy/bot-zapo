// @generated wudysoft-api — /api/ai/redpill (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/redpill","name":"redpill","params":["action","prompt"],"required":["action"],"actions":["chat","model"],"options":{"action":["chat","model"]},"primary":"prompt","image":null,"title":"Redpill"};

export default {
  name: "redpill",
  aliases: [],
  description: "Redpill (API ai)",
  example: "redpill <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
