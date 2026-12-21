// @generated wudysoft-api — /api/ai/claila (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/claila","name":"claila","params":["action","prompt","imageUrl"],"required":["action"],"actions":["txt2img","img2img"],"options":{"action":["txt2img","img2img"]},"primary":"prompt","image":"imageUrl","title":"Claila"};

export default {
  name: "claila",
  aliases: [],
  description: "Claila (API ai)",
  example: "claila <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
