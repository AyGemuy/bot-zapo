// @generated wudysoft-api — /api/ai/clever-ai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/clever-ai","name":"cleverai","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Clever Ai"};

export default {
  name: "cleverai",
  aliases: ["clever-ai"],
  description: "Clever Ai (API ai)",
  example: "cleverai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
