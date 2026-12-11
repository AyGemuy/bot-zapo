// @generated wudysoft-api — /api/ai/txt2img/pixiebrix (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/txt2img/pixiebrix",
  name: "txt2img-pixiebrix",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Txt2img Pixiebrix"
};

export default {
  name: "txt2img-pixiebrix",
  aliases: ["txt2imgpixiebrix"],
  description: "Txt2img Pixiebrix (API ai)",
  example: "txt2img-pixiebrix <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
