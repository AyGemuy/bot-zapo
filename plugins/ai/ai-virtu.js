// @generated wudysoft-api — /api/ai/ai-virtu (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/ai-virtu",
  name: "ai-virtu",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Ai Virtu",
  resp: ["token", "time", "conversation"]
};

export default {
  name: "ai-virtu",
  aliases: ["aivirtu"],
  description: "Ai Virtu (API ai)",
  example: "ai-virtu <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
