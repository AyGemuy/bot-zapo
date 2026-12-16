// @generated wudysoft-api — /api/ai/infoqueries (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/infoqueries",
  name: "infoqueries",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Infoqueries"
};

export default {
  name: "infoqueries",
  aliases: [],
  description: "Infoqueries (API ai)",
  example: "infoqueries <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
