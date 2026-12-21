// @generated wudysoft-api — /api/ai/visual-gpt (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/visual-gpt","name":"visualgpt","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Visual Gpt"};

export default {
  name: "visualgpt",
  aliases: ["visual-gpt"],
  description: "Visual Gpt (API ai)",
  example: "visualgpt <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
