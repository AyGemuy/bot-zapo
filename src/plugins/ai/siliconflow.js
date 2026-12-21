// @generated wudysoft-api — /api/ai/silicon-flow (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/silicon-flow","name":"siliconflow","params":["action","prompt","input"],"required":["action"],"actions":["models","chat","image","video","audio"],"primary":"prompt","image":null,"title":"Silicon Flow"};

export default {
  name: "siliconflow",
  aliases: ["silicon-flow"],
  description: "Silicon Flow (API ai)",
  example: "siliconflow <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
