// @generated wudysoft-api — /api/ai/pixarai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/pixarai",
  name: "pixarai",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Pixarai"
};

export default {
  name: "pixarai",
  aliases: [],
  description: "Pixarai (API ai)",
  example: "pixarai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
