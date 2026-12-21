// @generated wudysoft-api — /api/ai/romantic-ai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/romantic-ai","name":"romantic-ai","params":["action","prompt","messages","traits","query"],"required":["action"],"actions":["chat","image","traits","search","category"],"options":{"action":["chat","image","traits","search","category"]},"primary":"prompt","image":null,"title":"Romantic Ai","resp":["status","action"]};

export default {
  name: "romantic-ai",
  aliases: ["romanticai"],
  description: "Romantic Ai (API ai)",
  example: "romantic-ai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
