// @generated wudysoft-api — /api/ai/ai-bg (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/ai-bg",
  name: "ai-bg",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Ai Bg",
  resp: ["status", "buffer", "contentType"]
};

export default {
  name: "ai-bg",
  aliases: ["aibg"],
  description: "Ai Bg (API ai)",
  example: "ai-bg",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
