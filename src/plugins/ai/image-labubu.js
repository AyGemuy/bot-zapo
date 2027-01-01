// @generated wudysoft-api — /api/ai/image/labubu (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/image/labubu","name":"image-labubu","params":["action","imageUrl","task_id"],"required":["action"],"actions":["create","status"],"options":{"action":["create","status"]},"primary":null,"image":"imageUrl","title":"Image Labubu"};

export default {
  name: "image-labubu",
  aliases: ["imagelabubu"],
  description: "Image Labubu (API ai)",
  example: "image-labubu",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
