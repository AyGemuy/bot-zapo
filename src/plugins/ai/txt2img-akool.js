// @generated wudysoft-api — /api/ai/txt2img/akool (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/txt2img/akool",
  name: "txt2img-akool",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Txt2img Akool"
};

export default {
  name: "txt2img-akool",
  aliases: ["txt2imgakool"],
  description: "Txt2img Akool (API ai)",
  example: "txt2img-akool <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
