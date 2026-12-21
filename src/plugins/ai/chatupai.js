// @generated wudysoft-api — /api/ai/chatup-ai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/chatup-ai","name":"chatupai","params":[],"required":[],"primary":null,"image":null,"title":"Chatup Ai","kind":"text","resp":["status","message","availableModes","error"]};

export default {
  name: "chatupai",
  aliases: ["chatup-ai"],
  description: "Chatup Ai (API ai)",
  example: "chatupai",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
