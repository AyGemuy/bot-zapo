// @generated wudysoft-api — /api/ai/dreamface (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/dreamface",
  name: "dreamface",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Dreamface",
  resp: ["error", "msg"]
};

export default {
  name: "dreamface",
  aliases: [],
  description: "Dreamface (API ai)",
  example: "dreamface <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
