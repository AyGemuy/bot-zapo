// @generated wudysoft-api — /api/ai/aichatbot (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/aichatbot",
  name: "aichatbot",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Aichatbot",
  resp: ["status", "error", "modelDipilih", "auth", "trial", "reqPayload", "resApi", "resAi"]
};

export default {
  name: "aichatbot",
  aliases: [],
  description: "Aichatbot (API ai)",
  example: "aichatbot <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
