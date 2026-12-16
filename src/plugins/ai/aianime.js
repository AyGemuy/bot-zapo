// @generated wudysoft-api — /api/ai/aianime (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/aianime",
  name: "aianime",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Aianime"
};

export default {
  name: "aianime",
  aliases: [],
  description: "Aianime (API ai)",
  example: "aianime <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
