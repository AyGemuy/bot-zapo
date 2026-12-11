// @generated wudysoft-api — /api/ai/txt2img/skybox (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/txt2img/skybox",
  name: "txt2img-skybox",
  params: ["type", "prompt", "id", "skyboxStyleId", "skyboxStarterId", "negativeText"],
  required: [],
  primary: "prompt",
  image: null,
  title: "Txt2img Skybox"
};

export default {
  name: "txt2img-skybox",
  aliases: ["txt2imgskybox"],
  description: "Txt2img Skybox (API ai)",
  example: "txt2img-skybox <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
