// @generated wudysoft-api — /api/ai/llm7 (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/llm7","name":"llm7","params":["action","prompt"],"required":["action"],"actions":["models","chat"],"options":{"action":["models","chat"]},"primary":"prompt","image":null,"title":"Llm7"};

export default {
  name: "llm7",
  aliases: [],
  description: "Llm7 (API ai)",
  example: "llm7 <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
