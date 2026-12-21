// @generated wudysoft-api — /api/ai/artany (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/artany","name":"artany","params":["action","prompt","session","task_id"],"required":["action"],"actions":["generate","status"],"options":{"action":["generate","status"]},"primary":"prompt","image":null,"title":"Artany"};

export default {
  name: "artany",
  aliases: [],
  description: "Artany (API ai)",
  example: "artany <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
