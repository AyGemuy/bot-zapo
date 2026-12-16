// @generated wudysoft-api — /api/ai/styleai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/styleai",
  name: "styleai",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Styleai",
  resp: ["token"]
};

export default {
  name: "styleai",
  aliases: [],
  description: "Styleai (API ai)",
  example: "styleai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
