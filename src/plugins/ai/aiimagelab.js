// @generated wudysoft-api — /api/ai/ai-image-lab (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/ai-image-lab","name":"aiimagelab","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Ai Image Lab"};

export default {
  name: "aiimagelab",
  aliases: ["ai-image-lab"],
  description: "Ai Image Lab (API ai)",
  example: "aiimagelab <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
