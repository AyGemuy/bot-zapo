// @generated wudysoft-api — /api/ai/hotbot (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/hotbot",
  name: "hotbot",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Hotbot"
};

export default {
  name: "hotbot",
  aliases: [],
  description: "Hotbot (API ai)",
  example: "hotbot <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
