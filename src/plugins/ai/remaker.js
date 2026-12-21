// @generated wudysoft-api — /api/ai/remaker (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/remaker","name":"remaker","params":["action","imageUrl","prompt","task_id"],"required":["action"],"actions":["img2img","txt2img","img2img_status","txt2img_status"],"options":{"action":["img2img","txt2img","img2img_status","txt2img_status"]},"primary":"prompt","image":"imageUrl","title":"Remaker"};

export default {
  name: "remaker",
  aliases: [],
  description: "Remaker (API ai)",
  example: "remaker <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
