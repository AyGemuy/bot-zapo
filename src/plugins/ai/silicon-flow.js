// @generated wudysoft-api — /api/ai/silicon-flow (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/silicon-flow","name":"silicon-flow","params":["action","prompt","input"],"required":["action"],"actions":["models","chat","image","video","audio"],"options":{"action":["models","chat","image","video","audio"]},"primary":"prompt","image":null,"title":"Silicon Flow"};

export default {
  name: "silicon-flow",
  aliases: ["siliconflow"],
  description: "Silicon Flow (API ai)",
  example: "silicon-flow <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
