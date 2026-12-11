// @generated wudysoft-api — /api/ai/chat-ultra (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/chat-ultra",
  name: "chat-ultra",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Chat Ultra",
  kind: "text",
  resp: ["status", "message", "input", "available_modes", "available_models", "content", "error"]
};

export default {
  name: "chat-ultra",
  aliases: ["chatultra"],
  description: "Chat Ultra (API ai)",
  example: "chat-ultra",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
