// @generated wudysoft-api — /api/ai/ai-enhancer
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/ai-enhancer","name":"ai-enhancer","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Ai Enhancer","kind":"data","resp":["status","result"]};

export default {
  name: "ai-enhancer",
  aliases: [],
  description: "Ai Enhancer (API ai)",
  example: "ai-enhancer <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
