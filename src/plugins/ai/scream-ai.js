// @generated wudysoft-api — /api/ai/scream-ai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/scream-ai","name":"scream-ai","params":["action","imageUrl","key","task_id"],"required":["action"],"actions":["register","generate","list_key","del_key","status","user_info"],"options":{"action":["register","generate","list_key","del_key","status","user_info"]},"primary":null,"image":"imageUrl","title":"Scream Ai"};

export default {
  name: "scream-ai",
  aliases: ["screamai"],
  description: "Scream Ai (API ai)",
  example: "scream-ai",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
