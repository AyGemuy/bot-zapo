// @generated wudysoft-api — /api/ai/brave-chat (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/brave-chat",
  name: "brave-chat",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Brave Chat"
};

export default {
  name: "brave-chat",
  aliases: ["bravechat"],
  description: "Brave Chat (API ai)",
  example: "brave-chat <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
