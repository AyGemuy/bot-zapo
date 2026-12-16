// @generated wudysoft-api — /api/ai/txt2img/dezgo (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/txt2img/dezgo",
  name: "txt2img-dezgo",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Txt2img Dezgo"
};

export default {
  name: "txt2img-dezgo",
  aliases: ["txt2imgdezgo"],
  description: "Txt2img Dezgo (API ai)",
  example: "txt2img-dezgo <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
