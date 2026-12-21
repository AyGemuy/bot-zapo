// @generated wudysoft-api — /api/ai/vidqu (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/vidqu","name":"vidqu","params":["action","prompt","imageUrl","task_id"],"required":["action"],"actions":["txt2img","img2img","img2vid","status"],"options":{"action":["txt2img","img2img","img2vid","status"]},"primary":"prompt","image":"imageUrl","title":"Vidqu"};

export default {
  name: "vidqu",
  aliases: [],
  description: "Vidqu (API ai)",
  example: "vidqu <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
