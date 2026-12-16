// @generated wudysoft-api — /api/ai/smart-chat (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/smart-chat",
  name: "smart-chat",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Smart Chat",
  resp: ["messages"]
};

export default {
  name: "smart-chat",
  aliases: ["smartchat"],
  description: "Smart Chat (API ai)",
  example: "smart-chat <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
