// @generated wudysoft-api — /api/ai/shipany (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/shipany",
  name: "shipany",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Shipany"
};

export default {
  name: "shipany",
  aliases: [],
  description: "Shipany (API ai)",
  example: "shipany <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
