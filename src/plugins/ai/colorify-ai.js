// @generated wudysoft-api — /api/ai/colorify-ai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/colorify-ai","name":"colorify-ai","params":["type"],"required":["type"],"primary":"type","image":null,"title":"Colorify Ai"};

export default {
  name: "colorify-ai",
  aliases: ["colorifyai"],
  description: "Colorify Ai (API ai)",
  example: "colorify-ai <type>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
