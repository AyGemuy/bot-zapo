// @generated wudysoft-api — /api/ai/olabiba (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/olabiba",
  name: "olabiba",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Olabiba"
};

export default {
  name: "olabiba",
  aliases: [],
  description: "Olabiba (API ai)",
  example: "olabiba <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
