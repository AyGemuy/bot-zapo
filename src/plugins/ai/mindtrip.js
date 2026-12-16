// @generated wudysoft-api — /api/ai/mindtrip (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/mindtrip",
  name: "mindtrip",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Mindtrip"
};

export default {
  name: "mindtrip",
  aliases: [],
  description: "Mindtrip (API ai)",
  example: "mindtrip <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
