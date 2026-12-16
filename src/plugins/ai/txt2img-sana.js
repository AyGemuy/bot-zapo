// @generated wudysoft-api — /api/ai/txt2img/sana (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/txt2img/sana",
  name: "txt2img-sana",
  params: ["prompt", "weight", "height", "guiscale", "paguiscale", "nis", "step", "sid"],
  required: [],
  primary: "prompt",
  image: null,
  title: "Txt2img Sana"
};

export default {
  name: "txt2img-sana",
  aliases: ["txt2imgsana"],
  description: "Txt2img Sana (API ai)",
  example: "txt2img-sana <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
