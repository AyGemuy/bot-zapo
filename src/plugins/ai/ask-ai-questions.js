// @generated wudysoft-api — /api/ai/ask-ai-questions (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/ask-ai-questions","name":"ask-ai-questions","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Ask Ai Questions"};

export default {
  name: "ask-ai-questions",
  aliases: ["askaiquestions"],
  description: "Ask Ai Questions (API ai)",
  example: "ask-ai-questions <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
