// @generated wudysoft-api — /api/ai/model-hunter (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/model-hunter","name":"modelhunter","params":["action","prompt","key","id"],"required":["action"],"actions":["create","image","video","status"],"primary":"prompt","image":null,"title":"Model Hunter","resp":["status","action"]};

export default {
  name: "modelhunter",
  aliases: ["model-hunter"],
  description: "Model Hunter (API ai)",
  example: "modelhunter <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
