// @generated wudysoft-api — /api/ai/chat4o (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/chat4o","name":"chat4o","params":["action","prompt","task_id"],"required":["action"],"actions":["chat","image","status"],"options":{"action":["chat","image","status"]},"primary":"prompt","image":null,"title":"Chat4o"};

export default {
  name: "chat4o",
  aliases: [],
  description: "Chat4o (API ai)",
  example: "chat4o <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
