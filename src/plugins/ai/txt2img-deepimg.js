// @generated wudysoft-api — /api/ai/txt2img/deepimg (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/txt2img/deepimg",
  name: "txt2img-deepimg",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Txt2img Deepimg"
};

export default {
  name: "txt2img-deepimg",
  aliases: ["txt2imgdeepimg"],
  description: "Txt2img Deepimg (API ai)",
  example: "txt2img-deepimg <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
