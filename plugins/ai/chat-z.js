// @generated wudysoft-api — /api/ai/chat-z (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/chat-z",
  name: "chat-z",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Chat Z",
  resp: ["status", "msg"]
};

export default {
  name: "chat-z",
  aliases: ["chatz"],
  description: "Chat Z (API ai)",
  example: "chat-z <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
