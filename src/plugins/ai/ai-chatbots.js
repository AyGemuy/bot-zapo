// @generated wudysoft-api — /api/ai/ai-chatbots (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/ai-chatbots","name":"ai-chatbots","params":["prompt","session_id","messages"],"required":[],"primary":"prompt","image":null,"title":"Ai Chatbots"};

export default {
  name: "ai-chatbots",
  aliases: ["aichatbots"],
  description: "Ai Chatbots (API ai)",
  example: "ai-chatbots <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
