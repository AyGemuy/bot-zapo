// @generated wudysoft-api — /api/ai/cover-gen (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/cover-gen","name":"cover-gen","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Cover Gen"};

export default {
  name: "cover-gen",
  aliases: ["covergen"],
  description: "Cover Gen (API ai)",
  example: "cover-gen <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
