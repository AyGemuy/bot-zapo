// @generated wudysoft-api — /api/ai/julia-bot (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/julia-bot","name":"julia-bot","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Julia Bot"};

export default {
  name: "julia-bot",
  aliases: ["juliabot"],
  description: "Julia Bot (API ai)",
  example: "julia-bot <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
