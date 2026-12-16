// @generated wudysoft-api — /api/ai/oneai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/oneai",
  name: "oneai",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Oneai"
};

export default {
  name: "oneai",
  aliases: [],
  description: "Oneai (API ai)",
  example: "oneai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
