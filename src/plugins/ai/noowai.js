// @generated wudysoft-api — /api/ai/noowai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/noowai",
  name: "noowai",
  params: ["chatId", "prompt"],
  required: [],
  primary: "prompt",
  image: null,
  title: "Noowai",
  kind: "text",
  resp: ["response"]
};

export default {
  name: "noowai",
  aliases: [],
  description: "Noowai (API ai)",
  example: "noowai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
