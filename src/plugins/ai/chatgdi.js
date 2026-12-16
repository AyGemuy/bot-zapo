// @generated wudysoft-api — /api/ai/chatgdi (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/chatgdi",
  name: "chatgdi",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Chatgdi",
  kind: "text",
  resp: ["content", "complete"]
};

export default {
  name: "chatgdi",
  aliases: [],
  description: "Chatgdi (API ai)",
  example: "chatgdi <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
