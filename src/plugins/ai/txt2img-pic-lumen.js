// @generated wudysoft-api — /api/ai/txt2img/pic-lumen (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/txt2img/pic-lumen","name":"txt2img-pic-lumen","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Txt2img Pic Lumen","resp":["email","token"]};

export default {
  name: "txt2img-pic-lumen",
  aliases: ["txt2imgpiclumen"],
  description: "Txt2img Pic Lumen (API ai)",
  example: "txt2img-pic-lumen <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
