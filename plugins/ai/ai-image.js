// @generated wudysoft-api — /api/ai/ai-image (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/ai-image",
  name: "ai-image",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Ai Image"
};

export default {
  name: "ai-image",
  aliases: [],
  description: "Ai Image (API ai)",
  example: "ai-image",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
