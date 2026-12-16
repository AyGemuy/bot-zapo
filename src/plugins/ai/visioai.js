// @generated wudysoft-api — /api/ai/visioai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/visioai",
  name: "visioai",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Visioai"
};

export default {
  name: "visioai",
  aliases: [],
  description: "Visioai (API ai)",
  example: "visioai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
