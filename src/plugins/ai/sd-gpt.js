// @generated wudysoft-api — /api/ai/sd-gpt (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/sd-gpt",
  name: "sd-gpt",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Sd Gpt"
};

export default {
  name: "sd-gpt",
  aliases: ["sdgpt"],
  description: "Sd Gpt (API ai)",
  example: "sd-gpt <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
