// @generated wudysoft-api — /api/ai/asynt-ai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/asynt-ai",
  name: "asynt-ai",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Asynt Ai"
};

export default {
  name: "asynt-ai",
  aliases: ["asyntai"],
  description: "Asynt Ai (API ai)",
  example: "asynt-ai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
