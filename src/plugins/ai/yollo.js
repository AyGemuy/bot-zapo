// @generated wudysoft-api — /api/ai/yollo (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/yollo","name":"yollo","params":["action","query","prompt","image","media","token","taskId"],"required":["action"],"actions":["search","chat","upload","status"],"options":{"action":["search","chat","upload","status"]},"primary":"prompt","image":"image","title":"Yollo"};

export default {
  name: "yollo",
  aliases: [],
  description: "Yollo (API ai)",
  example: "yollo <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
