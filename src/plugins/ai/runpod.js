// @generated wudysoft-api — /api/ai/runpod (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/runpod","name":"runpod","params":["action","key","api_key","prompt","model","task_id"],"required":["action"],"actions":["models","generate","status"],"options":{"action":["models","generate","status"]},"primary":"prompt","image":null,"title":"Runpod","resp":["status","action"]};

export default {
  name: "runpod",
  aliases: [],
  description: "Runpod (API ai)",
  example: "runpod <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
