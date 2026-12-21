// @generated wudysoft-api — /api/ai/llama-coder (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/llama-coder","name":"llama-coder","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Llama Coder","resp":["error","models","chatId","messageId","fullCompletion"]};

export default {
  name: "llama-coder",
  aliases: ["llamacoder"],
  description: "Llama Coder (API ai)",
  example: "llama-coder <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
