// @generated wudysoft-api — /api/ai/chatup-ai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/chatup-ai","name":"chatup-ai","params":[],"required":[],"primary":null,"image":null,"title":"Chatup Ai","kind":"text","resp":["status","message","availableModes","error"]};

export default {
  name: "chatup-ai",
  aliases: ["chatupai"],
  description: "Chatup Ai (API ai)",
  example: "chatup-ai",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
