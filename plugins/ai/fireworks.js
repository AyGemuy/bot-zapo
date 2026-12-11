// @generated wudysoft-api — /api/ai/fireworks (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/fireworks",
  name: "fireworks",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Fireworks"
};

export default {
  name: "fireworks",
  aliases: [],
  description: "Fireworks (API ai)",
  example: "fireworks <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
