// @generated wudysoft-api — /api/ai/img-creator-ai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/img-creator-ai","name":"img-creator-ai","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Img Creator Ai"};

export default {
  name: "img-creator-ai",
  aliases: ["imgcreatorai"],
  description: "Img Creator Ai (API ai)",
  example: "img-creator-ai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
