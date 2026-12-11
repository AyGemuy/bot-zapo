// @generated wudysoft-api — /api/ai/txt2img/blackink (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/txt2img/blackink",
  name: "txt2img-blackink",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Txt2img Blackink"
};

export default {
  name: "txt2img-blackink",
  aliases: ["txt2imgblackink"],
  description: "Txt2img Blackink (API ai)",
  example: "txt2img-blackink <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
