// @generated wudysoft-api — /api/ai/clever-ai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/clever-ai","name":"clever-ai","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Clever Ai"};

export default {
  name: "clever-ai",
  aliases: ["cleverai"],
  description: "Clever Ai (API ai)",
  example: "clever-ai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
