// @generated wudysoft-api — /api/ai/ayesoul (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/ayesoul",
  name: "ayesoul",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Ayesoul"
};

export default {
  name: "ayesoul",
  aliases: [],
  description: "Ayesoul (API ai)",
  example: "ayesoul <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
