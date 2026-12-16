// @generated wudysoft-api — /api/ai/txt2img/pixai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/txt2img/pixai",
  name: "txt2img-pixai",
  params: ["prompt", "image", "isNsfw"],
  required: [],
  primary: "prompt",
  image: "image",
  title: "Txt2img Pixai"
};

export default {
  name: "txt2img-pixai",
  aliases: ["txt2imgpixai"],
  description: "Txt2img Pixai (API ai)",
  example: "txt2img-pixai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
