// @generated wudysoft-api — /api/ai/chatgpt (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/chatgpt",
  name: "chatgpt",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Chatgpt"
};

export default {
  name: "chatgpt",
  aliases: [],
  description: "Chatgpt (API ai)",
  example: "chatgpt <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
