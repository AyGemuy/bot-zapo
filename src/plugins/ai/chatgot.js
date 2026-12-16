// @generated wudysoft-api — /api/ai/chatgot (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/chatgot",
  name: "chatgot",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Chatgot"
};

export default {
  name: "chatgot",
  aliases: [],
  description: "Chatgot (API ai)",
  example: "chatgot <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
