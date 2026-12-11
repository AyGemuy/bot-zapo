// @generated wudysoft-api — /api/ai/chatcraft (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/chatcraft",
  name: "chatcraft",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Chatcraft"
};

export default {
  name: "chatcraft",
  aliases: [],
  description: "Chatcraft (API ai)",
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
