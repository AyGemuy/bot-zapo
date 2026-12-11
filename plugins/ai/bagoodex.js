// @generated wudysoft-api — /api/ai/bagoodex (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/bagoodex",
  name: "bagoodex",
  params: ["action"],
  required: [],
  actions: ["chat", "image"],
  primary: null,
  image: null,
  title: "Bagoodex"
};

export default {
  name: "bagoodex",
  aliases: [],
  description: "Bagoodex (API ai)",
  example: "bagoodex",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
