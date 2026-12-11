// @generated wudysoft-api — /api/ai/voooai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/voooai",
  name: "voooai",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Voooai"
};

export default {
  name: "voooai",
  aliases: [],
  description: "Voooai (API ai)",
  example: "voooai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
