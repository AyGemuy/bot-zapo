// @generated wudysoft-api — /api/ai/aiimage (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/aiimage",
  name: "ai-aiimage",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Aiimage"
};

export default {
  name: "ai-aiimage",
  aliases: ["aiaiimage"],
  description: "Aiimage (API ai)",
  example: "ai-aiimage <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
