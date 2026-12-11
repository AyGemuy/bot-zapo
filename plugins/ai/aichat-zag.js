// @generated wudysoft-api — /api/ai/aichat-zag (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/aichat-zag",
  name: "aichat-zag",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Aichat Zag",
  kind: "text",
  resp: ["error", "message"]
};

export default {
  name: "aichat-zag",
  aliases: ["aichatzag"],
  description: "Aichat Zag (API ai)",
  example: "aichat-zag <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
