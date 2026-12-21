// @generated wudysoft-api — /api/ai/pic-2-dance (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/pic-2-dance","name":"pic2dance","params":["action","image","provider","task_id"],"required":["action"],"actions":["generate","status"],"primary":null,"image":"image","title":"Pic 2 Dance"};

export default {
  name: "pic2dance",
  aliases: ["pic-2-dance"],
  description: "Pic 2 Dance (API ai)",
  example: "pic2dance",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
