// @generated wudysoft-api — /api/ai/fal (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/fal","name":"fal","params":["action","prompt","imageUrl","model","request_id"],"required":["action"],"actions":["models","txt2img","img2img","img2vid","status"],"options":{"action":["models","txt2img","img2img","img2vid","status"]},"primary":"prompt","image":"imageUrl","title":"Fal"};

export default {
  name: "fal",
  aliases: [],
  description: "Fal (API ai)",
  example: "fal <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
