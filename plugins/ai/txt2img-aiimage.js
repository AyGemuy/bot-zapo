// @generated wudysoft-api — /api/ai/txt2img/aiimage (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/txt2img/aiimage",
  name: "txt2img-aiimage",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Txt2img Aiimage"
};

export default {
  name: "txt2img-aiimage",
  aliases: ["txt2imgaiimage"],
  description: "Txt2img Aiimage (API ai)",
  example: "txt2img-aiimage <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
