// @generated wudysoft-api — /api/ai/txt2img/getimg (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/txt2img/getimg",
  name: "txt2img-getimg",
  params: ["action"],
  required: [],
  primary: null,
  image: null,
  title: "Txt2img Getimg"
};

export default {
  name: "txt2img-getimg",
  aliases: ["txt2imggetimg"],
  description: "Txt2img Getimg (API ai)",
  example: "txt2img-getimg",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
