// @generated wudysoft-api — /api/ai/cleverai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/cleverai",
  name: "cleverai",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Cleverai"
};

export default {
  name: "cleverai",
  aliases: [],
  description: "Cleverai (API ai)",
  example: "cleverai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
