// @generated wudysoft-api — /api/ai/dreamyy2k (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/dreamyy2k","name":"dreamyy2k","params":["action","imageUrl","key","task_id"],"required":["action"],"actions":["register","generate","list_key","del_key","status","user_info"],"options":{"action":["register","generate","list_key","del_key","status","user_info"]},"primary":null,"image":"imageUrl","title":"Dreamyy2k"};

export default {
  name: "dreamyy2k",
  aliases: [],
  description: "Dreamyy2k (API ai)",
  example: "dreamyy2k",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
