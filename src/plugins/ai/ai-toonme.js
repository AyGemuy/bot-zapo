// @generated wudysoft-api — /api/ai/toonme (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/toonme","name":"ai-toonme","params":["action","prompt","img","jobId"],"required":["action"],"primary":"prompt","image":"img","title":"Toonme"};

export default {
  name: "ai-toonme",
  aliases: ["aitoonme"],
  description: "Toonme (API ai)",
  example: "ai-toonme <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
