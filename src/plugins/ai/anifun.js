// @generated wudysoft-api — /api/ai/anifun (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/anifun","name":"anifun","params":["action","prompt","imageUrl"],"required":["action"],"actions":["txt2img","img2img","txt2manga","img2real"],"options":{"action":["txt2img","img2img","txt2manga","img2real"]},"primary":"prompt","image":"imageUrl","title":"Anifun"};

export default {
  name: "anifun",
  aliases: [],
  description: "Anifun (API ai)",
  example: "anifun <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
