// @generated wudysoft-api — /api/ai/image/monster-api (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/image/monster-api","name":"image-monster-api","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Image Monster Api"};

export default {
  name: "image-monster-api",
  aliases: ["imagemonsterapi"],
  description: "Image Monster Api (API ai)",
  example: "image-monster-api <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
