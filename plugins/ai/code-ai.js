// @generated wudysoft-api — /api/ai/code-ai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/code-ai",
  name: "code-ai",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Code Ai"
};

export default {
  name: "code-ai",
  aliases: ["codeai"],
  description: "Code Ai (API ai)",
  example: "code-ai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
