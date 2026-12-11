// @generated wudysoft-api — /api/ai/lumina-ai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/lumina-ai",
  name: "lumina-ai",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Lumina Ai",
  resp: ["error"]
};

export default {
  name: "lumina-ai",
  aliases: ["luminaai"],
  description: "Lumina Ai (API ai)",
  example: "lumina-ai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
