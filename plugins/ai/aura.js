// @generated wudysoft-api — /api/ai/aura (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/aura",
  name: "aura",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Aura",
  resp: ["success", "error", "token", "buffer", "contentType"]
};

export default {
  name: "aura",
  aliases: [],
  description: "Aura (API ai)",
  example: "aura",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
