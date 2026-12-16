// @generated wudysoft-api — /api/ai/aichatbots (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/aichatbots",
  name: "aichatbots",
  params: ["prompt", "session_id", "messages"],
  required: [],
  primary: "prompt",
  image: null,
  title: "Aichatbots"
};

export default {
  name: "aichatbots",
  aliases: [],
  description: "Aichatbots (API ai)",
  example: "aichatbots <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
