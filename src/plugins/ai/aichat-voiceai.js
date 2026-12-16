// @generated wudysoft-api — /api/ai/aichat-voiceai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/aichat-voiceai",
  name: "aichat-voiceai",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Aichat Voiceai",
  kind: "text",
  resp: ["status", "message"]
};

export default {
  name: "aichat-voiceai",
  aliases: ["aichatvoiceai"],
  description: "Aichat Voiceai (API ai)",
  example: "aichat-voiceai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
