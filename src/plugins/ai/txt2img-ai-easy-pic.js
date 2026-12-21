// @generated wudysoft-api — /api/ai/txt2img/ai-easy-pic (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/txt2img/ai-easy-pic","name":"txt2img-ai-easy-pic","params":["type"],"required":["type"],"primary":"type","image":null,"title":"Txt2img Ai Easy Pic"};

export default {
  name: "txt2img-ai-easy-pic",
  aliases: ["txt2imgaieasypic"],
  description: "Txt2img Ai Easy Pic (API ai)",
  example: "txt2img-ai-easy-pic <type>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
