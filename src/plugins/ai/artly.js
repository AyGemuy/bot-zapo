// @generated wudysoft-api — /api/ai/artly (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/artly","name":"artly","params":["action","prompt","imageUrl"],"required":["action"],"actions":["img2img","txt2img"],"options":{"action":["img2img","txt2img"]},"primary":"prompt","image":"imageUrl","title":"Artly"};

export default {
  name: "artly",
  aliases: [],
  description: "Artly (API ai)",
  example: "artly <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
