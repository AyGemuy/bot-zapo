// @generated wudysoft-api — /api/ai/txt2img/jollyai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/txt2img/jollyai",
  name: "txt2img-jollyai",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Txt2img Jollyai"
};

export default {
  name: "txt2img-jollyai",
  aliases: ["txt2imgjollyai"],
  description: "Txt2img Jollyai (API ai)",
  example: "txt2img-jollyai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
