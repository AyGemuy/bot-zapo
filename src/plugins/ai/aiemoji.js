// @generated wudysoft-api — /api/ai/aiemoji (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/aiemoji",
  name: "aiemoji",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Aiemoji"
};

export default {
  name: "aiemoji",
  aliases: [],
  description: "Aiemoji (API ai)",
  example: "aiemoji",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
