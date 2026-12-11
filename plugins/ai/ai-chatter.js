// @generated wudysoft-api — /api/ai/ai-chatter (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/ai-chatter",
  name: "ai-chatter",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Ai Chatter"
};

export default {
  name: "ai-chatter",
  aliases: ["aichatter"],
  description: "Ai Chatter (API ai)",
  example: "ai-chatter <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
