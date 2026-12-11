// @generated wudysoft-api — /api/ai/txt2img/nuelink (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/txt2img/nuelink",
  name: "txt2img-nuelink",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Txt2img Nuelink"
};

export default {
  name: "txt2img-nuelink",
  aliases: ["txt2imgnuelink"],
  description: "Txt2img Nuelink (API ai)",
  example: "txt2img-nuelink <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
