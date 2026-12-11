// @generated wudysoft-api — /api/ai/chatgpt-2022 (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/chatgpt-2022",
  name: "chatgpt-2022",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Chatgpt 2022"
};

export default {
  name: "chatgpt-2022",
  aliases: ["chatgpt2022"],
  description: "Chatgpt 2022 (API ai)",
  example: "chatgpt-2022 <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
