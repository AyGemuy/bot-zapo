// @generated wudysoft-api — /api/ai/txt2img/ai-freebox (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/txt2img/ai-freebox","name":"txt2img-ai-freebox","params":[],"required":[],"primary":null,"image":null,"title":"Txt2img Ai Freebox"};

export default {
  name: "txt2img-ai-freebox",
  aliases: ["txt2imgaifreebox"],
  description: "Txt2img Ai Freebox (API ai)",
  example: "txt2img-ai-freebox",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
