// @generated wudysoft-api — /api/ai/txt2img/artiz (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/txt2img/artiz",
  name: "txt2img-artiz",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Txt2img Artiz"
};

export default {
  name: "txt2img-artiz",
  aliases: ["txt2imgartiz"],
  description: "Txt2img Artiz (API ai)",
  example: "txt2img-artiz <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
