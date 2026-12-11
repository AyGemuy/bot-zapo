// @generated wudysoft-api — /api/ai/txt2img/aifreebox (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/txt2img/aifreebox",
  name: "txt2img-aifreebox",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Txt2img Aifreebox"
};

export default {
  name: "txt2img-aifreebox",
  aliases: ["txt2imgaifreebox"],
  description: "Txt2img Aifreebox (API ai)",
  example: "txt2img-aifreebox",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
