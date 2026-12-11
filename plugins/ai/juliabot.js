// @generated wudysoft-api — /api/ai/juliabot (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/juliabot",
  name: "juliabot",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Juliabot"
};

export default {
  name: "juliabot",
  aliases: [],
  description: "Juliabot (API ai)",
  example: "juliabot <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
