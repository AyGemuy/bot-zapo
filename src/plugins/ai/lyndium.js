// @generated wudysoft-api — /api/ai/lyndium (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/lyndium","name":"lyndium","params":["action","prompt","imageUrl","task_id"],"required":["action"],"actions":["img2vid","txt2vid","img2img","txt2img","status"],"options":{"action":["img2vid","txt2vid","img2img","txt2img","status"]},"primary":"prompt","image":"imageUrl","title":"Lyndium","resp":["task_id"]};

export default {
  name: "lyndium",
  aliases: [],
  description: "Lyndium (API ai)",
  example: "lyndium <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
