// @generated wudysoft-api — /api/ai/runware (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/runware","name":"runware","params":["action","key","api_key","task_id"],"required":["action"],"actions":["models","generate","status"],"options":{"action":["models","generate","status"]},"primary":null,"image":null,"title":"Runware","resp":["status","action"]};

export default {
  name: "runware",
  aliases: [],
  description: "Runware (API ai)",
  example: "runware",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
