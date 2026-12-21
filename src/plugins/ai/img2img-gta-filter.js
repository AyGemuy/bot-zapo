// @generated wudysoft-api — /api/ai/img2img/gta-filter (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/img2img/gta-filter","name":"img2img-gta-filter","params":["imageUrl"],"required":["imageUrl"],"primary":null,"image":"imageUrl","title":"Img2img Gta Filter","resp":["success","error","status"]};

export default {
  name: "img2img-gta-filter",
  aliases: ["img2imggtafilter"],
  description: "Img2img Gta Filter (API ai)",
  example: "img2img-gta-filter",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
