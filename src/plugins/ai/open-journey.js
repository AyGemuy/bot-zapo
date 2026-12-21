// @generated wudysoft-api — /api/ai/open-journey (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/open-journey","name":"open-journey","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Open Journey"};

export default {
  name: "open-journey",
  aliases: ["openjourney"],
  description: "Open Journey (API ai)",
  example: "open-journey <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
