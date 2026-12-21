// @generated wudysoft-api — /api/ai/pico-apps (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/pico-apps","name":"pico-apps","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Pico Apps"};

export default {
  name: "pico-apps",
  aliases: ["picoapps"],
  description: "Pico Apps (API ai)",
  example: "pico-apps <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
