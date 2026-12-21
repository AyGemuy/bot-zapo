// @generated wudysoft-api — /api/ai/romantic-ai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/romantic-ai","name":"romanticai","params":["action","prompt","messages","traits","query"],"required":["action"],"actions":["chat","image","traits","search","category"],"primary":"prompt","image":null,"title":"Romantic Ai","resp":["status","action"]};

export default {
  name: "romanticai",
  aliases: ["romantic-ai"],
  description: "Romantic Ai (API ai)",
  example: "romanticai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
