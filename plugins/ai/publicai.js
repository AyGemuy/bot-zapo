// @generated wudysoft-api — /api/ai/publicai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/publicai",
  name: "publicai",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Publicai"
};

export default {
  name: "publicai",
  aliases: [],
  description: "Publicai (API ai)",
  example: "publicai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
