// @generated wudysoft-api — /api/ai/joyfun (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/joyfun","name":"ai-joyfun","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Joyfun"};

export default {
  name: "ai-joyfun",
  aliases: ["aijoyfun"],
  description: "Joyfun (API ai)",
  example: "ai-joyfun <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
