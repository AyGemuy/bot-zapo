// @generated wudysoft-api — /api/ai/txt2img/flixier (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/txt2img/flixier",
  name: "txt2img-flixier",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Txt2img Flixier"
};

export default {
  name: "txt2img-flixier",
  aliases: ["txt2imgflixier"],
  description: "Txt2img Flixier (API ai)",
  example: "txt2img-flixier <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
