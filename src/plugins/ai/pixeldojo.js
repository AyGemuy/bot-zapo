// @generated wudysoft-api — /api/ai/pixel-dojo (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/pixel-dojo","name":"pixeldojo","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Pixel Dojo","kind":"text","resp":["error","message"]};

export default {
  name: "pixeldojo",
  aliases: ["pixel-dojo"],
  description: "Pixel Dojo (API ai)",
  example: "pixeldojo <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
