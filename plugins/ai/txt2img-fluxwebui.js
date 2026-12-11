// @generated wudysoft-api — /api/ai/txt2img/fluxwebui (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/txt2img/fluxwebui",
  name: "txt2img-fluxwebui",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Txt2img Fluxwebui"
};

export default {
  name: "txt2img-fluxwebui",
  aliases: ["txt2imgfluxwebui"],
  description: "Txt2img Fluxwebui (API ai)",
  example: "txt2img-fluxwebui <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
