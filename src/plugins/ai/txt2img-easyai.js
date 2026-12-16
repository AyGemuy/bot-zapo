// @generated wudysoft-api — /api/ai/txt2img/easyai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/txt2img/easyai",
  name: "txt2img-easyai",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Txt2img Easyai"
};

export default {
  name: "txt2img-easyai",
  aliases: ["txt2imgeasyai"],
  description: "Txt2img Easyai (API ai)",
  example: "txt2img-easyai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
