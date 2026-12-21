// @generated wudysoft-api — /api/ai/info-queries (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/info-queries","name":"info-queries","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Info Queries"};

export default {
  name: "info-queries",
  aliases: ["infoqueries"],
  description: "Info Queries (API ai)",
  example: "info-queries <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
