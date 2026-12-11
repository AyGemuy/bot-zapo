// @generated wudysoft-api — /api/ai/chatgpt-chatapp (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/chatgpt-chatapp",
  name: "chatgpt-chatapp",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Chatgpt Chatapp"
};

export default {
  name: "chatgpt-chatapp",
  aliases: ["chatgptchatapp"],
  description: "Chatgpt Chatapp (API ai)",
  example: "chatgpt-chatapp <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
