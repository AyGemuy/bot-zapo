// @generated wudysoft-api — /api/ai/mathful (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/mathful",
  name: "mathful",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Mathful",
  resp: ["success", "aiAnswer", "directAnswer", "sessionId", "csrfToken", "sessionData", "error"]
};

export default {
  name: "mathful",
  aliases: [],
  description: "Mathful (API ai)",
  example: "mathful <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
