// @generated wudysoft-api — /api/ai/txt2img/live3d (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/txt2img/live3d",
  name: "txt2img-live3d",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Txt2img Live3d"
};

export default {
  name: "txt2img-live3d",
  aliases: ["txt2imglive3d"],
  description: "Txt2img Live3d (API ai)",
  example: "txt2img-live3d <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
