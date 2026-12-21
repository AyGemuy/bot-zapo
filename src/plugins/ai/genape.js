// @generated wudysoft-api — /api/ai/genape (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/genape","name":"genape","params":["action","prompt","imageUrl","task_id"],"required":["action"],"actions":["txt2img","img2vid","status"],"options":{"action":["txt2img","img2vid","status"]},"primary":"prompt","image":"imageUrl","title":"Genape","resp":["status","task_id","video_data"]};

export default {
  name: "genape",
  aliases: [],
  description: "Genape (API ai)",
  example: "genape <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
