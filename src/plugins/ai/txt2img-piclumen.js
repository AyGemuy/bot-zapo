// @generated wudysoft-api — /api/ai/txt2img/piclumen (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/txt2img/piclumen",
  name: "txt2img-piclumen",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Txt2img Piclumen",
  resp: ["email", "token"]
};

export default {
  name: "txt2img-piclumen",
  aliases: ["txt2imgpiclumen"],
  description: "Txt2img Piclumen (API ai)",
  example: "txt2img-piclumen <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
