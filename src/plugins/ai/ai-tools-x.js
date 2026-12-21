// @generated wudysoft-api — /api/ai/ai-tools-x (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/ai-tools-x","name":"ai-tools-x","params":["action","email","password","prompt","imageUrl","key","task_id"],"required":["action"],"actions":["register","login","txt2img","img2img","list_key","del_key","status"],"options":{"action":["register","login","txt2img","img2img","list_key","del_key","status"]},"primary":"prompt","image":"imageUrl","title":"Ai Tools X"};

export default {
  name: "ai-tools-x",
  aliases: ["aitoolsx"],
  description: "Ai Tools X (API ai)",
  example: "ai-tools-x <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
