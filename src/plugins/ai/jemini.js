// @generated wudysoft-api — /api/ai/jemini (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/jemini",
  name: "jemini",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Jemini"
};

export default {
  name: "jemini",
  aliases: [],
  description: "Jemini (API ai)",
  example: "jemini <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
