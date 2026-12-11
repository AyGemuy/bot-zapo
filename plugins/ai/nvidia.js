// @generated wudysoft-api — /api/ai/nvidia (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/nvidia",
  name: "nvidia",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Nvidia"
};

export default {
  name: "nvidia",
  aliases: [],
  description: "Nvidia (API ai)",
  example: "nvidia <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
