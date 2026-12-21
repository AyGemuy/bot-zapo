// @generated wudysoft-api — /api/ai/ai-agents (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/ai-agents","name":"ai-agents","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Ai Agents"};

export default {
  name: "ai-agents",
  aliases: ["aiagents"],
  description: "Ai Agents (API ai)",
  example: "ai-agents <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
