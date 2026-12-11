// @generated wudysoft-api — /api/ai/openrouter (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/openrouter",
  name: "openrouter",
  params: ["action"],
  required: ["action"],
  actions: [
    "chat",
    "image_gen",
    "embeddings",
    "status",
    "check_key",
    "models",
    "credits",
    "completions"
  ],
  primary: null,
  image: null,
  title: "Openrouter"
};

export default {
  name: "openrouter",
  aliases: [],
  description: "Openrouter (API ai)",
  example: "openrouter",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
