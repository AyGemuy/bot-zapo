// @generated wudysoft-api — /api/ai/img-creator-ai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/img-creator-ai","name":"imgcreatorai","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Img Creator Ai"};

export default {
  name: "imgcreatorai",
  aliases: ["img-creator-ai"],
  description: "Img Creator Ai (API ai)",
  example: "imgcreatorai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
