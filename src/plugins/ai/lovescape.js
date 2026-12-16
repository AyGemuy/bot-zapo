// @generated wudysoft-api — /api/ai/lovescape (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/lovescape",
  name: "lovescape",
  params: ["action"],
  required: ["action"],
  actions: ["chat", "image", "discover", "category"],
  primary: null,
  image: null,
  title: "Lovescape"
};

export default {
  name: "lovescape",
  aliases: [],
  description: "Lovescape (API ai)",
  example: "lovescape",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
