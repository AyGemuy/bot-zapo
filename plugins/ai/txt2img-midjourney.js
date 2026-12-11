// @generated wudysoft-api — /api/ai/txt2img/midjourney (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/txt2img/midjourney",
  name: "txt2img-midjourney",
  params: ["_"],
  required: [],
  primary: null,
  image: null,
  title: "Txt2img Midjourney"
};

export default {
  name: "txt2img-midjourney",
  aliases: ["txt2imgmidjourney"],
  description: "Txt2img Midjourney (API ai)",
  example: "txt2img-midjourney",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
