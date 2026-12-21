// @generated wudysoft-api — /api/ai/model-hunter (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/model-hunter","name":"model-hunter","params":["action","prompt","key","id"],"required":["action"],"actions":["create","image","video","status"],"options":{"action":["create","image","video","status"]},"primary":"prompt","image":null,"title":"Model Hunter","resp":["status","action"]};

export default {
  name: "model-hunter",
  aliases: ["modelhunter"],
  description: "Model Hunter (API ai)",
  example: "model-hunter <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
