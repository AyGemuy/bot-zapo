// @generated wudysoft-api — /api/ai/chat-craft (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/chat-craft","name":"chatcraft","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Chat Craft"};

export default {
  name: "chatcraft",
  aliases: ["chat-craft"],
  description: "Chat Craft (API ai)",
  example: "chatcraft <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
