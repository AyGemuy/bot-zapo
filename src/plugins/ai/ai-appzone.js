// @generated wudysoft-api — /api/ai/appzone (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/appzone","name":"ai-appzone","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Appzone"};

export default {
  name: "ai-appzone",
  aliases: ["aiappzone"],
  description: "Appzone (API ai)",
  example: "ai-appzone <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
