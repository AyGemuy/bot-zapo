// @generated wudysoft-api — /api/ai/chat-craft (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/chat-craft","name":"chat-craft","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Chat Craft"};

export default {
  name: "chat-craft",
  aliases: ["chatcraft"],
  description: "Chat Craft (API ai)",
  example: "chat-craft <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
