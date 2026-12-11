// @generated wudysoft-api — /api/ai/tecuts-chat (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/tecuts-chat",
  name: "tecuts-chat",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Tecuts Chat"
};

export default {
  name: "tecuts-chat",
  aliases: ["tecutschat"],
  description: "Tecuts Chat (API ai)",
  example: "tecuts-chat <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
