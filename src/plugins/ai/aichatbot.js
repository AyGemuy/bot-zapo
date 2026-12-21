// @generated wudysoft-api — /api/ai/ai-chatbot (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/ai-chatbot","name":"aichatbot","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Ai Chatbot","resp":["status","error","modelDipilih","auth","trial","reqPayload","resApi","resAi"]};

export default {
  name: "aichatbot",
  aliases: ["ai-chatbot"],
  description: "Ai Chatbot (API ai)",
  example: "aichatbot <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
