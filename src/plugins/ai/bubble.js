// @generated wudysoft-api — /api/ai/bubble (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/bubble",
  name: "bubble",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Bubble"
};

export default {
  name: "bubble",
  aliases: [],
  description: "Bubble (API ai)",
  example: "bubble <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
