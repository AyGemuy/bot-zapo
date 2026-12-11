// @generated wudysoft-api — /api/ai/wisetalker (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/wisetalker",
  name: "wisetalker",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Wisetalker"
};

export default {
  name: "wisetalker",
  aliases: [],
  description: "Wisetalker (API ai)",
  example: "wisetalker <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
