// @generated wudysoft-api — /api/ai/deep-nudes (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/deep-nudes",
  name: "deep-nudes",
  params: ["image"],
  required: ["image"],
  primary: null,
  image: "image",
  title: "Deep Nudes"
};

export default {
  name: "deep-nudes",
  aliases: ["deepnudes"],
  description: "Deep Nudes (API ai)",
  example: "deep-nudes",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
