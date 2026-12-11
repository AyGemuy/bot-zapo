// @generated wudysoft-api — /api/ai/zap-ai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/zap-ai",
  name: "zap-ai",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Zap Ai",
  resp: ["threadId"]
};

export default {
  name: "zap-ai",
  aliases: ["zapai"],
  description: "Zap Ai (API ai)",
  example: "zap-ai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
