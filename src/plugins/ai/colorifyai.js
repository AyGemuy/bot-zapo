// @generated wudysoft-api — /api/ai/colorify-ai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/colorify-ai","name":"colorifyai","params":["type"],"required":[],"primary":null,"image":null,"title":"Colorify Ai"};

export default {
  name: "colorifyai",
  aliases: ["colorify-ai"],
  description: "Colorify Ai (API ai)",
  example: "colorifyai",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
