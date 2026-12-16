// @generated wudysoft-api — /api/ai/deepvid (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/deepvid",
  name: "deepvid",
  params: ["action"],
  required: ["action"],
  actions: ["generate", "models", "media_list"],
  primary: null,
  image: null,
  title: "Deepvid"
};

export default {
  name: "deepvid",
  aliases: [],
  description: "Deepvid (API ai)",
  example: "deepvid",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
