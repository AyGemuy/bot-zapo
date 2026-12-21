// @generated wudysoft-api — /api/ai/txt2img/pic-lumen (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/txt2img/pic-lumen","name":"txt2img-piclumen","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Txt2img Pic Lumen","resp":["email","token"]};

export default {
  name: "txt2img-piclumen",
  aliases: ["txt2imgpiclumen","txt2img-pic-lumen"],
  description: "Txt2img Pic Lumen (API ai)",
  example: "txt2img-piclumen <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
