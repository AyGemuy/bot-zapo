// @generated wudysoft-api — /api/ai/meta (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/meta",
  name: "ai-meta",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Meta"
};

export default {
  name: "ai-meta",
  aliases: ["aimeta"],
  description: "Meta (API ai)",
  example: "ai-meta <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
