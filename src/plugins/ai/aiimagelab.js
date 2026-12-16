// @generated wudysoft-api — /api/ai/aiimagelab (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/aiimagelab",
  name: "aiimagelab",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Aiimagelab"
};

export default {
  name: "aiimagelab",
  aliases: [],
  description: "Aiimagelab (API ai)",
  example: "aiimagelab <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
