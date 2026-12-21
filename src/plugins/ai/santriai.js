// @generated wudysoft-api — /api/ai/santri-ai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/santri-ai","name":"santriai","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Santri Ai"};

export default {
  name: "santriai",
  aliases: ["santri-ai"],
  description: "Santri Ai (API ai)",
  example: "santriai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
