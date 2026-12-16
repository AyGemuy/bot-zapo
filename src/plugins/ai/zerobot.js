// @generated wudysoft-api — /api/ai/zerobot (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/zerobot",
  name: "zerobot",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Zerobot"
};

export default {
  name: "zerobot",
  aliases: [],
  description: "Zerobot (API ai)",
  example: "zerobot <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
