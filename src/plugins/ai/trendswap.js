// @generated wudysoft-api — /api/ai/trendswap (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/trendswap",
  name: "trendswap",
  params: ["action"],
  required: ["action"],
  actions: ["models", "chat"],
  primary: null,
  image: null,
  title: "Trendswap"
};

export default {
  name: "trendswap",
  aliases: [],
  description: "Trendswap (API ai)",
  example: "trendswap",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
